import * as T from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
export { T }
export const pi = Math.PI,
  TAU = 2 * pi,
  cream = 0xffefcd,
  gold = 0xffaf32,
  red = 0xc52c32,
  green = 0x165448,
  oak = 0x88442a,
  dark = 0x402024
export const group = (p, x = 0, y = 0, z = 0) => place(p, new T.Group(), x, y, z)
function place(p, m, x, y, z) {
  p?.add(m)
  m.position.set(x, y, z)
  return m
}
const geometries = new Map(),
  mats = new Map()
function get(key, fn) {
  if (!geometries.has(key)) geometries.set(key, fn())
  return geometries.get(key)
}
export function material(c, lit = true) {
  if (typeof c === 'object') return c
  const k = c + '-' + lit
  if (!mats.has(k))
    mats.set(
      k,
      lit
        ? new T.MeshStandardMaterial({ color: c, roughness: 0.79 })
        : new T.MeshBasicMaterial({ color: c }),
    )
  return mats.get(k)
}
export const bright = (c) => material(c, false)
export function mesh(p, geo, c, x, y, z) {
  return place(p, new T.Mesh(geo, material(c)), x, y, z)
}
export function box(p, c, x, y, z, w, h, d, r = 0) {
  const b = mesh(
    p,
    r
      ? get([w, h, d, r].join(), () => new RoundedBoxGeometry(w, h, d, 2, r))
      : get('box', () => new T.BoxGeometry()),
    c,
    x,
    y,
    z,
  )
  if (!r) b.scale.set(w, h, d)
  return b
}
export function ball(p, c, x, y, z, w, h = w, d = w) {
  const m = mesh(
    p,
    get('ball', () => new T.SphereGeometry(1, 16, 12)),
    c,
    x,
    y,
    z,
  )
  m.scale.set(w, h, d)
  return m
}
export function cyl(p, c, x, y, z, r, h, b = r, n = 24) {
  const ratio = r / b
  const m = mesh(
    p,
    get('c' + ratio + '-' + n, () => new T.CylinderGeometry(ratio, 1, 1, n)),
    c,
    x,
    y,
    z,
  )
  m.scale.set(b, h, b)
  return m
}
export function bar(p, c, a, b, r) {
  const v = new T.Vector3(...a),
    d = new T.Vector3(...b).sub(v)
  v.addScaledVector(d, 0.5)
  const m = cyl(p, c, ...v.toArray(), r, d.length(), r, 8)
  m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize())
  return m
}
export function ring(p, c, x, y, z, r, w) {
  return mesh(
    p,
    get('r' + r + '-' + w, () => new T.TorusGeometry(r, w, 8, 44)),
    c,
    x,
    y,
    z,
  )
}
export function star(p, c, x, y, z, r) {
  const shape = new T.Shape()
  for (let i = 0; i < 10; i++) {
    const a = (TAU * i) / 10,
      s = r * (i % 2 ? 0.47 : 1)
    shape[i ? 'lineTo' : 'moveTo'](s * Math.sin(a), s * Math.cos(a))
  }
  return mesh(
    p,
    get(
      's' + r,
      () =>
        new T.ExtrudeGeometry(shape, {
          depth: r * 0.2,
          bevelSize: r * 0.04,
          bevelThickness: r * 0.04,
          bevelSegments: 1,
        }),
    ),
    c,
    x,
    y,
    z,
  )
}
// Combine static colored parts into one draw call per shader. Hit targets stay separate.
const painted = [
  new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.76 }),
  new T.MeshBasicMaterial({ vertexColors: true }),
]
export function batch(p) {
  p.updateWorldMatrix(true, true)
  const inv = p.matrixWorld.clone().invert(),
    matrix = new T.Matrix4(),
    normal = new T.Matrix3(),
    v = new T.Vector3()
  const sets = [[], []]
  p.traverse((m) => {
    if (m.isMesh && !m.material.map && !m.material.vertexColors && !m.material.transparent)
      sets[+!!m.material.isMeshBasicMaterial].push(m)
  })
  sets.forEach((list, k) => {
    if (!list.length) return
    const positions = [],
      colors = [],
      normals = [],
      ix = []
    for (const m of list) {
      const g = m.geometry,
        { position: a, normal: n } = g.attributes,
        offset = positions.length / 3
      matrix.multiplyMatrices(inv, m.matrixWorld)
      normal.getNormalMatrix(matrix)
      const c = m.material.color
      for (let i = 0; i < a.count; i++) {
        v.fromBufferAttribute(a, i).applyMatrix4(matrix)
        positions.push(v.x, v.y, v.z)
        v.fromBufferAttribute(n, i).applyNormalMatrix(normal)
        normals.push(v.x, v.y, v.z)
        colors.push(c.r, c.g, c.b)
      }
      for (let i = 0; i < (g.index?.count || a.count); i++)
        ix.push(offset + (g.index ? g.index.getX(i) : i))
      m.removeFromParent()
    }
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
    g.setAttribute('normal', new T.Float32BufferAttribute(normals, 3))
    g.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
    g.setIndex(ix)
    g.userData.owned = true
    mesh(p, g, painted[k], 0, 0, 0)
  })
  return p
}
export function clear(p) {
  p.traverse((m) => {
    if (m.geometry?.userData.owned) m.geometry.dispose()
    if (m.material?.userData.owned) {
      m.material.map?.dispose()
      m.material.dispose()
    }
  })
  p.clear()
}
export function canvas(w, h, paint) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  paint?.(c.getContext('2d'), w, h)
  return c
}
export function tex(c) {
  const t = new T.CanvasTexture(c)
  t.colorSpace = T.SRGBColorSpace
  t.anisotropy = 4
  return t
}
export function plane(p, img, x, y, z, w, h, lit = false) {
  const M = lit ? T.MeshStandardMaterial : T.MeshBasicMaterial
  const mat = new M({ map: tex(img), side: T.DoubleSide, transparent: true })
  mat.userData.owned = true
  const m = mesh(
    p,
    get('plane', () => new T.PlaneGeometry()),
    mat,
    x,
    y,
    z,
  )
  m.scale.set(w, h, 1)
  return m
}
const soft = tex(
  canvas(128, 128, (c) => {
    let g = c.createRadialGradient(64, 64, 0, 64, 64, 64)
    ;[1, 0.63, 0.28, 0.08, 0].forEach((v, i) => g.addColorStop(i / 4, 'rgba(255,255,255,' + v + ')'))
    c.fillStyle = g
    c.fillRect(0, 0, 128, 128)
  }),
)
const smat = new T.MeshBasicMaterial({
  color: 0x270b0b,
  transparent: true,
  opacity: 0.74,
  map: soft,
  depthWrite: false,
})
export function shade(p, w, d, x = 0, z = 0, y = 0.018) {
  const m = mesh(
    p,
    get('plane', () => new T.PlaneGeometry()),
    smat,
    x,
    y,
    z,
  )
  m.rotation.x = -pi / 2
  m.scale.set(w, d, 1)
  return m
}
const glows = new Map()
export function glow(p, x, y, z, s, c = 0xffa22c) {
  if (!glows.has(c))
    glows.set(
      c,
      new T.SpriteMaterial({
        map: soft,
        color: c,
        transparent: true,
        opacity: 0.66,
        blending: T.AdditiveBlending,
        depthWrite: false,
      }),
    )
  const m = place(p, new T.Sprite(glows.get(c)), x, y, z)
  m.scale.set(s, s, 1)
  return m
}
export function rng(seed = 18) {
  return () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296
}
export function shadowLight(p, c, intensity, x, y, z, dist) {
  return place(p, new T.PointLight(c, intensity, dist, 1.65), x, y, z)
}
export function drawCover(c, img, x, y, w, h) {
  const scale = Math.max(w / img.width, h / img.height)
  c.save()
  c.beginPath()
  c.rect(x, y, w, h)
  c.clip()
  c.drawImage(
    img,
    x + (w - img.width * scale) / 2,
    y + (h - img.height * scale) / 2,
    img.width * scale,
    img.height * scale,
  )
  c.restore()
}
export function photograph(p, src, w, h) {
  const cv = canvas(384, 384, (c) => {
    c.fillStyle = '#faeacc'
    c.fillRect(0, 0, 384, 384)
  })
  const m = plane(p, cv, 0, 0, 0.02, w, h)
  const img = new Image()
  img.onload = () => {
    if (src.startsWith('data:image/png')) cv.getContext('2d').clearRect(0, 0, 384, 384)
    drawCover(cv.getContext('2d'), img, 0, 0, 384, 384)
    m.material.map.needsUpdate = true
  }
  img.src = src
  return m
}
