import {
  group,
  cyl,
  ball,
  star,
  glow,
  bright,
  batch,
  box,
  bar,
  shade,
  pi,
  TAU,
  photograph,
  cream,
  gold,
  red,
  green,
  canvas,
  plane,
  rng,
} from './art.js'
export const stickers = ['🍗', '🐱', '🧸', '🍓', '🐸', '🍔']
export const palettes = [
  [0xc71c31, 0xffc252, 0xffeddc],
  [0x8dcaff, 0xe4faff, 0x6365bd],
  [0xff8e9c, 0xffe193, 0xef4c64],
]
export function buildTree(root, tree) {
  const { mode, photos, fx, theme, marks, sticker } = tree,
    colors = palettes[theme],
    rand = rng(10)
  const base = group(root),
    spin = group(root),
    halo = [],
    tiles = []
  shade(base, 5.037, 3.58)
  cyl(base, 0x804423, 0, 0.59, 0, 0.22, 1.18)
  star(base, bright(0xffd359), 0, 5.115, 0, 0.427)
  halo.push(glow(base, 0, 5.125, 0.166, 1.763))
  const classic = mode === 0
  if (classic) {
    for (let i = 0; i < 8; i++) {
      const h = i * 0.5 + 0.69,
        r = 1.77 - i * 0.18
      cyl(base, i % 2 ? 0x105336 : 0x14573a, 0, h + 0.528, 0, 0.052, 1.431, r, 26)
      for (let j = 0; j < 22; j++) {
        const a = (TAU * (j + i * 0.36)) / 22
        const g = group(base, 0, h, 0)
        g.rotation.y = a
        const tip = cyl(
          g,
          [0x116342, 0x1b6a44, 0x1b5a35, 0x124f31][j % 4],
          0,
          0.159 + rand() * 0.077,
          r * 0.756,
          0.005,
          0.897,
          r * 0.171,
          7,
        )
        tip.rotation.x = -0.924
      }
    }
  }
  let prev
  for (let i = 0; i <= 196; i++) {
    const a = i * 0.192,
      y = 0.806 + i * 0.0196,
      r = 1.983 - 0.348 * y
    const v = [Math.sin(a) * r, y + 0.067 * Math.sin(a * 3), Math.cos(a) * r]
    if (prev) bar(base, 0xf1a82e, prev, v, 0.014)
    prev = v
    if (i % 2 === 0) {
      ball(base, bright(i % 4 ? 0xffed8c : 0xfff8c7), ...v, 0.05)
      if (v[2] > -0.3) halo.push(glow(base, ...v, 0.477))
    }
  }
  if (classic) {
    for (let i = 0; i < 63; i++) {
      const y = 1 + i * 0.055,
        a = i * 2.39,
        r = 2.015 - 0.373 * y,
        x = r * Math.sin(a),
        z = r * Math.cos(a)
      const size = 0.075 + rand() * 0.071
      ball(base, colors[i % 3], x, y, z, size)
      ball(base, bright(0xffefce), x - size * 0.34, y + size * 0.43, z + size * 0.82, size * 0.143)
      cyl(base, gold, x, y + size, z, 0.034, 0.062)
    }
    for (const { u, v, k } of marks) {
      const y = 0.95 + v * 3.53,
        a = u * 1.14,
        r = 2.076 - y * 0.356
      const g = group(base, r * Math.sin(a), y, r * Math.cos(a))
      g.rotation.y = a
      if (k === 0) star(g, bright(0xffe178), 0, 0, 0, 0.192)
      if (k === 1) {
        for (const s of [-1, 1]) ball(g, red, s * 0.129, 0, 0, 0.171, 0.111, 0.062).rotation.z = 0.24 * s
        ball(g, gold, 0, 0, 0.067, 0.061)
      }
      if (k === 2) {
        cyl(g, gold, 0, 0, 0, 0.061, 0.21, 0.17)
        ball(g, cream, 0, -0.11, 0, 0.049)
      }
      if (k === 3) ball(g, 0xf63550, 0, 0, 0, 0.174)
    }
  } else {
    const count = mode === 1 ? 44 : Math.max(15, photos.length)
    const cv = canvas(256, 256, (c) => {
      c.font = '180px "Segoe UI Emoji",sans-serif'
      c.textAlign = 'center'
      c.textBaseline = 'middle'
      c.fillText(stickers[sticker], 128, 135)
    })
    for (let i = 0; i < count; i++) {
      const y = 0.806 + (i / count) * 3.772,
        a = i * 2.4,
        r = 2.05 - 0.353 * y
      const g = group(spin, Math.sin(a) * r, y, Math.cos(a) * r)
      const s = mode === 1 ? 0.527 : 0.693
      if (photos.length) {
        if (mode === 2 && !photos[i % photos.length].startsWith('data:image/png'))
          box(g, cream, 0, -0.043, 0, s + 0.066, s + 0.159, 0.029)
        photograph(g, photos[i % photos.length], s, s)
      } else plane(g, cv, 0, 0, 0, s, s)
      tiles.push([g, y, a, r])
    }
  }
  batch(base)
  return (t) => {
    halo.forEach((m, i) => m.scale.setScalar((i ? 0.51 : 1.914) * (0.91 + 0.225 * Math.sin(i + t * 3))))
    if (!classic) {
      spin.rotation.y = t * (fx === 2 ? 1.29 : 0.381)
      for (const [g, y, a, r] of tiles) {
        g.rotation.y = -spin.rotation.y
        g.rotation.z = 0.13 * Math.sin(a + (fx === 1 ? t * 5 : 0))
        g.position.y = y + (fx === 1 ? 0.198 * Math.sin(t * 5 + a) : 0.048 * Math.sin(t * 2 + a))
        g.scale.setScalar(fx === 2 ? 1 + 0.209 * Math.sin(t * 9 + a) : 1)
        if (fx === 3) {
          const factor = 1 + 0.55 * Math.pow(Math.sin(t * 0.65), 8)
          g.position.x = Math.sin(a) * r * factor
          g.position.z = Math.cos(a) * r * factor
          g.position.y = y + (factor - 1) * Math.sin(a * 4)
        }
        if (fx === 4) g.scale.setScalar(0.65 + 0.64 * Math.pow(0.5 + 0.5 * Math.cos(t * 3 - y * 2), 4))
        if (fx === 5) {
          const h = 0.806 + ((y - 0.806 + t * 0.49) % 3.772),
            rad = 2.05 - 0.353 * h
          g.position.set(Math.sin(a) * rad, h, Math.cos(a) * rad)
          g.scale.setScalar(Math.min(1, (h - 0.806) * 4, (4.58 - h) * 4))
        }
      }
    }
  }
}
