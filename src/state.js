export const animals = ['雪团兔', '橘子猫', '可可熊', '奶油狗', '小企鹅', '红狐狸']
export const catalog = {
  gifts: '缎带礼盒',
  cake: '草莓蛋糕',
  candle: '冬青蜡烛',
  stool: '雪花矮凳',
  lamp: '落地暖灯',
  chair: '松绿沙发',
  table: '圆茶几',
  desk: '胡桃木餐桌',
  cup: '热可可',
  cookie: '姜饼曲奇',
  snowman: '小雪人',
  plush: '玩偶熊',
  books: '冬日读物',
  plant: '小松盆栽',
  photo: '拍立得',
  light: '祝福灯',
}
export const uid = () =>
  Array.from(crypto.getRandomValues(new Uint8Array(12)), (n) => n.toString(16).padStart(2, '0')).join('')
export const clamp = (n, a, b) => Math.max(a, Math.min(b, n))
export function cabin(profile, name) {
  const items = [
    ['chair', -6.6, 2.2, 1.1],
    ['table', -4.25, 1.45, 0],
    ['lamp', -7.16, -1.46, 0],
    ['stool', -4, 3.4, 0],
    ['gifts', -3.76, -2.62, 0],
    ['gifts', -1, -2.86, 0.6],
    ['plush', -5, -3, -0.4],
    ['books', -6.5, 4, 0],
    ['plant', 7.7, -5.54, 0],
    ['cake', -4.25, 1.45, 0],
    ['desk', 5.7, 0.38, -0.24],
    ['cookie', 5, 0.38, 0],
    ['cup', 6.42, 0.38, 0],
    ['stool', 5, 1.94, 0],
    ['stool', 6.5, 2.36, 0],
    ['chair', -2, 7, Math.PI],
    ['plant', 9, 8, 0],
    ['lamp', -4.4, 7, 0],
    ['stool', -7, -4, 0],
    ['chair', -7, -5.74, 0],
    ['desk', 8, 6, 1.57],
    ['books', 8, 6, 0],
  ].map(([kind, x, z, r]) => ({ id: uid(), by: profile.id, author: profile.name, kind, x, z, r, s: 1 }))
  for (const [i, j, dx] of [
    [9, 1, 0],
    [11, 10, -0.72],
    [12, 10, 0.72],
    [21, 20, 0],
  ])
    Object.assign(items[i], { parent: items[j].id, dx, dz: 0, y: j === 1 ? 0.706 : 1.06 })
  return {
    id: uid(),
    layout: 2,
    name,
    owner: profile.id,
    tree: { mode: 0, photos: [], sticker: 0, fx: 0, marks: [], theme: 0 },
    items,
  }
}
export function initial() {
  const profile = { id: uid(), name: '小雪', animal: 0 }
  return { profile, rooms: [cabin(profile, '雪夜小屋')], current: 0 }
}
export function loadDB() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open('snowy-cabin', 1)
    req.onupgradeneeded = () => req.result.createObjectStore('local')
    req.onerror = () => reject(req.error)
    req.onsuccess = () => resolve(req.result)
  })
}
export function read(db) {
  return new Promise((resolve, reject) => {
    const req = db.transaction('local').objectStore('local').get('world')
    req.onsuccess = () => resolve(req.result || initial())
    req.onerror = () => reject(req.error)
  })
}
export function write(db, value, fail) {
  try {
    const tx = db.transaction('local', 'readwrite')
    tx.onabort = fail
    tx.objectStore('local').put(value, 'world')
  } catch {
    fail()
  }
}
