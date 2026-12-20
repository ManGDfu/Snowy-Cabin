import {
  T,
  group,
  box,
  ball,
  cyl,
  bar,
  star,
  bright,
  glow,
  shade,
  batch,
  ring,
  pi,
  TAU,
  cream,
  gold,
  red,
  green,
  oak,
  dark,
  canvas,
  plane,
  rng,
  shadowLight,
} from './art.js'
import { candle } from './models.js'
const rand = rng(23)
function snowflake(c, x, y, s, color) {
  c.save()
  c.translate(x, y)
  c.scale(s, s)
  c.strokeStyle = color
  c.lineWidth = 0.073
  c.lineCap = 'round'
  for (let i = 0; i < 8; i++) {
    c.rotate(pi / 4)
    c.beginPath()
    c.moveTo(0, 0)
    c.lineTo(0, 1)
    for (const k of [-1, 1]) {
      c.moveTo(0, 0.56)
      c.lineTo(0.208 * k, 0.8)
    }
    c.stroke()
  }
  c.restore()
}
function rug(c, w, h) {
  c.fillStyle = '#a12021'
  c.fillRect(0, 0, w, h)
  for (const [d, col, t] of [
    [3, '#ebb362', 8],
    [34, '#133d33', 48],
    [59, '#ffce88', 4],
    [73, '#f1ad5f', 5],
    [114, '#e7a356', 2],
  ]) {
    c.strokeStyle = col
    c.lineWidth = t
    c.strokeRect(d, d, w - 2 * d, h - 2 * d)
  }
  for (let x = 33; x < w; x += 52) for (const y of [34, h - 34]) snowflake(c, x, y, 17, '#ffce88')
  for (let y = 86; y < h - 65; y += 52) for (const x of [34, w - 34]) snowflake(c, x, y, 16, '#ffce88')
  for (let x = 151; x < w - 95; x += 122)
    for (let y = 155; y < h - 90; y += 113) snowflake(c, x, y, 16, '#ca5533')
  c.save()
  c.translate(w / 2, h / 2)
  c.scale(1.32, 1)
  c.rotate(pi / 4)
  for (const [d, col] of [
    [188, '#f6b46a'],
    [180, '#962722'],
    [158, '#efb065'],
    [152, '#17433a'],
    [129, '#f4b56b'],
    [121, '#8b1620'],
  ]) {
    c.fillStyle = col
    c.fillRect(-d, -d, d * 2, d * 2)
  }
  c.restore()
  snowflake(c, w / 2, h / 2, 114, '#edb371')
  for (let x of [222, w - 222]) for (let y of [208, h - 208, h / 2]) snowflake(c, x, y, 54, '#fdcb89')
  for (let i = 0; i < 98000; i++) {
    c.fillStyle = rand() < 0.5 ? '#fff1' : '#28131e22'
    c.fillRect(rand() * w, rand() * h, 3, 1.6)
  }
}
function floor(c, w, h) {
  const rows = 21
  for (let i = 0; i < rows; i++) {
    const y = (i * h) / rows
    for (let x = -rand() * 485; x < w; x += 512) {
      c.fillStyle = ['#b66c41', '#c17a46', '#a95b34', '#b96138', '#b86a40'][Math.floor(rand() * 5)]
      c.fillRect(x, y, 513, h / rows + 1)
      for (let k = 0; k < 95; k++) {
        const b = y + (rand() * h) / rows
        c.strokeStyle = rand() > 0.6 ? '#ffddaa18' : '#45231d19'
        c.lineWidth = rand() * 3
        c.beginPath()
        c.moveTo(x, b)
        c.quadraticCurveTo(x + rand() * 400, b + rand() * 14 - 7, x + 511, b)
        c.stroke()
      }
      c.strokeStyle = '#592d2466'
      c.lineWidth = 3
      c.strokeRect(x, y, 512, h / rows)
      c.fillStyle = '#ffdea355'
      c.fillRect(x, y + 3, 511, 2)
    }
  }
}
function night(c, w, h, moon = false) {
  let sky = c.createLinearGradient(0, 0, 0, h)
  sky.addColorStop(0, '#091236')
  sky.addColorStop(0.6, '#294d97')
  sky.addColorStop(1, '#ee8a97')
  c.fillStyle = sky
  c.fillRect(0, 0, w, h)
  for (let i = 0; i < 260; i++) {
    c.fillStyle = '#fff9e2'
    c.beginPath()
    c.arc(rand() * w, rand() * h, 0.4 + rand() * 1.6, 0, TAU)
    c.fill()
  }
  if (moon) {
    c.shadowColor = '#ffeeaa'
    c.shadowBlur = 33
    c.fillStyle = '#fff7c6'
    c.beginPath()
    c.arc(326, 170, 47, 0, TAU)
    c.fill()
    c.shadowBlur = 0
  }
  for (let i = 0; i < 3; i++) {
    c.fillStyle = ['#566cb0', '#2e4886', '#869dd1'][i]
    c.beginPath()
    c.moveTo(0, h)
    for (let x = 0; x < w + 100; x += 62)
      c.lineTo(x, h * (0.45 + i * 0.154) + Math.cos(x / 128 + i) * 55 + rand() * 49)
    c.lineTo(w, h)
    c.fill()
  }
  for (let i = 0; i < 38; i++) {
    const x = rand() * w,
      y = rand() * 161 + h * 0.742,
      s = rand() * 133 + 48
    for (let j = 0; j < 3; j++)
      for (const k of [0, 1]) {
        c.fillStyle = k ? '#bddcff' : '#172e58'
        c.beginPath()
        c.moveTo(x, y - s + j * s * 0.234)
        c.lineTo(x - s * 0.197, y - s * 0.549 + j * s * 0.234 - k * s * 0.143)
        c.lineTo(x + s * 0.197, y - s * 0.549 + j * s * 0.234 - k * s * 0.143)
        c.fill()
      }
  }
  for (let i = 0; i < 10; i++) {
    const x = rand() * w,
      y = h * 0.808 + rand() * 104
    c.fillStyle = '#503553'
    c.fillRect(x, y, 86, 68)
    c.fillStyle = '#f9fbff'
    c.beginPath()
    c.moveTo(x - 10, y)
    c.lineTo(x + 42, y - 42)
    c.lineTo(x + 99, y)
    c.fill()
    c.fillStyle = '#ffbc52'
    c.shadowColor = '#ff9e22'
    c.shadowBlur = 17
    for (let k = 0; k < 3; k++) c.fillRect(x + 8 + k * 26, y + 12, 15, 21)
    c.shadowBlur = 0
  }
}
function chain(p, x, y, z, width, dip, n) {
  let prev
  for (let i = 0; i <= n; i++) {
    const b = i / n,
      xx = x + width * b,
      yy = y - dip * Math.sin(pi * b)
    if (prev) bar(p, green, prev, [xx, yy, z], 0.039)
    prev = [xx, yy, z]
    ball(p, bright(i % 3 ? 0xffef97 : 0xffb747), xx, yy - 0.058, z, 0.058)
    glow(p, xx, yy - 0.058, z + 0.055, 0.53)
  }
}
function hearth(p, fx) {
  const g = group(p, -4.51, 0, -4.26)
  box(g, 0x7e3023, 0, 3.63, -0.282, 3.55, 7.26, 0.69)
  for (let i = 0; i < 24; i++)
    for (let j = 0; j < 6; j++) {
      let x = -1.55 + j * 0.614 + (i % 2) * 0.29
      if (x > 1.7) continue
      box(
        g,
        [0xab4931, 0xb2573d, 0x973d2f][Math.floor(rand() * 3)],
        x,
        0.14 + i * 0.3,
        0.081,
        0.593,
        0.277,
        0.099,
      )
    }
  box(g, 0x351919, 0, 1.119, 0.19, 2.314, 2.16, 0.18)
  for (let k of [-1, 1])
    for (let i = 0; i < 7; i++)
      box(g, i % 2 ? 0xc96546 : 0xaf513e, 1.443 * k, i * 0.292 + 0.161, 0.291, 0.622, 0.276, 0.65, 0.024)
  box(g, 0xba6042, 0, 2.259, 0.271, 3.56, 0.44, 0.728)
  box(g, oak, 0, 0.124, 0.574, 3.97, 0.248, 1.881, 0.038)
  box(g, 0x6c301b, 0, 2.582, 0.268, 4.187, 0.257, 1.183, 0.047)
  box(g, 0xbc6a36, 0, 2.713, 0.277, 4.27, 0.073, 1.22, 0.015)
  for (let i = -2; i < 3; i++)
    bar(
      g,
      0x53211a,
      [-0.93, 0.424, 0.78 + i * 0.13],
      [0.93, 0.34 + rand() * 0.232, 0.78 - i * 0.115],
      0.123,
    )
  const f = group(fx, -4.51, 0.441, -3.61)
  const flameGeo = new T.LatheGeometry(
    [
      [0, 0],
      [0.68, 0.018],
      [0.96, 0.131],
      [0.99, 0.218],
      [0.82, 0.393],
      [0.54, 0.56],
      [0.31, 0.68],
      [0.15, 0.83],
      [0, 1],
    ].map((v) => new T.Vector2(...v)),
    14,
  )
  for (let i = 0; i < 18; i++) {
    const layer = Math.floor(i / 6),
      x = ((i % 6) - 2.5) * 0.265 + layer * 0.034
    const m = new T.Mesh(flameGeo, bright([0xff5413, 0xffa215, 0xffe764][layer]))
    m.position.set(x, 0.028, layer * 0.206)
    m.scale.set(
      0.228 - layer * 0.021,
      (0.57 + Math.cos(x * 2) * 0.52 + rand() * 0.21) * (1.23 - layer * 0.34),
      0.194,
    )
    m.userData.size = m.scale.y
    f.add(m)
  }
  for (let i = 0; i < 4; i++) {
    bar(g, 0x37211e, [-0.865 + i * 0.562, 0.313, 1.211], [-0.865 + i * 0.562, 0.652, 1.211], 0.035)
  }
  bar(g, 0x271416, [-1.04, 0.522, 1.21], [1.04, 0.522, 1.21], 0.04)
  for (let i = -1; i <= 1; i++)
    bar(g, 0x58301b, [-0.894, 0.441 + i * 0.059, 1.156], [0.954, 0.452 - i * 0.077, 1.157], 0.078)
  glow(g, 0, 1, 1.636, 4.62, 0xff6711)
  for (let i = 0; i < 3; i++) {
    let s = group(g, -1.145 + i * 1.127, 2.318, 0.963)
    s.rotation.z = -0.24
    cyl(s, i === 1 ? green : red, 0, -0.258, 0, 0.17, 0.6, 0.158)
    ball(s, i === 1 ? green : red, -0.115, -0.535, 0, 0.257, 0.15, 0.156)
    cyl(s, cream, 0, 0, 0, 0.198, 0.175)
    star(s, cream, 0, -0.291, 0.162, 0.092)
  }
  for (let i = 0; i < 44; i++) {
    let a = (i * TAU) / 44,
      x = Math.sin(a) * 0.952,
      y = 4.14 + Math.cos(a) * 0.952
    ball(g, i % 2 ? 0x16452c : 0x2e6439, x, y, 0.373, 0.253, 0.229, 0.248)
    if (i % 4 === 0) {
      ball(g, red, x, y, 0.62, 0.098)
      ball(g, bright(0xffdf70), x + 0.114, y + 0.129, 0.612, 0.051)
    }
  }
  for (let k of [-1, 1]) {
    ball(g, red, k * 0.285, 5.057, 0.713, 0.362, 0.218, 0.123).rotation.z = k * 0.29
    box(g, red, 0.149 * k, 4.835, 0.706, 0.222, 0.561, 0.08).rotation.z = k * 0.4
    candle(g, k * 1.67, 2.751, 0.392, 0.572)
    candle(g, k * 1.376, 2.759, 0.377, 0.291)
  }
  ball(g, red, 0, 5.029, 0.798, 0.15)
  chain(g, -1.91, 2.639, 0.893, 3.862, 0.172, 16)
  shade(g, 6.44, 2.65, 0, 1.164)
  return f
}
export function buildRoom(scene) {
  const p = group(scene),
    fx = group(scene)
  const sky = group(scene, 0, 7.36, 1)
  cyl(sky, bright(0x192544), 0, 0, 0, 2.54, 0.1)
  for (let i = 0; i < 10; i++) {
    const a = (i * pi) / 5,
      b = ((i + 1) * pi) / 5,
      r = i % 2 ? 1.15 : 2.49,
      s = i % 2 ? 2.49 : 1.15
    bar(
      sky,
      bright(0xffc871),
      [Math.cos(a) * r, -0.08, Math.sin(a) * r],
      [Math.cos(b) * s, -0.08, Math.sin(b) * s],
      0.042,
    )
  }
  const ground = plane(p, canvas(2048, 1536, floor), 0, 0, 2, 22.2, 18.2, true)
  ground.rotation.x = -pi / 2
  ground.material.transparent = false
  const wallpaper = new T.MeshStandardMaterial()
  const shell = group(scene),
    walls = []
  const carpet = plane(
    p,
    canvas(1280, 768, (c, w, h) => {
      c.beginPath()
      c.ellipse(w / 2, h / 2, w / 2, h / 2, 0, 0, TAU)
      c.clip()
      rug(c, w, h)
      c.lineWidth = 40
      c.strokeStyle = '#eda951'
      c.beginPath()
      c.ellipse(w / 2, h / 2, w / 2, h / 2, 0, 0, TAU)
      c.stroke()
    }),
    -3.8,
    0.012,
    1.7,
    7.5,
    6.1,
    true,
  )
  carpet.rotation.x = -pi / 2
  carpet.material.transparent = true
  carpet.material.alphaTest = 0.6
  for (let k = -1; k <= 2; k++) {
    const wall = group(scene, k === 2 ? 0 : k * 11, 0, k === 2 ? 11 : k === 0 ? -7 : 2)
    walls.push(wall)
    wall.rotation.y = (-k * pi) / 2
    const width = Math.abs(k) === 1 ? 18 : 22
    for (let i = -width; i < width; i++) {
      box(wall, i % 2 ? 0x683221 : 0x773521, i * 0.5 + 0.25, 0.701, 0, 0.492, 1.406, 0.13)
      box(wall, 0x163830, i * 0.5, 4.404, 0, 0.018, 5.931, 0.021)
    }
    for (let y of [0.128, 1.427, 6.287, 7.26]) box(wall, oak, 0, y, 0.096, width, 0.18, 0.22)
    for (let j of [-width / 2 + 0.24, width / 2 - 0.24])
      box(wall, oak, j, 3.61, 0.108, 0.406, 7.26, 0.31)
    for (let i = 0; i < 4; i++)
      chain(wall, -width / 2 + (i * width) / 4, 6.313, 0.295, width / 4, 0.68, 18)
    batch(wall)
    box(wall, wallpaper, 0, 3.81, -0.144, width, 7.66, 0.26)
  }
  const roof = box(scene, 0x542f26, 0, 7.65, 2, 22, 0.2, 18)
  const fireBase = group(p, -6.41, 0, -4.31),
    fireFx = group(fx, -6.41, 0, -4.31)
  fireBase.rotation.y = fireFx.rotation.y = pi / 2
  const f = hearth(fireBase, fireFx)
  const win = group(p, 0.66, 3.699, -6.81)
  plane(
    win,
    canvas(1024, 760, (c, w, h) => night(c, w, h, true)),
    0,
    0,
    0.08,
    5.44,
    4.29,
  )
  for (let x of [-2.72, -1.36, 0, 1.36, 2.72])
    box(win, oak, x, 0, 0.213, Math.abs(x) > 2 ? 0.23 : 0.092, 4.446, 0.23)
  for (let y of [-2.148, -0.713, 0.714, 2.148])
    box(win, oak, 0, y, 0.211, 5.64, Math.abs(y) > 2 ? 0.22 : 0.086, 0.252)
  box(win, 0xac6035, 0, -2.208, 0.267, 5.862, 0.162, 0.73)
  for (let k of [-1, 1])
    for (let i = 0; i < 5; i++) {
      const m = cyl(
        win,
        i % 2 ? 0x94222b : 0xae2d30,
        k * (2.788 - i * 0.116),
        0.04,
        0.51,
        0.188,
        4.569,
        0.139,
      )
      m.rotation.z = k * 0.057
    }
  chain(win, -2.57, 2.16, 0.583, 5.14, 0.526, 22)
  const bay = win.clone()
  bay.children[0].material = plane(null, canvas(1024, 760, night), 0, 0, 0, 1, 1).material
  bay.position.x = -6.35
  p.add(bay)
  const side = bay.clone()
  side.position.set(10.81, 3.699, 1)
  side.rotation.y = -pi / 2
  p.add(side)
  const snowGeo = new T.BufferGeometry(),
    arr = new Float32Array(450)
  for (let i = 0; i < arr.length; i += 3) {
    arr[i] = (rand() - 0.5) * 4.76
    arr[i + 1] = (rand() - 0.5) * 4.15
    arr[i + 2] = 0.125
  }
  snowGeo.setAttribute('position', new T.BufferAttribute(arr, 3))
  win.add(new T.Points(snowGeo, new T.PointsMaterial({ color: 0xfffaff, size: 0.031 })))
  // Television and photo string
  const tv = group(p, 5, 0, -5.98)
  box(tv, oak, 0, 0.568, 0, 3.38, 0.92, 1.366, 0.056)
  box(tv, 0xba6734, 0, 1.055, 0, 3.505, 0.144, 1.463, 0.029)
  for (let k = -1; k <= 1; k++) {
    box(tv, 0x683321, k * 1.08, 0.565, 0.68, 1, 0.676, 0.087, 0.041)
    ball(tv, gold, k * 1.08, 0.665, 0.762, 0.068)
  }
  shade(tv, 5.5, 2.13)
  box(tv, dark, 0, 2.056, 0, 2.73, 1.81, 1.006, 0.168)
  box(tv, 0xa96036, 0, 2.085, 0.471, 2.639, 1.732, 0.15, 0.075)
  box(tv, 0x311f24, -0.165, 2.095, 0.577, 2.139, 1.432, 0.093, 0.046)
  for (let i = 0; i < 2; i++)
    cyl(tv, gold, 1.109, 2.578 - i * 0.351, 0.607, 0.117, 0.087).rotation.x = pi / 2
  for (let i = 0; i < 6; i++) box(tv, dark, 1.109, 1.514 + i * 0.093, 0.555, 0.221, 0.034, 0.018)
  const screen = canvas(512, 320, (c, w, h) => {
    c.fillStyle = '#0f3531'
    c.fillRect(0, 0, w, h)
    snowflake(c, 256, 98, 49, '#ffe09e')
    c.textAlign = 'center'
    c.fillStyle = '#ffe8b9'
    c.font = 'bold 55px Georgia'
    c.fillText('Merry Christmas', 256, 223)
  })
  plane(tv, screen, -0.164, 2.103, 0.631, 2.017, 1.293)
  chain(p, 3.364, 5.178, -6.46, 3.608, 0.403, 12)
  for (let i = 0; i < 4; i++) {
    let g = group(p, 3.807 + i * 0.89, 4.272 + Math.abs(i - 1.5) * 0.135, -6.48)
    g.rotation.z = ((i % 2) - 0.5) * 0.23
    box(g, cream, 0, 0, 0, 0.763, 0.911, 0.057)
    box(g, [0x78302b, 0x1a6052, 0x453a58, 0x944227][i], 0, 0.039, 0.04, 0.651, 0.657, 0.018)
    star(g, cream, 0, 0.034, 0.069, 0.21)
    box(g, oak, 0, 0.465, 0.062, 0.078, 0.216, 0.09)
  }
  // Side bookcases
  for (let k of [-1, 1]) {
    const g = group(p, k * 10.58, 0, -4.5)
    g.rotation.y = (-k * pi) / 2
    for (let i = 0; i < 6; i++) {
      box(g, oak, 0, 0.354 + i * 0.929, 0, 3.007, 0.113, 0.828)
      if (i === 5) break
      for (let j = 0; j < 14; j++) {
        const h = 0.369 + rand() * 0.41,
          x = -1.233 + j * 0.186
        box(
          g,
          [red, 0x1c393c, 0xd09554, 0x6a3423, 0x2b5654][Math.floor(rand() * 5)],
          x,
          0.411 + i * 0.929 + h / 2,
          0.104,
          0.163,
          h,
          0.41,
        )
        box(g, gold, x, 0.511 + i * 0.929, 0.319, 0.158, 0.021, 0.01)
      }
    }
  }
  const door = group(walls[3], -5, 0, 0.24)
  box(door, oak, 0, 2.24, 0, 3.4, 4.48, 0.32)
  box(door, green, 0, 2.16, 0.21, 3, 4.32, 0.22)
  ball(door, gold, 1.15, 1.94, 0.39, 0.113)
  star(door, gold, 0, 3, 0.36, 0.49)
  for (let j = -1; j <= 1; j++) box(door, oak, j * 0.92, 0.93, 0.33, 0.8, 1.52, 0.07)
  const rear = bay.clone()
  rear.position.set(2.8, 3.7, 0.18)
  walls[3].add(rear)
  for (const k of [-1, 1]) {
    const e = group(shell, k * 11.34, 0, 2)
    e.rotation.y = (k * pi) / 2
    box(e, oak, 0, 3.78, 0, 18.65, 7.6, 0.2)
    for (let j = -1; j <= 1; j++) {
      box(e, bright(0xffc975), j * 5, 3.9, 0.16, 2.6, 3.1, 0.1)
      box(e, oak, j * 5, 3.9, 0.25, 0.16, 3.2, 0.15)
      box(e, oak, j * 5, 3.9, 0.25, 2.8, 0.16, 0.15)
    }
    box(shell, 0xe7f5ff, k * 5.68, 9.35, 2, 12.86, 0.49, 20).rotation.z = -k * 0.316
    const face = group(shell, 0, 0, 2 + k * 9.34)
    face.rotation.y = k === 1 ? 0 : pi
    box(face, 0x87482e, 0, 3.8, 0, 22.8, 7.6, 0.2)
    for (let j = 0; j < 16; j++) box(face, oak, 0, 7.6 + j * 0.22, 0, 22.8 - j * 1.38, 0.24, 0.2)
    chain(face, -11, 7.4, 0.22, 22, 1.2, 45)
    star(face, bright(0xffdf77), 0, 8, 0.26, 1)
    box(face, green, 0, 2, 0.24, 3, 4, 0.24)
    ball(face, gold, 1, 2, 0.45, 0.12)
    for (const x of [-7, 7]) {
      box(face, bright(0xffc268), x, 3.7, 0.2, 3.5, 3.1, 0.2)
      box(face, oak, x, 3.7, 0.32, 0.17, 3.2, 0.15)
      box(face, oak, x, 3.7, 0.32, 3.6, 0.15, 0.15)
      box(face, 0xf4ffff, x, 2, 0.38, 4, 0.3, 0.65)
    }
  }
  box(shell, 0x884132, 6, 10, 0, 1.4, 4, 1.4)
  box(shell, 0xeaffff, 0, -0.26, 2, 100, 0.42, 100)
  for (let j = 0; j < 42; j++) {
    const a = (j * TAU) / 42,
      r = 18 + rand() * 9
    for (let h = 0; h < 3; h++)
      cyl(
        shell,
        h === 0 ? green : 0xbcdde4,
        Math.cos(a) * r,
        2 + h * 1.6,
        2 + Math.sin(a) * r,
        0,
        4,
        2.1 - h * 0.35,
      )
  }
  for (let i = 0; i < 420; i++)
    ball(shell, bright(0xf5eaff), (rand() - 0.5) * 60, rand() * 20, (rand() - 0.5) * 60, 0.034)
  batch(shell)
  shell.visible = false
  batch(p)
  scene.add(new T.HemisphereLight(0xffe6db, 0xffb5a0, 1.11))
  const sun = new T.DirectionalLight(0xffe8bd, 1.28)
  sun.position.set(-3, 8, 5)
  scene.add(sun)
  const fire = shadowLight(scene, 0xff701e, 16, -8, 1.55, 0.2, 7)
  shadowLight(scene, 0xffaf52, 13, 5.58, 3.37, -1.26, 8)
  shadowLight(scene, 0xffb851, 9, 0.44, 4, 0, 7)
  shadowLight(scene, 0x97bdff, 5, -1, 3.78, -4, 5)
  return (t, mode, wall = 0, floor = 0, heat = 1) => {
    shell.visible = mode === 2
    p.visible = fx.visible = mode !== 2
    sky.visible = roof.visible = !mode
    walls.forEach((w, j) => (w.visible = !mode || (mode === 1 && j !== 3)))
    wallpaper.color.set([0x174238, 0xffebc7, 0x995337, 0x36517a, 0x732130, 0xe69299, 0xba7543][wall])
    ground.material.color.set(
      [0xffffff, 0xffedcf, 0xca906a, 0xadcfff, 0xa36555, 0xffc2e0, 0x99786a][floor],
    )
    f.visible = !!heat
    fire.intensity = 10 + Math.sin(t * 6) * 1.14 + Math.cos(t * 9)
    fire.intensity *= heat
    f.children.forEach((m, i) => {
      m.scale.y = m.userData.size * (1 + 0.21 * Math.sin(t * 6 + i * 1.9))
      m.rotation.z = Math.sin(t * 4 + i * 0.87) * 0.139
    })
    for (let i = 1; i < arr.length; i += 3)
      arr[i] = 2.058 - ((i * 0.61 + t * (0.14 + (i % 7) * 0.037)) % 4.11)
    snowGeo.attributes.position.needsUpdate = true
  }
}
