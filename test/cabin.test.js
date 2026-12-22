import test from 'node:test'
import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { cabin, initial, uid } from '../src/state.js'

test('每个本地档案默认一间，新增的小屋独立且归同一位屋主', () => {
  const data = initial()
  assert.equal(data.rooms.length, 1)
  const next = cabin(data.profile, '新屋')
  assert.notEqual(next.id, data.rooms[0].id)
  assert.equal(next.owner, data.rooms[0].owner)
  assert.notEqual(next.items[0].id, data.rooms[0].items[0].id)
})

test('双人共创期间的物品权限、离开保留、房主关门、旧邀请失效', async (t) => {
  const port = '45872'
  const proc = spawn(process.execPath, ['server.mjs'], {
    env: { ...process.env, PORT: port },
    windowsHide: true,
  })
  t.after(() => proc.kill())
  await Promise.race([
    once(proc.stdout, 'data'),
    once(proc, 'exit').then(() => {
      throw Error('服务启动失败')
    }),
  ])
  const w = initial(),
    room = w.rooms[0]
  const host = { person: w.profile }
  const visitor = { person: { name: '小熊', animal: 2 } }
  async function request(user, cmd, fields = {}) {
    const response = await fetch('http://127.0.0.1:' + port + '/sync', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...user, cmd, ...fields }),
    })
    const answer = await response.json()
    if (answer.token) Object.assign(user, { token: answer.token, code: answer.code })
    return answer
  }
  const opened = await request(host, 'open', { room })
  visitor.code = opened.code
  const friend = await request(visitor, 'join')
  assert.match(opened.code, /^[A-HJ-NP-Z2-9]{6}$/)
  assert.ok((await request(visitor, 'rekey')).error)
  const renewed = await request(host, 'rekey')
  assert.notEqual(renewed.code, opened.code)
  assert.ok((await request({ code: opened.code, person: visitor.person }, 'join')).error)
  assert.equal((await request(visitor, 'poll')).code, renewed.code)
  await request(visitor, 'chat', { body: '一起拍照吧' })
  const chat = await request(host, 'poll')
  assert.equal(chat.messages[0].body, '一起拍照吧')
  assert.equal((await request(host, 'poll', { since: chat.messages[0].num })).messages.length, 0)
  assert.ok((await request(visitor, 'chat', { voice: 'data:text/html,fake' })).error)
  await request(visitor, 'trace', { body: '星光' })
  assert.equal((await request(host, 'poll')).traces[0].body, '星光')
  assert.equal(friend.people.length, 2)
  assert.equal(friend.owner, w.profile.id)
  const item = { id: uid(), kind: 'cake', by: w.profile.id, x: 1, z: 1, s: 1 }
  const added = await request(visitor, 'add', { item })
  assert.equal(added.items.at(-1).by, friend.id)
  assert.ok((await request(visitor, 'edit', { item: room.items[0] })).error)
  assert.ok((await request(visitor, 'tree', { tree: room.tree })).error)
  assert.ok((await request(visitor, 'close')).error)
  assert.ok((await request(host, 'remove', { item })).error)
  assert.ok(
    (
      await request(visitor, 'add', {
        item: { ...item, id: uid(), kind: 'photo', src: 'file:///private' },
      })
    ).error,
  )
  const lamp = room.items.find((i) => i.kind === 'lamp')
  const toggle = await request(visitor, 'toggle', { item: lamp.id })
  assert.equal(toggle.items.find((i) => i.id === lamp.id).off, true)
  assert.ok((await request(visitor, 'theme', { wall: 5 })).error)
  assert.equal((await request(host, 'theme', { wall: 3 })).wall, 3)
  await request(host, 'event', { type: 'invite', item: item.id })
  assert.equal((await request(visitor, 'poll')).event.type, 'invite')
  await request(visitor, 'event', { type: 'blow', item: item.id })
  assert.equal((await request(host, 'poll')).event.type, 'blow')
  await request(visitor, 'leave')
  const after = await request(host, 'poll')
  assert.equal(after.people.length, 1)
  assert.equal(after.items.at(-1).id, item.id)
  const next = await request(visitor, 'join')
  await request(host, 'kick', { to: next.id })
  assert.ok((await request(visitor, 'poll')).error)
  const closed = await request(host, 'close')
  assert.equal(closed.items.at(-1).author, visitor.person.name)
  assert.ok((await request(visitor, 'join')).error)
})

import {
  attach,
  arrange,
  openSeats,
  foodInReach,
  escapeSpot,
  free,
  path,
  upgrade,
} from '../src/layout.js'
test('茶几承载摆件，旋转缩放后跟随，收起茶几后安全落地', () => {
  const p = { id: 'a', kind: 'table', x: 1, z: 0, s: 1, r: 0 },
    i = { kind: 'cup' }
  attach(i, p, 1.4, 0)
  Object.assign(p, { x: 3, r: Math.PI / 2, s: 2 })
  arrange([p, i])
  assert.equal(i.x, 3)
  assert.ok(Math.abs(i.z + 0.8) < 0.001)
  assert.equal(i.y, 1.412)
  p.stored = true
  arrange([p, i])
  assert.equal(i.y, 0)
  assert.equal(i.parent, undefined)
})
test('绕行路径避开家具，墙体与树不可穿过', () => {
  const items = initial().rooms[0].items
  assert.equal(free(items, -7, 3.8), false)
  const route = path(items, { x: 0, z: 0 }, -7, 5.1)
  assert.ok(route.length > 0 && route.every((p) => free(items, p.x, p.z)))
  const end = route.at(-1)
  assert.ok(Math.hypot(end.x + 7, end.z - 5.1) < 0.3)
  for (const [x, z] of [
    [-2.5, -4.3],
    [0, 11],
    [-9, 0.2],
    [5, -6],
    [-4.25, 1.45],
  ])
    assert.equal(free(items, x, z), false)
})
test('祝福灯迁移后保留位置和署名', () => {
  const i = { kind: 'light', author: '小雪', note: '快乐' }
  const room = { items: [i] }
  upgrade(room)
  i.x = 5
  upgrade(room)
  assert.equal(i.x, 5)
  assert.equal(i.author, '小雪')
  assert.ok(i.y > 0)
})

import { colors, designs } from '../src/accessories.js'
test('配饰索引、调色和分类', () => {
  assert.equal(colors.length, 16)
  assert.equal(designs.length, 62)
  for (const [, kind, color] of designs) {
    assert.ok(colors[color])
    assert.ok(kind >= 0 && kind <= 3)
  }
})

test('旋转沙发两人分坐，摆件只占一侧，圆凳仍是单座', () => {
  const sofa = { id: 's', kind: 'chair', x: 2, z: 1, r: Math.PI / 2, s: 1 }
  const seats = openSeats(sofa, [], [])
  assert.equal(seats.length, 2)
  const people = seats.map((p) => ({ ...p, seat: 0.8 }))
  assert.deepEqual(openSeats(sofa, [], people.slice(0, 1)), [seats[1]])
  assert.deepEqual(openSeats(sofa, [], people), [])
  assert.deepEqual(openSeats(sofa, [{ kind: 'cup', s: 1, parent: 's', dx: 0.61 }], []), [seats[0]])
  assert.equal(openSeats({ ...sofa, kind: 'stool' }, [], []).length, 1)
})

test('卡入沙发和灯之间可退到可行走的空地，正常位置不挪动', () => {
  const items = [
    { kind: 'chair', x: 0, z: 2, r: 0, s: 1 },
    { kind: 'lamp', x: 2.5, z: 2, s: 1 },
  ]
  for (const p of [
    { x: 1.9, z: 2 },
    { x: 0, z: 2 },
  ]) {
    assert.ok(!free(items, p.x, p.z))
    const spot = escapeSpot(items, p)
    assert.ok(spot && free(items, spot.x, spot.z))
    assert.equal(escapeSpot(items, spot), null)
    assert.ok(path(items, spot, 4, 4).length)
  }
  assert.equal(escapeSpot(items, { x: 4, z: 4 }), null)
})

test('沙发两侧都能享用旋转长桌远端的食物，远处桌子仍需走近', () => {
  const sofa = { kind: 'chair', id: 'sofa', x: 0, z: 0, r: Math.PI / 2, s: 1 }
  const table = { kind: 'desk', id: 'desk', x: 3.6, z: 0, r: Math.PI / 2, s: 1 }
  for (const seat of openSeats(sofa, [], [])) {
    for (const kind of ['cookie', 'cup', 'cake']) {
      const food = { kind }
      attach(food, table, 4.07, seat.z > 0 ? -1.43 : 1.43)
      assert.ok(!foodInReach(seat, food, [table]))
      assert.ok(foodInReach({ ...seat, seat: 0.8 }, food, [table]))
      assert.ok(!foodInReach({ ...seat, seat: 0.8 }, { ...food, x: 9 }, [{ ...table, x: 9 }]))
      assert.ok(foodInReach(seat, { kind, x: 4, z: seat.z }, []))
    }
  }
})
