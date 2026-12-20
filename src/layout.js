import { clamp, cabin } from './state.js'
export const themes = ['冬青绿', '奶油白', '森林木', '雪夜蓝', '酒红', '草莓粉', '姜饼棕']
export const surfaces = { table: 0.706, chair: 0.8, stool: 0.82, desk: 1.06 }
export const smallProps = [
  'cake',
  'books',
  'gift',
  'gifts',
  'candle',
  'plush',
  'cookie',
  'cup',
  'plant',
  'light',
]
export function detach(i) {
  delete i.parent
  delete i.dx
  delete i.dz
  i.y = 0
}
export function attach(i, p, x, z) {
  i.parent = p.id
  const dx = (x - p.x) / p.s,
    dz = (z - p.z) / p.s,
    c = Math.cos(p.r),
    s = Math.sin(p.r)
  let a = dx * c - dz * s,
    b = dx * s + dz * c
  if (p.kind === 'chair') {
    a = clamp(a, -0.91, 0.91)
    b = 0.32
  } else if (p.kind === 'desk') {
    a = clamp(a, -1.43, 1.43)
    b = clamp(b, -0.47, 0.47)
  } else {
    const d = Math.max(1, Math.hypot(a, b) / (p.kind === 'table' ? 0.56 : 0.16))
    a /= d
    b /= d
  }
  i.dx = a
  i.dz = b
  follow(i, p)
}
function follow(i, p) {
  const c = Math.cos(p.r),
    s = Math.sin(p.r)
  i.x = p.x + p.s * (i.dx * c + i.dz * s)
  i.z = p.z + p.s * (i.dz * c - i.dx * s)
  i.y = surfaces[p.kind] * p.s
}
export function arrange(items) {
  for (const i of items)
    if (i.parent) {
      const p = items.find((j) => j.id === i.parent && !j.stored && surfaces[j.kind])
      if (p) follow(i, p)
      else detach(i)
    }
}
export function hang(i, n) {
  const h = 1.32 + ((n * 1.17) % 2.65),
    a = Math.sin(n * 2.28 - 0.35) * 1.02,
    r = 2.19 - 0.35 * h
  Object.assign(i, { x: -2.5 + Math.sin(a) * r, y: h, z: -4.3 + Math.cos(a) * r, placed: true })
}
export function upgrade(room) {
  if (room.layout === 2) return
  // Only move untouched starter furniture. Keep user decor, IDs and attribution.
  const original = [
    ['chair', -5.6, 0.45],
    ['table', -3.7, 1.62],
    ['lamp', 6.48, -2.32],
    ['stool', 4.5, 1.3],
    ['gifts', 0.4, -1.73],
    ['gifts', 2.45, -1.2],
    ['plush', 3.15, -0.89],
    ['books', -5.8, 2.27],
    ['plant', -6.72, -2.55],
  ]
  if (
    original.every(([kind, x, z], j) => {
      const i = room.items[j]
      return i?.kind === kind && i.x === x && i.z === z && !i.stored && i.s === 1 && !i.y
    })
  ) {
    const fresh = cabin({ id: room.owner, name: room.items[0].author }, room.name)
    original.forEach((_, j) => {
      const { x, z, r } = fresh.items[j]
      Object.assign(room.items[j], { x, z, r })
    })
    for (const i of fresh.items.slice(9)) {
      if (i.parent === fresh.items[1].id) i.parent = room.items[1].id
      if (!i.parent && !free(room.items, i.x, i.z, radius(i))) continue
      if (i.parent && !room.items.some((p) => p.id === i.parent)) continue
      room.items.push(i)
    }
  }
  let n = 0
  for (const i of room.items) {
    if (i.kind === 'light') hang(i, n++)
    else if (!i.parent && Math.hypot(i.x + 2.5, i.z + 4.3) < 2.3) i.z = -1.6
  }
  room.layout = 2
}
export function radius(i) {
  return (
    ({
      table: 0.93,
      stool: 0.48,
      chair: 1.65,
      desk: 1.85,
      plant: 0.54,
      lamp: 0.5,
      gifts: 0.7,
      cup: 0.2,
      cookie: 0.35,
    }[i.kind] || 0.46) * i.s
  )
}
export function free(items, x, z, pad = 0.42, skip) {
  if (
    Math.abs(x) > 10.72 - pad ||
    z < -6.7 + pad ||
    z > 10.7 - pad ||
    Math.hypot(x + 2.5, z + 4.3) < 1.78 + pad
  )
    return false
  if (
    (x < -8.7 + pad && Math.abs(z - 0.2) < 2.2 + pad) ||
    (z < -5.1 + pad && Math.abs(x - 5) < 1.85 + pad) ||
    (Math.abs(x) > 10 - pad && Math.abs(z + 4.5) < 1.6 + pad)
  )
    return false
  for (const i of items) {
    if (i === skip || i.parent || i.stored || i.kind === 'light' || i.kind === 'photo' || i.y > 1.95)
      continue
    const a = x - i.x,
      b = z - i.z
    if (['chair', 'desk'].includes(i.kind)) {
      const c = Math.cos(i.r),
        s = Math.sin(i.r)
      if (
        Math.abs(a * c - b * s) < (i.kind === 'desk' ? 1.81 : 1.62) * i.s + pad &&
        Math.abs(a * s + b * c) < 0.8 * i.s + pad
      )
        return false
    } else if (Math.hypot(a, b) < radius(i) + pad) return false
  }
  return true
}
// Four-way breadth first search, ending at the nearest reachable cell.
export function path(items, p, x, z) {
  const q = [{ x: p.x, z: p.z }],
    seen = new Set()
  let best = q[0],
    d = Infinity
  for (let k = 0; k < q.length; k++) {
    const a = q[k],
      dist = Math.hypot(a.x - x, a.z - z)
    if (dist < d) {
      best = a
      d = dist
      if (d < 0.26) break
    }
    for (const [u, v] of [
      [0.32, 0],
      [-0.32, 0],
      [0, 0.32],
      [0, -0.32],
    ]) {
      const X = a.x + u,
        Z = a.z + v,
        key = Math.round(X * 100) * 10000 + Math.round(Z * 100)
      if (seen.has(key)) continue
      seen.add(key)
      if (free(items, X, Z)) q.push({ x: X, z: Z, prev: a })
    }
  }
  const out = []
  while (best.prev) {
    out.unshift(best)
    best = best.prev
  }
  return out
}
