import {
  group,
  box,
  ring,
  ball,
  cyl,
  bar,
  star,
  bright,
  glow,
  shade,
  batch,
  photograph,
  pi,
  TAU,
  cream,
  gold,
  red,
  green,
  oak,
  dark,
} from './art.js'
const snow = 0xfff5e5,
  ink = 0x30191e
export function animal(type) {
  const base = group(),
    p = group(base)
  const fur = [snow, 0xf3963e, 0x99562e, 0xf6ce8b, 0x2f4355, 0xe85e23][type],
    scarf = [red, green, 0xa92631, 0x437a99, 0xdc4336, 0x265946][type]
  const head = group(p, 0, 0.99, 0)
  ball(p, fur, 0, 0.48, 0, 0.355, 0.424, 0.305)
  ball(p, snow, 0, 0.45, 0.135, 0.28, 0.335, 0.185)
  for (const k of [-1, 1]) {
    ball(p, fur, k * 0.19, 0.126, 0.072, 0.18, 0.132, 0.22)
  }
  ball(head, fur, 0, 0, 0, 0.538, 0.454, 0.46)
  for (const k of [-1, 1]) {
    if (type === 0) {
      ball(head, fur, k * 0.227, 0.578, -0.068, 0.133, 0.414, 0.117).rotation.z = -k * 0.17
      ball(head, 0xffa29c, k * 0.236, 0.609, 0.005, 0.079, 0.304, 0.055).rotation.z = -k * 0.17
    } else if (type === 1 || type === 5) {
      cyl(head, fur, k * 0.34, 0.335, 0, 0.012, 0.42, 0.208, 4).rotation.z = -k * 0.29
      cyl(head, 0xff9280, k * 0.339, 0.336, 0.085, 0.004, 0.262, 0.14, 4).rotation.z = -k * 0.29
    } else if (type === 2) {
      ball(head, fur, k * 0.378, 0.314, -0.03, 0.18)
      ball(head, 0xedb07d, k * 0.378, 0.314, 0.076, 0.102)
    } else if (type === 3)
      ball(head, 0x925036, k * 0.49, -0.015, -0.01, 0.15, 0.344, 0.19).rotation.z = k * 0.212
    else ball(head, snow, k * 0.137, -0.058, 0.184, 0.311, 0.356, 0.31)
    if (type === 5) ball(head, snow, k * 0.265, -0.122, 0.233, 0.262, 0.174, 0.16)
    ball(head, 0xff8d81, k * 0.308, -0.107, type === 4 ? 0.423 : 0.363, 0.075, 0.038, 0.027)
  }
  if (type === 1)
    for (let i = -1; i <= 1; i++)
      ball(head, 0xc15922, i * 0.119, 0.275, 0.336, 0.031, 0.093, 0.027).rotation.x = -0.57
  if (type === 2 || type === 3) ball(head, 0xffdaa0, 0, -0.135, 0.414, 0.186, 0.136, 0.079)
  ball(
    head,
    type === 4 ? 0xffaa10 : type === 0 ? 0xfa827b : ink,
    0,
    -0.085,
    0.493,
    type === 4 ? 0.098 : 0.049,
    0.037,
    0.04,
  )
  if (type !== 4)
    for (const k of [-1, 1]) bar(head, ink, [0, -0.122, 0.503], [k * 0.039, -0.151, 0.498], 0.009)
  // striped knitted scarf
  cyl(p, scarf, 0, 0.698, 0, 0.415, 0.133, 0.39)
  for (let i = 0; i < 24; i++)
    ball(
      p,
      i % 4 ? scarf : cream,
      0.381 * Math.sin((i * TAU) / 24),
      0.69,
      0.381 * Math.cos((i * TAU) / 24),
      0.064,
      0.093,
      0.062,
    )
  const tail = group(p, 0.174, 0.53, 0.33)
  tail.rotation.z = 0.29
  box(tail, scarf, 0, 0, 0, 0.148, 0.375, 0.088, 0.03)
  for (let i = 0; i < 2; i++) box(tail, cream, 0, -0.132 + i * 0.061, 0.047, 0.147, 0.026, 0.01)
  if (type === 4 || type === 0 || type === 2) {
    const hat = group(head, 0, 0.298, 0)
    cyl(hat, scarf, 0, 0.099, 0, 0.17, 0.297, 0.395)
    for (let i = 0; i < 28; i++)
      ball(
        hat,
        scarf,
        0.378 * Math.sin((i * TAU) / 28),
        0,
        0.365 * Math.cos((i * TAU) / 28),
        0.064,
        0.077,
        0.061,
      )
    ring(hat, cream, 0, 0.084, 0, 0.297, 0.017).rotation.x = pi / 2
    ball(hat, snow, 0, 0.291, 0, 0.107)
    star(hat, gold, 0, 0.011, 0.428, 0.072)
  }
  ball(p, fur, 0, 0.34, -0.32, 0.156)
  batch(p)
  p.userData.limbs = []
  for (const k of [-1, 1]) {
    const arm = group(p, k * 0.34, 0.61, 0.02)
    ball(arm, fur, 0, -0.115, 0, 0.117, 0.208, 0.122)
    const eye = group(p, k * 0.203, 0.971, type === 4 ? 0.481 : 0.432)
    ball(eye, ink, 0, 0, 0, 0.049, 0.061, 0.036)
    ball(eye, bright(0xffffff), -0.006, 0.025, 0.03, 0.014)
    p.userData.limbs.push({ arm, eye, k })
  }
  const snack = (p.userData.snack = group(p, 0, 0.69, 0.58))
  cyl(snack, 0xd48b45, 0, 0, 0, 0.155, 0.072).rotation.x = pi / 2
  for (let j = 0; j < 6; j++) ball(snack, dark, 0.09 * Math.sin(j), 0.09 * Math.cos(j), 0.04, 0.02)
  const mug = (p.userData.mug = group(p, 0, 0.66, 0.57))
  cyl(mug, red, 0, 0, 0, 0.16, 0.27, 0.13)
  ring(mug, gold, 0.17, 0, 0, 0.07, 0.02)
  snack.visible = mug.visible = false
  shade(base, 1.42, 0.73)
  return base
}
export function present(p, x, y, z, s, c, ribbon = gold, open = false) {
  const g = group(p, x, y, z)
  g.scale.setScalar(s)
  box(g, c, 0, 0.4, 0, 1, 0.8, 0.86, 0.034)
  if (!open) box(g, c, 0, 0.799, 0, 1.06, 0.168, 0.92, 0.024)
  box(g, ribbon, 0, 0.45, 0, 0.137, 0.914, 0.939)
  box(g, ribbon, 0, 0.45, 0, 1.074, 0.916, 0.13)
  if (open) return
  for (const k of [-1, 1]) {
    const m = ring(g, ribbon, 0.127 * k, 0.969, 0, 0.124, 0.034)
    m.scale.set(1.21, 0.56, 1)
    m.rotation.z = k * 0.51
  }
}
export function candle(p, x, y, z, h = 0.42) {
  cyl(p, cream, x, y + h / 2, z, 0.109, h)
  cyl(p, gold, x, y + 0.03, z, 0.14, 0.05)
  ball(p, bright(0xffffad), x, y + h + 0.076, z, 0.041, 0.112, 0.041)
  glow(p, x, y + h + 0.09, z, 0.61)
}
export function furniture(item) {
  const p = group(),
    kind = item.kind
  const shadow = (s, d = s) => shade(p, s, d)
  if (kind === 'desk') {
    box(p, oak, 0, 0.98, 0, 3.62, 0.16, 1.6, 0.05)
    box(p, red, 0, 1.062, 0, 0.86, 0.014, 1.63)
    for (const x of [-1.58, 1.58]) for (const z of [-0.6, 0.6]) box(p, oak, x, 0.46, z, 0.16, 0.92, 0.16)
    shadow(5.3, 2.6)
  } else if (kind === 'cup') {
    cyl(p, red, 0, 0.2, 0, 0.21, 0.4, 0.18)
    cyl(p, dark, 0, 0.401, 0, 0.19, 0.01)
    ring(p, red, 0.218, 0.22, 0, 0.12, 0.034)
    star(p, cream, 0, 0.21, 0.202, 0.08)
    for (let i = 0; i < 3; i++)
      ball(p, snow, 0.09 * Math.sin(i * 2), 0.42, 0.08 * Math.cos(i * 2), 0.055)
  } else if (kind === 'cookie') {
    cyl(p, cream, 0, 0.042, 0, 0.41, 0.082, 0.36)
    for (let i = 0; i < 3; i++) {
      let g = group(p, 0.19 * Math.sin(i * 2.1), 0.11, 0.19 * Math.cos(i * 2.1))
      cyl(g, 0xcd7a38, 0, 0, 0, 0.163, 0.087)
      for (let j = 0; j < 5; j++)
        ball(g, dark, 0.097 * Math.sin(j * 5), 0.045, 0.094 * Math.cos(j * 5), 0.024)
    }
  } else if (kind === 'gifts') {
    present(p, 0.24, 0, -0.12, 0.81, red)
    present(p, -0.38, 0, 0.19, 0.62, green, cream, true)
    present(p, 0.24, 0.715, -0.12, 0.41, 0xf4b253, red)
    shadow(2.5, 1.66)
  } else if (kind === 'cake') {
    cyl(p, snow, 0, 0.05, 0, 0.52, 0.065)
    for (let i = 0; i < 5; i++)
      cyl(p, [cream, red, snow, 0xe99857, snow][i], 0, 0.106 + i * 0.072, 0, 0.416, 0.074)
    for (let i = 0; i < 9; i++) {
      const a = (i * TAU) / 9
      ball(p, red, 0.32 * Math.cos(a), 0.499, 0.32 * Math.sin(a), 0.069, 0.1, 0.069)
    }
    cyl(p, cream, 0, 0.605, 0, 0.065, 0.31)
    cyl(p, dark, 0, 0.79, 0, 0.01, 0.06)
    shadow(1.5)
  } else if (kind === 'candle') {
    for (let i = -1; i < 2; i++) {
      const h = [0.43, 0.72, 0.54][i + 1]
      cyl(p, cream, i * 0.244, h / 2, 0, 0.109, h)
    }
    shadow(1.21, 0.64)
  } else if (kind === 'lamp') {
    cyl(p, dark, 0, 0.075, 0, 0.349, 0.15, 0.476)
    cyl(p, oak, 0, 1.4, 0, 0.052, 2.8)
    ball(p, gold, 0, 2.28, 0, 0.16)
    cyl(p, 0xffca79, 0, 2.71, 0, 0.41, 0.76, 0.752, 32)
    for (let i = 0; i < 32; i++) {
      let a = (i * TAU) / 32
      bar(
        p,
        0xffb348,
        [0.41 * Math.sin(a), 3.09, 0.41 * Math.cos(a)],
        [0.751 * Math.sin(a), 2.33, 0.751 * Math.cos(a)],
        0.013,
      )
    }
    shadow(2)
  } else if (kind === 'chair') {
    for (let k of [-1, 1]) {
      for (let j of [-1, 1]) cyl(p, oak, 1.26 * k, 0.17, 0.51 * j, 0.086, 0.34)
      box(p, 0x164537, 1.42 * k, 0.75, 0, 0.4, 0.81, 1.56, 0.166)
      box(p, 0x245a45, 0.61 * k, 1.13, -0.456, 1.34, 1.12, 0.479, 0.176).rotation.x = -0.13
      box(p, 0x31664a, 0.61 * k, 0.634, 0.147, 1.24, 0.324, 1.227, 0.131)
      const g = group(p, k * 0.955, 1.092, -0.015)
      g.rotation.z = -k * 0.23
      g.rotation.x = -0.23
      box(g, k === 1 ? red : cream, 0, 0, 0, 0.723, 0.702, 0.28, 0.13)
      star(g, k === 1 ? cream : red, 0, 0, 0.139, 0.204)
    }
    box(p, green, 0, 0.396, 0, 3.06, 0.303, 1.53, 0.095)
    shadow(5.4, 2.92)
  } else if (kind === 'table' || kind === 'stool') {
    const t = kind === 'table'
    for (let i = 0; i < 4; i++) {
      const a = ((i + 0.5) * pi) / 2
      bar(
        p,
        oak,
        [Math.sin(a) * (t ? 0.62 : 0.32), 0.58, Math.cos(a) * (t ? 0.62 : 0.32)],
        [Math.sin(a) * (t ? 0.7 : 0.418), 0, Math.cos(a) * (t ? 0.7 : 0.418)],
        0.065,
      )
    }
    cyl(p, oak, 0, 0.607, 0, t ? 0.921 : 0.471, 0.152)
    if (t) {
      cyl(p, 0xbd7041, 0, 0.69, 0, 0.914, 0.028)
    } else {
      cyl(p, red, 0, 0.731, 0, 0.474, 0.17)
      const s = star(p, cream, 0, 0.82, 0, 0.318)
      s.rotation.x = -pi / 2
      s.scale.z = 0.07
    }
    shadow(t ? 2.66 : 1.63)
  } else if (kind === 'snowman') {
    ball(p, snow, 0, 0.433, 0, 0.459)
    ball(p, snow, 0, 1, 0, 0.332)
    cyl(p, red, 0, 0.77, 0, 0.33, 0.154)
    for (const k of [-1, 1]) ball(p, ink, 0.122 * k, 1.05, 0.311, 0.027)
    cyl(p, 0xff7100, 0, 1, 0.401, 0, 0.229, 0.052).rotation.x = pi / 2
    cyl(p, green, 0, 1.283, 0, 0.34, 0.062)
    cyl(p, green, 0, 1.451, 0, 0.251, 0.3)
    shadow(1.61)
  } else if (kind === 'books') {
    for (let i = 0; i < 4; i++) {
      const g = group(p, 0, i * 0.14 + 0.075, 0)
      g.rotation.y = i * 0.22
      box(g, [green, red, oak, dark][i], 0, 0, 0, 0.712, 0.14, 0.511)
      box(g, cream, 0, 0, 0.013, 0.696, 0.098, 0.51)
    }
    shadow(1.48)
  } else if (kind === 'plant') {
    cyl(p, 0xcc623a, 0, 0.272, 0, 0.339, 0.544, 0.23)
    for (let i = 0; i < 4; i++) cyl(p, green, 0, 0.91 + i * 0.277, 0, 0, 0.871, 0.64 - i * 0.094)
    shadow(1.68)
  } else if (kind === 'plush') {
    const bear = animal(2)
    bear.children[0].userData.snack.clear()
    bear.children[0].userData.mug.clear()
    p.add(bear)
    p.scale.setScalar(0.65)
  } else if (kind === 'photo') {
    box(p, cream, 0, 0, 0, 0.748, 0.922, 0.03)
    const g = group(p, 0, 0.044, 0)
    photograph(g, item.src, 0.655, 0.657)
    box(p, oak, 0, 0.462, 0.044, 0.073, 0.18, 0.076)
  } else if (kind === 'light') {
    bar(p, oak, [0, 0.3, 0], [0, 0.1, 0], 0.008)
    cyl(p, gold, 0, 0.145, 0, 0.063, 0.086)
    ball(p, bright(item.color), 0, 0, 0, 0.151, 0.183, 0.151)
    glow(p, 0, 0, 0.08, 0.978, item.color)
    star(p, bright(0xfffbca), 0, 0, 0.154, 0.075)
  }
  return batch(p)
}
