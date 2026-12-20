import { isIPv4 } from 'node:net'
import { createInterface } from 'node:readline/promises'
import http from 'node:http'
import { execFile } from 'node:child_process'
import { networkInterfaces } from 'node:os'
import { readFileSync } from 'node:fs'
import { randomBytes } from 'node:crypto'
import { catalog, clamp } from './src/state.js'
const html = readFileSync(new URL('./index.html', import.meta.url), 'utf8').replace(
  '<html lang="zh-CN">',
  '<html lang="zh-CN" data-cabin-server="true">',
)
let remote = ''
if (process.argv.includes('--visit')) {
  const input = createInterface({ input: process.stdin, output: process.stdout })
  const link = process.argv[process.argv.indexOf('--visit') + 1]
  const ip = (
    link && !link.startsWith('--')
      ? link
      : await input.question('请输入屋主的局域网 IPv4 地址或完整邀请链接 > ')
  ).trim()
  input.close()
  const addr = new URL(ip.includes('://') ? ip : 'http://' + ip)
  if (
    !isIPv4(addr.hostname) ||
    !/^(10\.|172\.(1[6-9]|2[0-9]|3[01])\.|192\.168\.|127\.0\.0\.1$)/.test(addr.hostname) ||
    (addr.port && addr.port !== '4173')
  )
    throw Error('请使用屋主电脑的局域网 IPv4 地址与默认端口 4173')
  remote = 'http://' + addr.hostname + ':4173'
}
const port = Number(process.env.PORT) || (remote ? 4174 : 4173),
  lan = !remote && process.argv.includes('--lan')
const addresses = Object.values(networkInterfaces())
  .flat()
  .filter((v) => v.family === 'IPv4' && !v.internal)
  .map((v) => v.address)
const rooms = new Map(),
  key = () => randomBytes(18).toString('hex')
const ok = (value, msg = '无效操作') => {
  if (!value) throw Error(msg)
}
const text = (s, n = 16) =>
  String(s ?? '')
    .trim()
    .slice(0, n)
const num = (v, l, h) => clamp(Number(v) || 0, l, h)
function avatar(p, id) {
  return {
    id,
    name: text(p.name) || '来客',
    animal: Math.round(num(p.animal, 0, 5)),
    x: num(p.x, -11, 11),
    z: num(p.z, -7, 11),
    seat: num(p.seat, 0, 2),
    angle: num(p.angle, -100, 100),
    face: num(p.face, -4, 4),
    action: text(p.action),
    snack: text(p.snack),
    snackUntil: num(p.snackUntil, 0, Date.now() + 3000),
    emoji: text(p.emoji),
    until: num(p.until, 0, Date.now() + 10000),
  }
}
function image(s) {
  ok(
    typeof s === 'string' &&
      s.length < 400000 &&
      /^data:image\/(jpeg|png|webp);base64,[a-zA-Z0-9+/]+=*$/.test(s),
    '图片过大或格式不支持',
  )
  return s
}
function tree(t) {
  ok([0, 1, 2].includes(t.mode) && [0, 1, 2].includes(t.theme) && [0, 1, 2, 3, 4, 5].includes(t.fx))
  return {
    mode: t.mode,
    theme: t.theme,
    fx: t.fx,
    sticker: Math.round(num(t.sticker, 0, 5)),
    photos: t.photos.slice(0, 18).map(image),
    marks: t.marks
      .slice(0, 60)
      .map((m) => ({ u: num(m.u, -1, 1), v: num(m.v, 0, 1), k: Math.round(num(m.k, 0, 3)) })),
  }
}
function item(i, author) {
  ok(Object.hasOwn(catalog, i.kind) && /^[a-f0-9]{24}$/.test(i.id))
  let o = {
    kind: i.kind,
    id: i.id,
    author: author?.name || text(i.author),
    by: author?.id || text(i.by, 48),
    x: num(i.x, -11, 11),
    z: num(i.z, -7, 11),
    y: num(i.y, 0, 6),
    off: !!i.off,
    signature: text(i.signature),
    parent: text(i.parent, 24),
    dx: num(i.dx, -2, 2),
    dz: num(i.dz, -2, 2),
    s: num(i.s, 0.35, 2),
    r: num(i.r, -100, 100),
  }
  if (o.kind === 'photo') o.src = image(i.src)
  if (o.kind === 'light') {
    ok(/^#[a-f0-9]{6}$/i.test(i.color))
    o.color = i.color
    o.note = text(i.note, 100)
  }
  return o
}
function sweep() {
  const now = Date.now()
  for (const [id, r] of rooms) {
    if (now - r.last > 90000) {
      rooms.delete(id)
      continue
    }
    for (const [k, p] of r.members) if (k !== r.host && now - p.time > 30000) r.members.delete(k)
  }
}
setInterval(sweep, 15000).unref()
function sync(d, hostAddress) {
  const cmd = d.cmd,
    now = Date.now()
  let code = d.code,
    token = d.token,
    room = rooms.get(code)
  if (cmd !== 'join' && token && !room) {
    for (const [pin, candidate] of rooms)
      if (candidate.members.has(token)) {
        code = pin
        room = candidate
        break
      }
  }
  function issue() {
    let code
    const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
    do {
      code = Array.from(randomBytes(6), (v) => alphabet[v % 32]).join('')
    } while (rooms.has(code))
    return code
  }
  if (cmd === 'open') {
    ok(rooms.size < 24, '联机房间已满')
    code = issue()
    token = key()
    const data = d.room
    ok(/^[a-f0-9]{24}$/.test(data.owner) && data.items.length <= 160)
    room = {
      wall: num(data.wall, 0, 6),
      floor: num(data.floor, 0, 6),
      host: token,
      owner: data.owner,
      name: text(data.name),
      tree: tree(data.tree),
      items: data.items.map((i) => item(i)),
      members: new Map(),
      messages: [],
      seq: 0,
      signals: [],
      traces: [],
      last: now,
      version: 1,
      when: 0,
    }
    rooms.set(code, room)
  }
  ok(room, '邀请已失效，请让屋主重新邀请')
  const owner = room.host === token
  if (cmd === 'join') {
    ok(room.members.size < 4, '这间小屋已坐满 4 位朋友')
    token = key()
  } else if (!owner) ok(room.members.has(token), '连接已结束')
  if (owner) room.last = now
  const id = owner ? room.owner : room.members.get(token)?.person.id || key()
  if (cmd === 'leave' && !owner) {
    room.members.delete(token)
    return {}
  }
  if (cmd === 'rekey' || cmd === 'kick') {
    ok(owner)
    if (cmd === 'kick') {
      const entry = [...room.members].find(([k, m]) => k !== room.host && m.person.id === d.to)
      ok(entry)
      room.members.delete(entry[0])
    }
    const next = issue()
    rooms.delete(code)
    rooms.set(next, room)
    code = next
  }
  const actor = avatar(d.person, id)

  actor.call = !!d.call
  room.members.set(token, { person: actor, time: now })
  if (cmd === 'chat') {
    const body = text(d.body, 180),
      voice = d.voice
    if (voice)
      ok(
        typeof voice === 'string' &&
          voice.length < 480000 &&
          /^data:audio\/(webm|mp4|ogg);base64,[A-Za-z0-9+/]+=*$/.test(voice),
        '语音过长或格式不支持',
      )
    ok(body || voice, '消息不能为空')
    room.messages.push({ num: ++room.seq, by: id, name: actor.name, body, voice, at: now })
    if (room.messages.length > 40) room.messages.shift()
    while (room.messages.filter((m) => m.voice).length > 6)
      room.messages.splice(
        room.messages.findIndex((m) => m.voice),
        1,
      )
  }
  if (cmd === 'signal') {
    ok(
      actor.call &&
        ['offer', 'answer'].includes(d.sdp?.type) &&
        typeof d.sdp.sdp === 'string' &&
        d.sdp.sdp.length < 30000,
    )
    ok([...room.members.values()].some((m) => m.person.id === d.to && m.person.call))
    room.signals.push({ by: id, to: d.to, sdp: { type: d.sdp.type, sdp: d.sdp.sdp }, at: now })
  }
  room.signals = room.signals.filter((s) => s.at > now - 15000)
  const signals = room.signals.filter((s) => s.to === id)
  room.signals = room.signals.filter((s) => s.to !== id)
  if (cmd === 'trace') {
    ok(!owner && text(d.body, 100))
    room.traces = room.traces.filter((t) => t.by !== id)
    room.traces.push({
      by: id,
      name: actor.name,
      animal: actor.animal,
      at: now,
      body: text(d.body, 100),
    })
    room.traces = room.traces.slice(-24)
  }
  if (cmd === 'add') {
    const obj = item(d.item, actor)
    ok(!room.items.some((i) => i.id === obj.id) && room.items.length < 160, '物品已存在或小屋已满')
    if (obj.kind === 'photo') ok(room.items.filter((i) => i.kind === 'photo').length < 8, '照片墙已满')
    room.items.push(obj)
    room.version++
  }
  if (cmd === 'edit' || cmd === 'remove') {
    const i = room.items.findIndex((o) => o.id === d.item.id)
    ok(i >= 0 && room.items[i].by === id, '联机时只能调整自己的物品')
    if (cmd === 'edit') {
      ok(room.items[i].kind === d.item.kind)
      room.items[i] = item(d.item, actor)
    } else room.items.splice(i, 1)
    room.version++
  }
  if (cmd === 'tree') {
    ok(owner, '仅屋主可换树')
    room.tree = tree(d.tree)
    room.version++
  }
  if (cmd === 'toggle') {
    const lamp = room.items.find((i) => i.id === d.item && ['lamp', 'candle'].includes(i.kind))
    ok(lamp)
    lamp.off = !lamp.off
    room.version++
  }
  if (cmd === 'theme') {
    ok(owner)
    room.wall = Math.round(num(d.wall, 0, 6))
    room.floor = Math.round(num(d.floor, 0, 6))
    room.version++
  }
  if (cmd === 'event' && ['ask', 'accept'].includes(d.type)) {
    ok(
      ['击掌', '拥抱', '牵手'].includes(d.gesture) &&
        Array.from(room.members.values()).some((m) => m.person.id === d.to),
    )
    if (d.type === 'accept')
      ok(
        room.event?.by === d.to &&
          room.event.to === id &&
          room.event.type === 'ask' &&
          room.event.gesture === d.gesture &&
          now - room.event.at < 12000,
        '邀请已过期',
      )
    room.event = { id: key(), by: id, to: d.to, gesture: d.gesture, type: d.type, at: now }
  } else if (cmd === 'event') {
    ok(
      ['invite', 'blow'].includes(d.type) &&
        room.items.some((i) => i.kind === 'cake' && i.id === d.item),
    )
    room.event = { id: key(), by: id, item: d.item, type: d.type, at: now }
  }
  if (cmd === 'party') {
    ok(owner)
    room.when = d.when ? num(d.when, now, now + 10000) : now + 10000
  }
  if (cmd === 'close') {
    ok(owner)
    rooms.delete(code)
  }
  const state =
    d.version === room.version && cmd !== 'close' ? {} : { items: room.items, tree: room.tree }
  const linkHost = lan && addresses.length ? addresses[0] + ':' + port : hostAddress
  return {
    messages: room.messages.filter((m) => m.num > (Number(d.since) || 0)),
    signals,
    traces: owner ? room.traces : [],
    event: now - room.event?.at < 7000 ? room.event : null,
    wall: room.wall,
    floor: room.floor,
    code,
    token,
    id,
    owner: room.owner,
    name: room.name,
    version: room.version,
    ...state,
    people: Array.from(room.members.values(), (m) => m.person),
    when: room.when,
    linkHost,
    lan,
  }
}
http
  .createServer(async (req, res) => {
    res.setHeader('Cache-Control', 'no-store')
    res.setHeader('X-Content-Type-Options', 'nosniff')
    res.setHeader('Referrer-Policy', 'no-referrer')
    const host = req.headers.host
    if (!['localhost', '127.0.0.1', ...(lan ? addresses : [])].some((a) => host === a + ':' + port)) {
      res.writeHead(403).end()
      return
    }
    if (req.method === 'GET' && ['/', '/index.html'].includes(req.url)) {
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' }).end(html)
      return
    }
    if (req.url !== '/sync' || req.method !== 'POST') {
      res.writeHead(404).end()
      return
    }
    res.setHeader('Content-Type', 'application/json')
    try {
      ok(
        req.headers['content-type'] === 'application/json' &&
          (!req.headers.origin || req.headers.origin === 'http://' + host),
      )
      const chunks = []
      let size = 0
      for await (const chunk of req) {
        size += chunk.length
        ok(size <= 12000000, '素材较多，请先收纳部分照片')
        chunks.push(chunk)
      }
      const body = Buffer.concat(chunks).toString('utf8')
      if (remote) {
        const reply = await fetch(remote + '/sync', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body,
          redirect: 'error',
          signal: AbortSignal.timeout(7000),
        })
        res.statusCode = reply.status
        res.end(JSON.stringify(await reply.json()))
        return
      }
      res.end(JSON.stringify(sync(JSON.parse(body), host)))
    } catch (e) {
      res.statusCode = 400
      res.end(JSON.stringify({ error: e.message.slice(0, 90) }))
    }
  })
  .listen(port, lan ? '0.0.0.0' : '127.0.0.1', () => {
    const url = 'http://127.0.0.1:' + port
    console.log('Snowy Cabin  ' + url)
    if (lan) console.log('LAN', addresses)
    if (process.argv.includes('--open') && process.platform === 'win32')
      execFile('rundll32.exe', ['url.dll,FileProtocolHandler', url])
  })
