import { crop } from './crop.js'
import { calling, relay, stopVoice, startCall, voiceNote, endNote, volume, mute } from './voice.js'
import {
  themes,
  surfaces,
  smallProps,
  attach,
  detach,
  arrange,
  hang,
  upgrade,
  openSeats,
  foodInReach,
  escapeSpot,
  free,
  path,
  radius,
} from './layout.js'
import {
  House,
  ChevronDown,
  Music2,
  Settings,
  UserRoundPlus,
  Snowflake,
  Plus,
  Minus,
  Scan,
  TreePine,
  Camera,
  PawPrint,
  Armchair,
  Image,
  Warehouse,
  Gift,
  X,
  Check,
  Tv,
  Flame,
  Lamp,
  ArrowLeft,
  RotateCw,
  RotateCcw,
  Download,
  Clapperboard,
  Users,
  Mail,
  Images,
  PenTool,
  Star,
  Move,
  PackageOpen,
  Heart,
  VolumeX,
  Maximize,
  Lightbulb,
  Copy,
  Video,
} from 'lucide'
import { sceneUI } from './scene.js'
import { animals, catalog, uid, clamp, cabin, initial, loadDB, read, write } from './state.js'
import { choose, readImage, small, compress, download, record } from './media.js'
import { editorHTML, mountEditor } from './portrait.js'
import { stickers } from './pine.js'
const icons = {
  House,
  ChevronDown,
  Music2,
  Settings,
  UserRoundPlus,
  Snowflake,
  Plus,
  Minus,
  Scan,
  TreePine,
  Camera,
  PawPrint,
  Armchair,
  Image,
  Warehouse,
  Gift,
  X,
  Check,
  Tv,
  Flame,
  Lamp,
  ArrowLeft,
  RotateCw,
  RotateCcw,
  Download,
  Clapperboard,
  Users,
  Mail,
  Images,
  PenTool,
  Star,
  Move,
  PackageOpen,
  Heart,
  VolumeX,
  Maximize,
  Lightbulb,
  Copy,
  Video,
}
const $ = (s) => document.querySelector(s),
  modal = $('#modal'),
  panel = $('#panel'),
  toast = $('#toast'),
  world = $('#world')
const esc = (v) =>
  String(v)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
const icon = (n) =>
  n
    ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      icons[n]
        .map(
          ([tag, attrs]) =>
            '<' +
            tag +
            ' ' +
            Object.entries(attrs)
              .map(([k, v]) => k + '="' + v + '"')
              .join(' ') +
            '/>',
        )
        .join('') +
      '</svg>'
    : ''
const btn = (action, label, style = 'soft', ic = '') =>
  '<button ' +
  (!label ? 'aria-label="关闭" ' : '') +
  'data-do="' +
  action +
  '" class="' +
  style +
  '">' +
  icon(ic) +
  label +
  '</button>'
const row = (...children) => '<div class="row">' + children.join('') + '</div>'
const grid = (a, fn) => '<div class="grid">' + a.map(fn).join('') + '</div>'
const list = (action, label, sub, ic) =>
  btn(action, '<span>' + label + '<small>' + sub + '</small></span>', 'list', ic)
const head = (title, close = 'close') =>
  '<div class="head"><h2>' + title + '</h2>' + btn(close, '', 'round', 'X') + '</div>'
const full = (a, label, ic) => btn(a, label, 'primary full', ic)
const tile = (a, emoji, title, chosen = false) =>
  btn(a, '<span>' + emoji + '</span>' + title, 'tile' + (chosen ? ' chosen' : ''))
const animalsUI = ['🐰', '🐱', '🐻', '🐶', '🐧', '🦊']

const thumb = (k) => '<img width="70" height="70" alt="" src="' + ui.thumbnail(k) + '">'
const glyph = (k) => thumb(k)
const dock = [
  ['decor', '布置', 'Armchair'],
  ['self', '形象', 'PawPrint'],
  ['tree', '圣诞树', 'TreePine'],
  ['work', '制造局', 'Gift'],
  ['light', '留盏灯', 'Lamp'],
  ['moves', '动作', 'Heart'],
  ['export', '拍摄', 'Camera'],
]
let db,
  data,
  ui,
  room,
  person,
  people,
  link = null,
  draft = null,
  selection = '',
  videoURL = '',
  toastTimer,
  recording,
  pending = false,
  partyTime = 0,
  lastParty = 0,
  music,
  muted = true,
  view = '',
  profileChoice,
  joining = '',
  assetUrl = ''
const guest = () => !!link && person.id !== room.owner
const save = () => db && write(db, data, () => notice('保存失败，请检查设备存储空间'))
function notice(text, ms = 2700) {
  clearTimeout(toastTimer)
  ;(modal.open ? modal : document.body).append(toast)
  toast.hidden = false
  toast.textContent = text
  toastTimer = setTimeout(() => (toast.hidden = true), ms)
}
function draw() {
  arrange(room.items)
  if (placement) {
    const items = room.items.map((i) => (i.id === selection ? placement.item : { ...i }))
    if (placement.mode === 'add') items.push(placement.item)
    arrange(items)
    ui.update({ ...room, items }, people, person.id)
    return
  }
  ui.update(draft ? { ...room, tree: draft } : room, people, person.id)
}
function spots() {
  let s = [
    ['tree', '圣诞树', 'TreePine'],
    ['tv', '电视', 'Tv'],
    ['photo', '照片墙', 'Images'],
  ]
    .map(
      ([key, title, ic]) =>
        '<button data-spot="' +
        key +
        '" data-do="' +
        key +
        '" class="tag">' +
        icon(ic) +
        title +
        '</button>',
    )
    .join('')
  if (link)
    for (let p of people)
      s +=
        '<button class="dot" data-do="invite" data-spot="' +
        p.id +
        '">' +
        esc(p.name) +
        (p.id === room.owner ? ' · 屋主' : '') +
        '</button>'
  for (const p of people) s += '<span class="dot mood" data-spot="' + p.id + '"></span>'
  for (const i of active()) {
    if (i.kind === 'light')
      s +=
        '<button class="dot hot note" data-spot="' +
        i.id +
        '" data-do="use:' +
        i.id +
        '">' +
        esc(i.note.slice(0, 14)) +
        ' · ' +
        esc(i.signature || i.author) +
        '</button>'
    else if (!['photo', 'table', 'desk'].includes(i.kind))
      s +=
        '<button title="' +
        catalog[i.kind] +
        '" aria-label="' +
        catalog[i.kind] +
        '" class="hot pin" data-do="use:' +
        i.id +
        '" data-spot="' +
        i.id +
        '"></button>'
  }
  $('#spots').innerHTML =
    s +
    (!guest() && room.traces?.length
      ? '<button data-spot="windowStar" data-do="traces" class="dot">⭐ ' +
        room.traces.length +
        '</button>'
      : '') +
    (!guest() && room.letters?.length
      ? '<button data-spot="giftMail" data-do="letters" class="dot">🎁 时光信</button>'
      : '')
}
function refresh() {
  $('#title').textContent = room.name
  $('#status').textContent = link
    ? (guest() ? '做客中' : '屋主') + ' · ' + people.length + ' 人在线'
    : 'SNOWY CABIN'
  $('#invite').innerHTML = icon(link ? 'Users' : 'UserRoundPlus') + (link ? '联机中' : '邀请好友')
  spots()
  draw()
}
function local(persist = false) {
  resetChat()
  undoStack = []
  redoStack = []
  keys.clear()
  ui.home()
  link = null
  room = data.rooms[data.current]
  const migrated = room.layout !== 2
  upgrade(room)
  route = []
  arrive = null
  person = { ...data.profile, x: 0, z: 0.82 }
  people = [person]
  partyTime = 0
  refresh()
  if (persist || (migrated && !joining && !location.hash.startsWith('#visit='))) save()
}
function dismiss() {
  if (previewUrl) {
    URL.revokeObjectURL(previewUrl)
    previewUrl = output = null
  }
  if ($('#letterText') && voiceBusy) {
    stopVoice()
    voiceBusy = false
  }

  if (modal.open) modal.close()
  if (videoURL) {
    URL.revokeObjectURL(videoURL)
    videoURL = ''
  }
  if (assetUrl) {
    URL.revokeObjectURL(assetUrl)
    assetUrl = ''
  }
  if (modal.contains(toast)) {
    document.body.append(toast)
    toast.hidden = true
  }
  if (modal.classList.contains('film')) ui.home()
  modal.innerHTML = ''
}
function hide(keepCamera = false) {
  if (view === 'chat' && voiceBusy) {
    stopVoice()
    voiceBusy = false
  }

  if (view === 'ritual') {
    arrive = null
    route = []
  }
  if (
    !keepCamera &&
    ((view === 'ritual' && cakeCloseup) ||
      view === 'look' ||
      (view === 'decor' && findItem(selection)?.kind === 'light'))
  )
    ui.home()
  stopMic()
  if (layoutOpen) {
    layoutOpen = false
    keys.clear()
    ui.home()
    document.body.classList.remove('arranging')
    resetPlacement()
  }
  panel.hidden = true
  panel.innerHTML = ''
  view = ''
  selection = ''
  ui.select(null)
  $('#spots').hidden = false
  document.querySelectorAll('nav button').forEach((b) => b.classList.remove('active'))
  if (draft) {
    draft = null
    ui.home()
    draw()
  }
}
function close() {
  dismiss()
  hide()
}
function pop(title, html, cls = '') {
  dismiss()
  modal.className = cls
  modal.innerHTML = head(title) + html
  modal.showModal()
  modal.scrollTop = 0
}
function side(key, title, html) {
  if (view === 'chat' && key !== 'chat' && voiceBusy) {
    stopVoice()
    voiceBusy = false
  }
  dismiss()
  view = key
  panel.hidden = false
  panel.innerHTML = head(title, layoutOpen ? 'fold' : 'close') + html
  panel.scrollTop = 0
  if (layoutOpen) panel.querySelector('.head button').setAttribute('aria-label', '收起仓库')
  $('#spots').hidden = true
  document
    .querySelectorAll('nav button')
    .forEach((b) => b.classList.toggle('active', b.dataset.do === key))
}
function checkOwner() {
  if (guest()) throw Error('请让屋主操作')
}
function requireOffline() {
  if (link) throw Error('请先结束联机')
}
const active = () => room.items.filter((i) => !i.stored)
const findItem = (id) => room.items.find((i) => i.id === id)

let layoutOpen = false,
  placement = null,
  category = 0,
  committing = false
const categories = ['全部', '家具', '摆件', '餐点', '已摆放', '已收起']
const groups = [
  [],
  ['chair', 'stool', 'table', 'desk', 'lamp'],
  ['gifts', 'plush', 'plant', 'books', 'snowman', 'candle'],
  ['cookie', 'cup', 'cake'],
]
function enterLayout() {
  if (layoutOpen) return
  dismiss()
  hide()
  stand()
  ui.home()
  keys.clear()
  route = []
  arrive = null
  document.body.classList.add('arranging')
  layoutOpen = true
  view = 'decor'
  category = 0
}
const portraitShelf = matchMedia(
  '(orientation: portrait) and (max-width: 740px), (orientation: portrait) and (pointer: coarse)',
)
portraitShelf.addEventListener('change', () => {
  if (layoutOpen && placement && portraitShelf.matches) fold()
})
function syncShelf(refreshList = false) {
  if (portraitShelf.matches || panel.hidden || view !== 'decor') return fold()
  if (refreshList && !groups[category] && category !== 0) {
    const scroll = panel.scrollTop
    decor()
    panel.scrollTop = scroll
  }
}
function fold() {
  panel.hidden = true
  view = 'decor'
  $('#spots').hidden = true
  $('#shelf').hidden = false
}
function resetPlacement() {
  placement = null
  selection = ''
  ui.select(null)
  ui.valid(true)
  $('#floatTools').hidden = true
  $('#floatTools').removeAttribute('data-spot')
  $('#adjustItem').hidden = true
  draw()
}
function decor() {
  enterLayout()
  $('#shelf').hidden = true
  $('#adjustItem').hidden = true
  const group = category === 0 ? groups.flat() : groups[category]
  const rows = group
    ? grid(group, (k) => tile('add:' + k, glyph(k), catalog[k]))
    : room.items
        .filter((i) => !!i.stored === (category === 5))
        .map(
          (i) =>
            list(
              (i.stored ? 'restore:' : 'item:') + i.id,
              catalog[i.kind],
              esc(i.author),
              i.stored ? 'PackageOpen' : 'Move',
            ) + (i.stored && !link ? btn('erase:' + i.id, '删除') : ''),
        )
        .join('') || '<p>这里暂时没有物品</p>'
  side(
    'decor',
    '物品仓库',
    '<div class="tabs">' +
      categories
        .map((c, j) =>
          guest() && j === 5 ? '' : btn('section:' + j, c, 'chip ' + (category === j ? 'chosen' : '')),
        )
        .join('') +
      '</div>' +
      rows +
      (!guest() ? btn('themeRoom', '墙纸与地板', 'soft full') : ''),
  )
}
function selectItem(id, item = findItem(id), mode = 'edit') {
  if (!item || committing) return
  if (link && item.by !== person.id) return notice('联机时仅能调整自己的物品')
  if (placement) {
    syncShelf()
    return notice('请先确认或取消当前摆放')
  }
  enterLayout()
  syncShelf()
  const fixed = item.kind === 'photo'
  placement = { item: { ...item, stored: false }, mode }
  selection = id
  ui.select(fixed ? null : id)
  const tools = $('#floatTools')
  const control = (action, label, ic) =>
    '<button data-do="' +
    action +
    '" aria-label="' +
    label +
    '" title="' +
    label +
    '">' +
    icon(ic) +
    '</button>'
  tools.innerHTML =
    control('confirmPlace', '确认摆放', 'Check') +
    (fixed ? '' : control('turn:-1', '左旋转', 'RotateCcw') + control('turn:1', '右旋转', 'RotateCw')) +
    control('cancelPlace', '取消摆放', 'X') +
    control('adjustPlace', '更多操作', 'Settings')
  tools.dataset.spot = id
  tools.hidden = false
  ui.valid(true)
  $('#adjustItem').innerHTML =
    '<b>' +
    catalog[item.kind] +
    '</b>' +
    (!fixed
      ? '<label>大小<input aria-label="大小" type="range" id="size" min=".35" max="2" step=".05" value="' +
        item.s +
        '"></label><label>高度<input aria-label="高度" type="range" id="height" min="0" max="6" step=".05" value="' +
        (item.y || 0) +
        '"></label>'
      : '') +
    (mode === 'edit'
      ? row(
          !guest() ? btn('store', '收起') : '',
          !link ? btn('duplicate', '复制') + btn('erase:' + id, '删除') : '',
        )
      : '')
  draw()
}
async function commitPlacement() {
  if (!placement || committing) return
  const { item, mode } = placement
  if (mode === 'edit' && !findItem(item.id)) return notice('物品已移除，请取消')
  committing = true
  try {
    if (link) await sync(mode === 'edit' ? 'edit' : 'add', { item })
    else {
      checkpoint()
      if (mode === 'add') room.items.push(item)
      else Object.assign(findItem(item.id), item)
      arrange(room.items)
      save()
    }
    resetPlacement()
    refresh()
    syncShelf(true)
  } finally {
    committing = false
  }
}
function profile(join = false) {
  profileChoice = person.animal
  pop(
    join ? '受邀来做客' : '选择小动物',
    '<label for="nick">昵称</label><input id="nick" maxlength="12" value="' +
      esc(join ? '来客' : person.name) +
      '"><h3>今晚的形象</h3>' +
      grid(animals, (n, i) => tile('animal:' + i, thumb(i), n, i === profileChoice)) +
      (join
        ? '<p>进入后，昵称和形象对屋内成员可见。你添加的摆设、照片和留言会留在屋主的小屋。</p>'
        : '') +
      full(join ? 'join' : 'applyProfile', join ? '推门进屋' : '就选它', 'PawPrint'),
  )
}
function houses() {
  hide()
  pop(
    '我的小屋',
    '<p>本机档案 · ' +
      esc(data.profile.name) +
      '　每间小屋分别保存在当前浏览器。</p>' +
      data.rooms
        .map((r, i) =>
          list(
            'switch:' + i,
            esc(r.name),
            (!guest() && i === data.current ? '当前小屋 · ' : '') + '屋主 ' + esc(data.profile.name),
            'House',
          ),
        )
        .join('') +
      (link
        ? '<p>联机时请先结束或离开，再管理自己的小屋。</p>'
        : '<h3>小屋名称</h3><input id="roomName" maxlength="16" placeholder="为小屋取一个名字">' +
          row(btn('rename', '更名', 'soft full'), btn('create', '添加小屋', 'good full', 'Plus'))),
  )
}

let queue = Promise.resolve(),
  failure = 0
function sync(cmd = 'poll', extra = {}) {
  const session = link
  const task = queue.then(async () => {
    if (link !== session) return
    const body = {
      call: calling(),
      since: messages.at(-1)?.num,
      cmd,
      token: link?.token,
      code: link?.code,
      version: link?.version,
      person,
      ...extra,
    }
    const res = await fetch('/sync', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(8000),
    })
    if (!res.headers.get('content-type')?.includes('application/json'))
      throw Error('请通过联机启动程序打开小屋')
    const d = await res.json()
    if (d.error) throw Error(d.error)
    failure = 0
    if (cmd === 'leave') {
      close()
      data = await read(db).catch(() => data)
      local()
      return
    }
    if (cmd === 'join') {
      person.id = d.id
      room = { name: d.name, owner: d.owner, items: [] }
    }
    if (!link) {
      undoStack = []
      redoStack = []
    }
    if (!link) link = { code: d.code, token: d.token, linkHost: d.linkHost, lan: d.lan }
    link.code = d.code
    const changed = people.map((p) => p.name).join() !== d.people.map((p) => p.name).join()
    people = d.people.map((p) => (p.id === person.id ? person : p))
    if (d.items) {
      const stored = room.items.filter((i) => i.stored && !d.items.some((o) => o.id === i.id))
      room.items = [...d.items, ...stored]
      room.tree = d.tree
      room.wall = d.wall
      room.floor = d.floor
      link.version = d.version
      if (!guest()) save()
    }
    // Resolve simultaneous claims in the server's stable member order.
    if (person.seat && people.slice(0, people.indexOf(person)).some((p) => p.seat && dist(p) < 0.72)) {
      const furniture = findItem(person.seatId)
      const other = furniture && openSeats(furniture, room.items, people)[0]
      if (other) Object.assign(person, other)
      else stand()
    }
    receiveChat(d)
    if (d.event && d.event.id !== lastEvent) {
      lastEvent = d.event.id
      receive(d.event)
    }
    if (d.when !== lastParty && d.when > Date.now() - 2000) partyTime = d.when
    if (cmd === 'close') {
      resetChat()
      close()
      link = null
      people = [person]
      save()
      refresh()
      notice('已结束联机，好友的摆设已留在小屋')
      return
    }
    if (changed || d.items || cmd !== 'poll') refresh()
    else draw()
  })
  queue = task.catch(() => {})
  return task
}
setInterval(async () => {
  if (!link || pending || committing) return
  pending = true
  try {
    await sync()
  } catch (e) {
    if (++failure >= 3) {
      close()
      local()
      notice('联机中断，已返回本地小屋，保留上次同步的摆设', 5000)
    }
  } finally {
    pending = false
  }
}, 580)
async function add(kind, fields = {}) {
  const item = {
    id: uid(),
    by: person.id,
    author: person.name,
    x: clamp(person.x + 1.15, -6, 6),
    z: person.z - 0.35,
    s: 1,
    r: 0,
    kind,
    ...fields,
  }
  if (kind === 'light') hang(item, room.items.filter((i) => i.kind === 'light').length)
  else if (kind !== 'photo' && !item.parent) {
    let found = false
    for (let d = 1; d < 23 && !found; d += 0.35)
      for (let n = 0; n < 32; n++) {
        let x = person.x + Math.cos(n * 0.2) * d,
          z = person.z + Math.sin(n * 0.2) * d
        if (d > radius(item) + 0.45 && free(room.items, x, z, radius(item))) {
          item.x = x
          item.z = z
          found = true
          break
        }
      }
    if (!found) throw Error('没有足够空间')
  }
  if (kind === 'photo' && active().filter((i) => i.kind === 'photo').length >= 8)
    throw Error('照片墙已满，请先收纳旧照片')
  if (kind !== 'photo') {
    selectItem(item.id, item, 'add')
    if (kind === 'light') ui.focus(item.id, [item.x, item.y, item.z], 4)
    return
  }
  checkpoint()
  if (link) await sync('add', { item })
  else {
    room.items.push(item)
    save()
    refresh()
  }
  close()
  notice('照片已挂上墙')
  ui.home()
}
function invite() {
  if (!link) {
    const standalone = !document.documentElement.dataset.cabinServer
    pop(
      '邀请好友',
      standalone
        ? '<p>你正在使用静态版，可以布置小屋、制作圣诞树和导出作品。邀请好友需要启动联机服务。</p><p>下载项目后，在电脑上运行「局域网联机.cmd」，从打开的网页邀请同一网络的朋友。静态版与本地服务使用各自的浏览器存档。</p>' +
            btn('close', '知道了', 'good full')
        : '<p>把当前小屋开放给最多 3 位好友。邀请链接持有者能看到摆设、照片和留言。仓库与本地电影不会共享。</p><p>开启后，内容通过本地服务传输。请在可信网络使用，保持屋主页面打开。</p>' +
            full('open', '开启邀请', 'Users') +
            '<h3>拜访好友</h3>' +
            row(
              '<input id="pin" maxlength="6" placeholder="六位房间码" autocomplete="off">',
              btn('code', '进屋', 'good'),
            ),
    )
    return
  }
  const url = 'http://' + link.linkHost + '/#visit=' + link.code
  pop(
    guest() ? '正在做客' : '邀请好友',
    '<p>' +
      people
        .map((p) => animalsUI[p.animal] + ' ' + esc(p.name) + (p.id === room.owner ? ' · 屋主' : ''))
        .join('　') +
      '</p>' +
      '<div class="roomcode">' +
      esc(link.code) +
      '</div>' +
      full('chat', '聊天与通话', 'Users') +
      (!guest()
        ? '<p>' +
          (link.lan
            ? '在同一局域网打开以下链接即可加入。'
            : '当前仅限本机，请用另一个浏览器窗口访问。跨设备时用「局域网联机.cmd」启动。') +
          '</p><input readonly id="url" value="' +
          esc(url) +
          '">' +
          full('copy', '复制邀请链接', 'Copy') +
          btn('rekey', '更换房间码', 'soft full') +
          people
            .filter((p) => p.id !== room.owner)
            .map((p) => btn('kick:' + p.id, '移出 ' + esc(p.name) + ' 并换码', 'soft full'))
            .join('')
        : '') +
      btn('end', guest() ? '离开小屋' : '结束联机', 'soft full'),
  )
}
function lights() {
  hide()
  pop(
    '留下一盏灯',
    '<textarea maxlength="100" id="note" rows="3" placeholder="今年最想对你说……"></textarea><label>署名</label><input id="signature" maxlength="16" value="' +
      esc(person.name) +
      '"><h3>灯光颜色</h3>' +
      row(
        ...['#ffbd33', '#ff5673', '#65b4ff', '#73edaa', '#cc91ff'].map(
          (c, i) =>
            '<button aria-label="灯色 ' +
            (i + 1) +
            '" data-do="shade" data-color="' +
            c +
            '" style="--c:' +
            c +
            '" class="swatch ' +
            (i ? '' : 'chosen') +
            '"></button>',
        ),
      ) +
      full('hang', '挂到树上', 'Lamp') +
      active()
        .filter((i) => i.kind === 'light')
        .map((i) => list('item:' + i.id, esc(i.author), esc(i.note), 'Mail'))
        .join(''),
  )
}
function photos() {
  hide()
  const a = active().filter((i) => i.kind === 'photo')
  pop(
    '照片墙',
    '<p>' +
      a.length +
      ' / 8 张　' +
      (link ? '选中的照片将共享给小屋成员并保存到屋主设备。' : '照片只保存在本地。') +
      '</p>' +
      grid(a, (i) =>
        btn('item:' + i.id, '<img class="preview" src="' + i.src + '">' + esc(i.author), 'tile'),
      ) +
      full('upload', '添加照片', 'Image') +
      btn('portrait', '给头像戴圣诞帽', 'soft full', 'PenTool'),
  )
}
function work() {
  hide()
  pop(
    '圣诞制造局',
    (data.portrait ? list('draftAvatar', '继续头像草稿', '恢复底图与所有配饰', 'PenTool') : '') +
      list('portrait', '圣诞头像工坊', '导入朋友或宠物照片，试戴帽子、围巾和领结', 'PenTool') +
      list('pine:1', '万物皆可圣诞树', '让表情包和照片一起跳舞', 'Gift') +
      list('pine:2', '回忆照片树', '让相册里的照片围着星星旋转', 'Images') +
      list('pine:0', '自由装饰圣诞树', '选配色，挂上自己的小装饰', 'TreePine') +
      (guest()
        ? list('trace', '给屋主留一句话', '点亮窗边的星星', 'Star')
        : list('letters', '时光胶囊', '封存一封未来的信', 'Mail') +
          list('traces', '窗边的星星', '查看好友留下的话', 'Star') +
          list('album', '圣诞纪念册', '合影、祝福与纪念长图', 'Images')),
  )
}
function editor(img, saved) {
  pop(
    '圣诞头像工坊',
    editorHTML() +
      btn('saveDraft', '保存草稿', 'soft full') +
      row(
        full('portraitPNG', '保存头像', 'Download'),
        btn('wallAvatar', '挂上照片墙', 'good full'),
        btn('treeAvatar', '做成圣诞树', 'soft full'),
      ),
    'photoedit',
  )
  draftEditor = mountEditor(modal, img, notice, saved)
}
let mark = 0
function pine(mode, src) {
  hide()
  draft = structuredClone(room.tree)
  if (mode != null && mode !== draft.mode) {
    draft.mode = mode
    draft.photos = []
  }
  if (src) draft.photos = [src]
  ui.closeup([-2.5, 2.72, -4.3])
  treePanel()
}
function treePanel() {
  const t = draft,
    m = t.mode
  const tabs = row(
    ...['自由装饰', '搞怪树', '照片树'].map((n, i) =>
      btn('type:' + i, n, 'chip' + (m === i ? ' chosen' : '')),
    ),
  )
  const classic =
    '<h3>彩球配色</h3>' +
    row(
      ...['鎏金红', '初雪蓝', '蜜桃粉'].map((n, i) =>
        btn('theme:' + i, n, 'chip' + (t.theme === i ? ' chosen' : '')),
      ),
    ) +
    '<h3>选挂件，点击树身挂上</h3>' +
    row(
      ...['⭐', '🎀', '🔔', '🔴'].map((n, i) =>
        btn('mark:' + i, n, 'chip' + (mark === i ? ' chosen' : '')),
      ),
    ) +
    btn('undo', '撤下最后一件 · ' + t.marks.length, 'soft full')
  const moving =
    (m === 1
      ? '<div class="chips">' +
        stickers
          .map((s, i) =>
            btn('sticker:' + i, s, 'chip' + (!t.photos.length && i === t.sticker ? ' chosen' : '')),
          )
          .join('') +
        '</div>'
      : '') +
    btn('scan', '形状裁剪', 'soft full', 'PawPrint') +
    (m === 2 && t.photos.length ? btn('popPhoto', '移除最后一张', 'soft full') : '') +
    btn('treePhotos', m === 1 ? '导入单张照片' : '选择照片集（最多 18 张）', 'good full', 'Images') +
    '<p>' +
    (t.photos.length ? '已选 ' + t.photos.length + ' 张' : '当前使用贴纸预览') +
    '</p>' +
    row(
      ...['旋转', '摇摆', '蹦迪', '聚合', '逐张点亮', '螺旋'].map((n, i) =>
        btn('fx:' + i, n, 'chip' + (t.fx === i ? ' chosen' : '')),
      ),
    ) +
    btn('random', '随机整活', 'soft full')
  side(
    'tree',
    '圣诞树工坊',
    tabs +
      (m === 0 ? classic : moving) +
      (guest()
        ? '<p>做客时可以预览和导出。主树由屋主更换。</p>'
        : full('applyTree', link ? '共享并摆回小屋' : '摆回小屋', 'Check')) +
      full('frame', '拍摄圣诞树 · 图片 / 视频', 'Camera'),
  )
  draw()
}
function stopMic() {
  mic?.getTracks().forEach((t) => t.stop())
  mic = null
}
function pair(p, action) {
  stand()
  const x = (p.x + person.x) / 2,
    z = (p.z + person.z) / 2,
    offset = person.id < p.id ? -0.52 : 0.52
  go(x + offset, z, () => {
    if (Math.hypot(p.x - person.x, p.z - person.z) < 3 || dist({ x, z }) < 1) {
      person.face = (-Math.sign(offset) * Math.PI) / 2
      pose(action, action === '拥抱' ? '❤️' : '✨', 4200)
    }
  })
}
function publish(type, item) {
  if (link) sync('event', { type, item }).catch((e) => notice(e.message))
}
function receive(e) {
  if (e.by === person.id) return
  if (e.type === 'ask' || e.type === 'accept') {
    if (e.to !== person.id) return
    const partner = people.find((p) => p.id === e.by)
    if (!partner) return
    if (e.type === 'accept') {
      pair(partner, e.gesture)
      return
    }
    const b = $('#gather')
    b.textContent = partner.name + ' 邀请你' + e.gesture + ' · 接受'
    b.dataset.do = 'acceptPair:' + partner.id + '|' + e.gesture
    b.hidden = false
    clearTimeout(b.timeout)
    b.timeout = setTimeout(() => (b.hidden = true), 10000)
    return
  }
  const i = findItem(e.item)
  if (!i) return
  if (e.type === 'invite') {
    const b = $('#gather')
    b.textContent = '一起吹蜡烛'
    b.hidden = false
    b.dataset.do = 'gather:' + i.id
    setTimeout(() => (b.hidden = true), 12500)
  } else if (e.type === 'blow') {
    i.off = true
    if (chosenCake === i.id && view === 'ritual') finish(i, false)
    draw()
  }
}
const inReach = (item) => foodInReach(person, item, room.items)
function ritual(i) {
  if (!i) return
  const nearby = inReach(i)
  const repeatCloseup = view === 'ritual' && cakeCloseup && chosenCake === i.id
  hide(nearby)
  if (nearby) {
    route = []
    arrive = null
    cakeCloseup = repeatCloseup
    return startWish(i)
  }
  const a = [2.24, 4.02, 1.38, 4.95][
    Math.max(
      0,
      people.findIndex((p) => p.id === person.id),
    )
  ]
  go(i.x + Math.sin(a) * 1.85, i.z + Math.cos(a) * 1.85, () => {
    const cake = findItem(i.id)
    if (!cake || cake.stored) return
    if (inReach(cake)) return startWish(cake, true)
    go(cake.x, cake.z, () => {
      const current = findItem(i.id)
      if (!current || current.stored) return
      if (!inReach(current)) return notice('这里够不到，试试换个位置')
      startWish(current, true)
    })
  })
}
function startWish(i, closeup = false) {
  chosenCake = i.id
  i.off = false
  pose('许愿', '🌟')
  if (closeup) {
    cakeCloseup = true
    ui.focus(i.id, [i.x, (i.y || 0) + 0.73 * i.s, i.z], 3.3 * i.s + 1.6)
  }
  side(
    'ritual',
    '围炉许愿',
    '<input placeholder="悄悄许个愿…" maxlength="80" id="wish">' +
      row(btn('wish', '闭眼许愿'), link ? btn('summon', '邀请好友') : '') +
      full('blow', '吹灭蜡烛', 'Flame') +
      btn('mic', '对麦克风吹气', 'soft full'),
  )
  const b = panel.querySelector('[data-do="blow"]')
  let timer
  b.onpointerdown = () => (timer = setTimeout(() => run('blow'), 850))
  b.onpointerleave = b.onpointercancel = b.onpointerup = () => clearTimeout(timer)
}
function finish(i, send = true) {
  if (!i || view !== 'ritual' || !$('#wish')) return
  stopMic()
  arrive = null
  i.off = true
  pose('欢呼', '🎉')
  ui.fire(6)
  const sceneRoom = room
  setTimeout(() => {
    if (sceneRoom === room && view === 'ritual') memory('围炉许愿', world)
  }, 1100)
  if (send) publish('blow', i.id)
  side(
    'ritual',
    '愿望已点亮',
    row(btn('shot', '合影', 'good', 'Camera'), btn('again', '重新点燃'), btn('close', '返回')),
  )
}
async function listen() {
  if (!navigator.mediaDevices) return notice('当前环境无法使用麦克风，可直接点吹灭')
  stopMic()
  const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
  mic = stream
  if (!$('#wish')) return stopMic()
  const ac = new AudioContext(),
    an = ac.createAnalyser(),
    buf = new Uint8Array(512)
  ac.createMediaStreamSource(stream).connect(an)
  const end = Date.now() + 9000
  let hits = 0
  notice('请对麦克风吹气')
  function sample() {
    if (mic !== stream || Date.now() > end || hits >= 4) {
      ac.close()
      if (mic === stream) {
        stopMic()
        if (hits >= 4) run('blow')
        else notice('未检测到吹气，可直接点击吹灭')
      }
      return
    }
    an.getByteTimeDomainData(buf)
    hits = buf.reduce((n, v) => n + Math.abs(v - 128), 0) > 4100 ? hits + 1 : 0
    requestAnimationFrame(sample)
  }
  sample()
}
const fonts = ['Georgia', 'system-ui', 'monospace', 'cursive', 'SimSun']
function tv() {
  hide()
  const c = (room.clock ||= {})
  pop(
    '圣诞电视台',
    '<div class="countScreen"><b></b><strong id="large"></strong><span></span></div><video controls hidden playsinline></video><div id="remote">' +
      row(
        btn('playVideo', '本地影片'),
        btn('clock', '倒计时'),
        btn('custom', '样式'),
        guest() ? '' : btn('party', '提前庆祝', 'primary'),
      ) +
      '</div><div id="tune" hidden></div>',
    'film',
  )
  const fields = [
    ['title', '标题', 'text', 'Merry Christmas'],
    ['line', '祝福', 'text', ''],
    ['color', '文字', 'color', '#ffe2a3'],
    ['bg', '背景色', 'color', '#143531'],
    ['font', '字体', ['经典', '简约', '数字', '手写', '宋体'], 0],
    ['style', '背景', ['纯色', '波点', '雪夜', '红丝绒', '相册', '渐变', '星空'], 0],
    ['date', '日期', ['圣诞', '元旦', '自定义'], 0],
    ['time', '时间', 'datetime-local', ''],
    ['fx', '动画', ['静止', '渐入', '翻动'], 0],
    ['sound', '声音', ['静音', '钟声', '音乐'], 0],
  ]
  const box = $('#tune')
  box.innerHTML =
    fields
      .map(
        ([k, label, type]) =>
          '<label>' +
          label +
          (Array.isArray(type)
            ? '<select id="tv' +
              k +
              '">' +
              type.map((n, i) => '<option value="' + i + '">' + n + '</option>').join('') +
              '</select>'
            : '<input id="tv' + k + '" type="' + type + '" maxlength="60">') +
          '</label>',
      )
      .join('') + btn('background', '导入图片')
  for (const [k, , , def] of fields) $('#tv' + k).value = c[k] ?? def
  function apply() {
    for (const [k] of fields) c[k] = $('#tv' + k).value
    const screen = $('.countScreen')
    screen.querySelector('b').textContent = c.title
    screen.querySelector('span').textContent = c.line
    screen.style.color = c.color
    screen.style.fontFamily = fonts[c.font]
    screen.style.background = [
      c.bg,
      'radial-gradient(#fff9 2px,transparent 3px) 0 0/32px 32px ' + c.bg,
      'radial-gradient(ellipse at bottom,#4985a3,#08132f)',
      'linear-gradient(115deg,#581227,#c63130,#611229)',
      c.image ? 'center/cover url(' + c.image + ')' : c.bg,
      'linear-gradient(145deg,' + c.bg + ',#d39661)',
      'radial-gradient(#fdc 1px,transparent 2px) 0 0/47px 41px #131431',
    ][c.style]
    screen.dataset.fx = c.fx
    if (!guest()) save()
    clock()
  }
  box.oninput = apply
  apply()
  let timer
  modal.onpointermove = modal.onpointerdown = () => {
    if (!$('#remote')) return
    $('#remote').style.opacity = 1
    clearTimeout(timer)
    timer = setTimeout(() => {
      if ($('#remote') && $('#tune').hidden) $('#remote').style.opacity = 0.12
    }, 3400)
  }
  modal.onpointermove()
}
function clock() {
  const now = new Date(),
    year = now.getFullYear(),
    c = room.clock || {},
    target =
      c.date === '2' && c.time
        ? new Date(c.time)
        : c.date === '1'
          ? new Date(year, 0, 1)
          : new Date(year, 11, 25)
  if (
    +target - Date.now() <= 10000 &&
    Date.now() - target < 1000 &&
    !partyTime &&
    lastParty !== +target &&
    !guest()
  ) {
    partyTime = +target
    if (link) sync('party', { when: partyTime }).catch((e) => notice(e.message))
  }
  if (target <= now && c.date !== '2') target.setFullYear(year + 1)
  const seconds = Math.max(0, Math.ceil((target - now) / 1000))
  const str = [Math.floor(seconds / 3600) % 24, Math.floor(seconds / 60) % 60, seconds % 60]
    .map((i) => String(i).padStart(2, '0'))
    .join(':')
  const rest = (seconds >= 86400 ? Math.floor(seconds / 86400) + ' 天 ' : '') + str
  $('#timer').textContent = (c.date === '1' ? '距元旦 ' : c.date === '2' ? '倒计时 ' : '距圣诞 ') + rest
  if ($('#large') && $('#large').textContent !== rest) $('#large').textContent = rest
  if (partyTime) {
    const n = Math.ceil((partyTime - Date.now()) / 1000),
      out = $('#celebrate')
    if (n <= 10 && n > 0) {
      $('#hud').hidden = true
      if (!layoutOpen && (modal.open || !panel.hidden)) close()
      out.hidden = false
      out.innerHTML = n + '<small>准备好，一起点亮小屋</small>'
    } else if (n <= 0) {
      $('#hud').hidden = true
      lastParty = partyTime
      partyTime = 0
      ui.home()
      ui.fire()
      const celebrating = room
      setTimeout(() => {
        if (room === celebrating) memory('零点烟花', world)
      }, 1450)
      out.hidden = false
      const lamps = active().filter((i) => i.kind === 'light')
      out.innerHTML = esc(c.title || 'Merry Christmas!') + '<small></small>'
      pose('欢呼', '🎉', 7000)
      if (c.sound === '2' && muted) audio()
      if (c.sound === '1') {
        const ctx = new AudioContext()
        for (const f of [523, 659, 784]) {
          const o = ctx.createOscillator(),
            g = ctx.createGain()
          o.frequency.value = f
          o.connect(g).connect(ctx.destination)
          g.gain.setValueAtTime(0.08, ctx.currentTime)
          g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 3)
          o.start()
          o.stop(ctx.currentTime + 3)
        }
        setTimeout(() => ctx.close(), 4000)
      }
      let j = 0
      const show = () => {
        const l = lamps[j++ % lamps.length]
        out.querySelector('small').textContent = l
          ? l.author + ' · ' + l.note
          : c.line || '愿你今夜温暖，所愿皆如愿'
      }
      show()
      const tid = setInterval(show, 2400)
      setTimeout(() => {
        clearInterval(tid)
        out.hidden = true
        $('#hud').hidden = false
      }, 9000)
    }
  }
}
function shoot() {
  memory('小屋合影', world)
  const url = world.toDataURL('image/png')
  download(url, '纪念照.png')
  notice('已导出无界面小屋照片')
}
function movie() {
  if (recording) return
  dismiss()
  recording = record(world, 8, (ok) => {
    recording = null
    notice(ok ? '视频已导出' : '录制失败，请尝试缩小窗口')
  })
  notice('录制 8 秒无界面短片中，请保持页面在前台', 8100)
}
function audio() {
  if (!music) {
    music = new AudioContext()
    const notes = [
      659, 784, 988, 1175, 988, 784, 659, 0, 587, 740, 880, 988, 880, 740, 587, 0, 523, 659, 784, 1047,
      988, 784, 659, 523, 494, 587, 740, 880, 784, 587, 494, 0,
    ]
    let i = 0
    setInterval(() => {
      if (muted) return
      const freq = notes[i++ % notes.length]
      if (!freq) return
      for (let k of [1, 2]) {
        const osc = music.createOscillator(),
          gain = music.createGain(),
          t = music.currentTime
        osc.frequency.value = (freq * k) / 2
        gain.gain.setValueAtTime(0.0001, t)
        gain.gain.exponentialRampToValueAtTime(0.043 / k, t + 0.027)
        gain.gain.exponentialRampToValueAtTime(0.0001, t + 1.55)
        osc.connect(gain).connect(music.destination)
        osc.start()
        osc.stop(t + 1.58)
      }
    }, 412)
  }
  muted = !muted
  if (muted) music.suspend()
  else music.resume()
  $('#sound').classList.toggle('on', !muted)
  notice(muted ? '音乐已关闭' : '冬夜音乐已开启')
}
function settings() {
  pop(
    '小屋设置',
    list('tags', '场景标签', '显示或隐藏树、电视与照片墙标签', 'Scan') +
      list('motion', '切换动态效果', '暂停或恢复飘雪、彩灯和树的动画', 'Snowflake') +
      list('fullscreen', '切换全屏', '沉浸欣赏小屋', 'Maximize') +
      '<p>点击地面或用方向键走动，拖动转动镜头。双指、滚轮或右侧按钮缩放。使用同一浏览器和地址可继续本地存档。</p>',
  )
}
let route = [],
  arrive = null,
  stick = [0, 0],
  keys = new Set(),
  lastEvent = '',
  mic,
  chosenCake = '',
  cakeCloseup = false,
  undoStack = [],
  redoStack = []
function checkpoint() {
  if (link) return
  undoStack.push({ room, items: room.items.map((i) => ({ ...i })) })
  if (undoStack.length > 30) undoStack.shift()
  redoStack = []
}
function rewind(from, to) {
  if (link) return
  const old = from.at(-1)
  if (old?.room !== room) return notice('没有可恢复的操作')
  to.push({ room, items: room.items })
  room.items = from.pop().items
  save()
  refresh()
  decor()
}
function recoverPosition() {
  const spot = escapeSpot(room.items, person)
  if (!spot) return
  Object.assign(person, spot)
  ui.walk(person)
}
function stand() {
  if (person.seat) {
    Object.assign(person, person.before)
    person.seat = 0
    delete person.seatId
    recoverPosition()
    draw()
  }
}
function go(x, z, fn) {
  stand()
  recoverPosition()
  route = path(room.items, person, x, z)
  arrive = fn
}
function pose(action, emoji = '✨', ms = 3000) {
  Object.assign(person, { action, emoji, until: Date.now() + ms })
  draw()
}
function controls() {
  const pad = $('#stick')
  function steer(e) {
    const b = pad.getBoundingClientRect(),
      x = e.clientX - b.left - b.width / 2,
      z = e.clientY - b.top - b.height / 2,
      d = Math.max(31, Math.hypot(x, z))
    stick = [x / d, z / d]
    pad.firstChild.style.translate = stick[0] * 31 + 'px ' + stick[1] * 31 + 'px'
  }
  pad.onpointerdown = (e) => {
    pad.setPointerCapture(e.pointerId)
    steer(e)
  }
  pad.onpointermove = (e) => {
    if (pad.hasPointerCapture(e.pointerId)) steer(e)
  }
  pad.onlostpointercapture = () => {
    stick = [0, 0]
    pad.firstChild.style.translate = ''
  }
  window.onblur = () => keys.clear()
  document.onkeyup = (e) => keys.delete(e.code)
  document.onkeydown = (e) => {
    if (modal.open || e.target.isContentEditable) return
    if (
      /INPUT|TEXTAREA|SELECT/.test(e.target.tagName) &&
      !(layoutOpen && e.target.type === 'range' && /^(Key[WASD]|Shift)/.test(e.code))
    )
      return
    if (/^(Arrow|Shift|Key[WASD])/.test(e.code)) {
      e.preventDefault()
      if (!e.repeat) keys.add(e.code)
      return
    }
    if (layoutOpen) {
      if (e.code === 'Escape') {
        if (placement) resetPlacement()
        else fold()
      }
      return
    }
    if (e.code === 'Escape') {
      close()
      ui.home()
      return
    }
    if (e.repeat) return
    if (e.code === 'Space') {
      e.preventDefault()
      pose('跳跃', '✨', 850)
    }
    if (e.code === 'KeyE') {
      const nearest = active().sort((a, b) => dist(a) - dist(b))[0]
      if (
        nearest &&
        (['cake', 'cup', 'cookie'].includes(nearest.kind) ? inReach(nearest) : dist(nearest) < 3)
      )
        sceneAct(nearest.id)
    }
  }
  const held = (a, b) => +(keys.has(a) || keys.has(b))
  let last = performance.now()
  function step(now) {
    requestAnimationFrame(step)
    const speed = Math.min(0.075, (now - last) / 1000) * (held('ShiftLeft', 'ShiftRight') ? 5 : 3)
    last = now
    if (modal.open || draft || $('#hud').hidden) return
    const x = (layoutOpen ? 0 : stick[0]) + held('KeyD', 'ArrowRight') - held('KeyA', 'ArrowLeft'),
      z = (layoutOpen ? 0 : stick[1]) + held('KeyS', 'ArrowDown') - held('KeyW', 'ArrowUp')
    if (layoutOpen && !x && !z) return
    if (x || z) {
      const c = Math.cos(ui.yaw()),
        s = Math.sin(ui.yaw()),
        r = speed / Math.max(1, Math.hypot(x, z)),
        dx = (x * c + z * s) * r,
        dz = (z * c - x * s) * r
      if (layoutOpen) return ui.pan(dx, dz)
      route = []
      arrive = null
      stand()
      const X = person.x + dx,
        Z = person.z + dz
      const oldX = person.x,
        oldZ = person.z
      if (dx && free(room.items, X, person.z)) person.x = X
      if (dz && free(room.items, person.x, Z)) person.z = Z
      if (person.x === oldX && person.z === oldZ) recoverPosition()
      ui.walk(person)
    } else if (route.length) {
      const next = route[0],
        d = dist(next)
      if (!free(room.items, next.x, next.z)) {
        route = []
        arrive = null
        recoverPosition()
        return
      }
      const k = Math.min(1, speed / d)
      person.x += (next.x - person.x) * k
      person.z += (next.z - person.z) * k
      if (k === 1) route.shift()
      ui.walk(person)
    } else if (arrive) {
      const fn = arrive
      arrive = null
      fn()
    }
  }
  requestAnimationFrame(step)
}
function dist(i) {
  return Math.hypot(person.x - i.x, person.z - i.z)
}
function use(i) {
  if (!i) return
  const k = i.kind
  if (k === 'photo') return inspect('photo')
  if (k === 'light') {
    ui.focus(i.id, [i.x, i.y, i.z], 3)
    side('look', '祝福灯', '<h2>' + esc(i.note) + '</h2><p>—— ' + esc(i.signature || i.author) + '</p>')
    return
  }
  if (k === 'chair' || k === 'stool') {
    if (person.seat) return stand()
    const nearest = (item) => openSeats(item, room.items, people).sort((a, b) => dist(a) - dist(b))[0]
    const target = nearest(i)
    if (!target) return notice('没有空位啦')
    const step = (k === 'chair' ? 0.53 : 0.48) * i.s + 0.53
    go(target.x + Math.sin(i.r) * step, target.z + Math.cos(i.r) * step, () => {
      const item = findItem(i.id)
      if (!item || item.stored) return
      const seat = nearest(item)
      if (!seat) return notice('没有空位啦')
      if (dist(seat) > 2.5 * item.s + 1) return notice('座位被挡住了')
      person.before = { x: person.x, z: person.z }
      Object.assign(person, {
        ...seat,
        angle: item.r,
        seatId: item.id,
        seat: surfaces[k] * item.s,
      })
      pose('休息', '☕')
    })
    return
  }
  if (k === 'cake') return ritual(i)
  if (k === 'lamp' || k === 'candle') {
    ui.pull(i.id)
    if (link) sync('toggle', { item: i.id }).catch((e) => notice(e.message))
    else {
      i.off = !i.off
      draw()
      save()
    }
    return
  }
  if (k === 'cookie' || k === 'cup') {
    const consume = () => {
      if (!inReach(i)) return notice('这里够不到，试试换个位置')
      ui.pull(i.id)
      person.snack = k
      person.snackUntil = Date.now() + 2800
      draw()
    }
    if (inReach(i)) consume()
    else go(i.x, i.z, consume)
    return
  }
  ui.pull(i.id)
  if (k === 'gifts') {
    ui.fire(3)
    pose('欢呼', '🎁')
  } else if (k === 'plush') pose('歪头', '❤️')
  else if (k === 'books') work()
  else if (surfaces[k]) go(i.x, i.z)
  else pose('挥手', '✨')
}
function inspect(k) {
  hide()
  if (k === 'tree') {
    ui.focus(k, [-2.5, 2.56, -4.3], 7)
    side('look', '圣诞树', row(btn('tree', '装饰树'), btn('light', '留盏灯'), btn('close', '返回')))
  } else if (k === 'photo') {
    ui.focus(k, [5.14, 4.1, -6.45], 4.5)
    side('look', '照片墙', full('photo', '查看与添加照片', 'Images'))
  } else {
    ui.focus(k, [5, 2, -5.9], 5)
    setTimeout(() => {
      if (!modal.open && !view) tv()
    }, 460)
  }
}
function sceneAct(k, pos) {
  if ($('#hud').hidden) return
  if (committing) return
  if (k === 'drop') {
    ui.valid(true)
    return
  }
  if (k === 'tree' && draft?.mode === 0) {
    if (draft.marks.length >= 60) return notice('已经挂满啦')
    const p = pos
    if (p) {
      draft.marks.push({
        u: clamp((p.x + 2.5) / 1.54, -1, 1),
        v: clamp((p.y - 0.95) / 3.53, 0, 1),
        k: mark,
      })
      treePanel()
    }
    return
  }
  if (draft) return
  if (layoutOpen && !panel.hidden && portraitShelf.matches) {
    fold()
    if (placement) return
  }
  const obj = placement?.item
  if (
    view === 'decor' &&
    obj &&
    (!link || obj.by === person.id) &&
    obj.kind !== 'photo' &&
    pos &&
    (k === 'walk' ||
      k === 'drag' ||
      (obj.kind === 'light' && ['tree', 'photo', 'fire'].includes(k)) ||
      (smallProps.includes(obj.kind) && surfaces[findItem(k)?.kind]))
  ) {
    const p = findItem(pos.support || k),
      pt = pos.hit || pos
    if (p && surfaces[p.kind] && smallProps.includes(obj.kind)) {
      const candidate = { ...obj }
      attach(candidate, p, pt.x, pt.z)
      if (
        active().some(
          (i) =>
            i.id !== obj.id &&
            i.parent === p.id &&
            Math.hypot(i.x - candidate.x, i.z - candidate.z) < (radius(i) + radius(obj)) * 0.83,
        )
      ) {
        ui.valid(false)
        notice('这里已有摆件，请换个位置')
        return
      }
      Object.assign(obj, candidate)
    } else if (obj.kind === 'light') {
      detach(obj)
      obj.x = clamp(pt.x, -10, 10)
      obj.z = clamp(pt.z, -6.45, 10)
      obj.y = clamp(pt.y || 1.8, 0.24, 6)
    } else if (
      free(room.items, pos.x, pos.z, radius(obj), findItem(selection)) &&
      Math.hypot(pos.x - person.x, pos.z - person.z) > radius(obj) + 0.4
    ) {
      detach(obj)
      obj.x = pos.x
      obj.z = pos.z
    } else {
      ui.valid(false)
      return
    }
    ui.valid(true)

    draw()
    if ($('#height')) $('#height').value = obj.y || 0

    return
  }
  if (view === 'decor' && !findItem(k)) return
  if (k === 'walk' && pos) go(pos.x, pos.z)
  else if (k === 'fire') ui.heat()
  else if (k.startsWith('friend:')) {
    const p = people.find((p) => p.id === k.slice(7))
    if (p)
      pop(
        esc(p.name),
        row(...['击掌', '拥抱', '牵手'].map((x) => btn('requestPair:' + p.id + '|' + x, x))),
      )
  } else if (findItem(k)) view === 'decor' ? selectItem(k) : use(findItem(k))
  else if (['tree', 'tv', 'photo'].includes(k)) inspect(k)
  else if (k !== 'drag') run(k)
}

async function action(id, target) {
  const [a, v] = id.split(':'),
    n = Number(v),
    obj = placement?.item
  if (committing) return
  if (
    layoutOpen &&
    placement &&
    ![
      'turn',
      'adjustPlace',
      'cancelPlace',
      'confirmPlace',
      'duplicate',
      'store',
      'erase',
      'plus',
      'minus',
      'overview',
      'home',
      'fold',
      'shelf',
      'section',
      'exitLayout',
    ].includes(a)
  ) {
    syncShelf()
    return notice('请先确认或取消当前摆放')
  }
  switch (a) {
    case 'exitLayout':
      close()
      ui.home()
      break
    case 'fold':
      fold()
      break
    case 'section':
      category = n
      decor()
      break
    case 'shelf':
      decor()
      break
    case 'adjustPlace':
      $('#adjustItem').hidden = !$('#adjustItem').hidden
      break
    case 'confirmPlace':
      await commitPlacement()
      break
    case 'cancelPlace':
      resetPlacement()
      syncShelf()
      break
    case 'landscape': {
      if (document.fullscreenElement) {
        screen.orientation?.unlock?.()
        await document.exitFullscreen()
        break
      }
      try {
        await document.documentElement.requestFullscreen?.()
        await screen.orientation.lock('landscape')
      } catch {
        notice('请开启自动旋转并横放手机')
      }
      break
    }

    case 'kick':
    case 'rekey':
      checkOwner()
      await sync(a, { to: v })
      invite()
      break
    case 'chat':
      if (view !== 'chat') hide()
      chat()
      break
    case 'code': {
      const pin = $('#pin').value.trim().toUpperCase()
      if (!/^[A-HJ-NP-Z2-9]{6}$/.test(pin)) return notice('请输入六位房间码')
      joining = pin
      profile(true)
      break
    }
    case 'phrase':
    case 'send': {
      const msg = a === 'send' ? $('#say').value.trim() : ['一起拍照吧', '快来这里', '圣诞快乐！'][n]
      if (msg) {
        await sync('chat', { body: msg })
        if ($('#say')) $('#say').value = ''
      }
      break
    }
    case 'voice':
    case 'voiceLetter': {
      if (voiceBusy) {
        endNote()
        break
      }
      if (calling()) return notice('请先退出语音通话')
      voiceBusy = true
      try {
        await voiceNote(a === 'voice' ? effect : '', (src) => {
          voiceBusy = false
          if (a === 'voiceLetter') {
            if ($('#letterText')) {
              capsuleAudio = src
              $('#audioLetter').innerHTML = '<audio controls src="' + src + '"></audio>'
              target.textContent = '重新录音'
            }
          } else {
            voicePreview = src
            if (view === 'chat') chat()
          }
        })
        target.textContent = '结束录音'
      } catch (e) {
        voiceBusy = false
        stopVoice()
        throw e
      }
      break
    }
    case 'sendNote':
      await sync('chat', { voice: voicePreview })
      voicePreview = null
      chat()
      break
    case 'discard':
      voicePreview = null
      chat()
      break
    case 'call':
      if (voiceBusy || calling()) break
      try {
        await startCall(effect)
        await sync()
        chat()
      } catch (e) {
        stopVoice()
        throw e
      }
      break
    case 'mute':
      target.textContent = mute() ? '取消静音' : '静音'
      break
    case 'hangup':
      stopVoice()
      await sync()
      chat()
      break
    case 'trace':
      if (voiceBusy) return notice('请先结束录音')
      pop(
        '留在窗边的星星',
        '<textarea id="traceBody" maxlength="100" placeholder="想给屋主留下一句话…"></textarea>' +
          full('postTrace', '留下星星', 'Star'),
      )
      break
    case 'postTrace':
      await sync('trace', { body: $('#traceBody').value })
      dismiss()
      notice('已为屋主留下一颗星')
      break
    case 'traces':
      pop(
        '窗边的星星',
        (room.traces || [])
          .slice()
          .reverse()
          .map(
            (t) =>
              '<blockquote>' +
              esc(t.body) +
              '<p>' +
              animalsUI[t.animal] +
              ' ' +
              esc(t.name) +
              ' · ' +
              new Date(t.at).toLocaleDateString() +
              '</p></blockquote>',
          )
          .join('') || '<p>好友可以在联机聊天中给你留下一颗星。</p>',
      )
      break
    case 'letters':
      letters()
      break
    case 'newLetter': {
      capsulePhoto = capsuleAudio = ''
      const future = new Date(Date.now() + 86400000)
      future.setMinutes(future.getMinutes() - future.getTimezoneOffset())
      pop(
        '写一封时光信',
        '<input id="letterTitle" maxlength="26" placeholder="信封上的标题"><label>开启时间</label><input id="unlock" type="datetime-local" value="' +
          future.toISOString().slice(0, 16) +
          '"><textarea id="letterText" maxlength="520" placeholder="给未来的一句话…"></textarea><div id="audioLetter"></div><img id="letterImage" hidden class="preview">' +
          row(btn('letterPhoto', '放入照片'), btn('voiceLetter', '录音')) +
          full('seal', '封存到本机', 'Mail'),
      )
      break
    }
    case 'letterPhoto': {
      const [file] = await choose()
      if (file && $('#letterImage')) {
        $('#letterImage').src = capsulePhoto = await small(file)
        $('#letterImage').hidden = false
      }
      break
    }
    case 'seal': {
      checkOwner()
      if (voiceBusy) return notice('请先结束录音')
      const time = +new Date($('#unlock').value),
        body = $('#letterText').value.trim()
      if (!(time > Date.now())) return notice('请选择未来的时间')
      if (!body && !capsulePhoto && !capsuleAudio) return notice('请放入文字、照片或语音')
      ;(room.letters ||= []).unshift({
        title: $('#letterTitle').value.trim() || '致未来的我们',
        time,
        body,
        photo: capsulePhoto,
        audio: capsuleAudio,
      })
      save()
      spots()
      letters()
      break
    }
    case 'letter': {
      const i = room.letters[n]
      if (Date.now() < i.time) return notice('还要等到 ' + new Date(i.time).toLocaleString())
      pop(
        esc(i.title),
        '<p class="letter">' +
          esc(i.body) +
          '</p>' +
          (i.photo ? '<img class="preview" src="' + i.photo + '">' : '') +
          (i.audio ? '<audio controls src="' + i.audio + '"></audio>' : '') +
          full('letters', '返回', 'Mail'),
      )
      break
    }
    case 'album':
      album()
      break
    case 'remember':
      memory('小屋合影', world)
      album()
      break
    case 'poster':
      await poster()
      break
    case 'reel':
      await reel()
      break
    case 'memory': {
      const i = entries()[n]
      pop(
        esc(i.title),
        i.src ? '<img class="preview" src="' + i.src + '">' : '<p>' + esc(i.body) + '</p>',
      )
      break
    }
    case 'draftAvatar': {
      const img = new window.Image()
      img.src = data.portrait.src
      await img.decode()
      editor(img, data.portrait)
      break
    }
    case 'saveDraft':
      data.portrait = draftEditor()
      save()
      notice('已保存到本机，制造局可继续编辑')
      break
    case 'popPhoto':
      draft.photos.pop()
      treePanel()
      break
    case 'scan': {
      const [file] = await choose()
      if (!file) break
      const img = await readImage(file),
        t = draft
      pop(
        '形状裁剪',
        '<div class="cropArea"><canvas id="cut" width="360" height="360"></canvas><div><div class="tabs" id="shapes"></div><label>缩放照片</label><input id="diameter" type="range" min="1" max="4" step=".01" value="1">' +
          row(
            '<button class="soft" id="recenter">复位</button>',
            '<button id="take" class="good">挂到树上</button>',
          ) +
          '</div></div>',
        'cropDialog',
      )
      crop(img, (arr) => {
        if (!t || draft !== t) return
        if (t.mode === 2 && t.photos.length >= 18) return notice('照片树已满，请先移除一张')
        t.photos = t.mode === 2 ? t.photos.concat(arr) : arr
        treePanel()
      })
      break
    }
    case 'place': {
      if (v === 'avatar') editor(await readImage(incoming[0]))
      if (v === 'wall') {
        for (const f of incoming.slice(0, 8)) await add('photo', { src: await small(f) })
      }
      if (v === 'tree') {
        const imgs = await Promise.all(incoming.map(small))
        pine(2)
        draft.photos = imgs
        treePanel()
      }
      incoming = []
      break
    }
    case 'capture':
      await capture(v)
      break
    case 'downloadFile':
      download(previewUrl, output.name)
      break
    case 'shareFile':
      try {
        await navigator.share({ files: [output] })
      } catch (e) {
        if (e.name !== 'AbortError') download(previewUrl, output.name)
      }
      break
    case 'frame':
      cameraMenu()
      break

    case 'requestPair':
    case 'acceptPair': {
      const [to, gesture] = v.split('|'),
        p = people.find((p) => p.id === to)
      if (!p || !link) return notice('好友已离开')
      dismiss()
      $('#gather').hidden = true
      await sync('event', { type: a === 'requestPair' ? 'ask' : 'accept', to, gesture })
      if (a === 'acceptPair') pair(p, gesture)
      else notice('已发出邀请')
      break
    }
    case 'use':
      use(findItem(v))
      break
    case 'gather':
      $('#gather').hidden = true
      if (findItem(v)) ritual(findItem(v))
      break
    case 'summon':
      publish('invite', chosenCake)
      notice('已邀请好友')
      break
    case 'again':
      ritual(findItem(chosenCake))
      break
    case 'wish':
      pose('许愿', '🌟', 6000)
      $('#wish').blur()
      break
    case 'blow':
      finish(findItem(chosenCake))
      break
    case 'mic':
      await listen()
      break
    case 'overview':
      ui.mode(1)
      break
    case 'outside':
      close()
      ui.mode(2)
      notice('拖动环看 · 点还原视角回屋')
      break
    case 'moves':
      pop(
        '动作与表情',
        grid(
          [
            '跳跃',
            '欢呼',
            '挥手',
            '转圈',
            '跳舞',
            '鞠躬',
            '歪头',
            '许愿',
            '起身',
            '❤️',
            '✨',
            '😆',
            '🥺',
            '💤',
            '🎄',
            '🎁',
            '☕',
            '🎉',
          ],
          (k, i) =>
            tile(
              'pose:' + k,
              i < 9 ? ['🐾', '🎉', '👋', '🌀', '🎶', '🙇', '🐾', '🌟', '🪑'][i] : k,
              i < 9 ? k : '',
            ),
        ),
      )
      break
    case 'pose':
      dismiss()
      if (v === '起身') stand()
      else pose(v, v.length <= 2 && !/[一-鿿]/.test(v) ? v : '✨')
      break
    case 'themeRoom':
      checkOwner()
      side(
        'decor',
        '墙纸与地板',
        ['wall', 'floor']
          .map(
            (key, j) =>
              '<h3>' +
              ['墙纸', '地板'][j] +
              '</h3>' +
              grid(themes, (t, i) =>
                btn(key + ':' + i, t, 'chip ' + ((room[key] || 0) === i ? 'chosen' : '')),
              ),
          )
          .join('') + full('decor', '完成', 'Check'),
      )
      break
    case 'wall':
    case 'floor':
      checkOwner()
      room[a] = n
      if (link) await sync('theme', { wall: room.wall, floor: room.floor })
      save()
      run('themeRoom')
      break
    case 'duplicate': {
      const { id, parent, dx, dz, x, y, z, ...copy } = obj
      resetPlacement()
      await add(obj.kind, copy)
      break
    }
    case 'erase':
      requireOffline()
      if (placement && selection !== v) return
      resetPlacement()
      checkpoint()
      room.items = room.items.filter((i) => i.id !== v)
      refresh()
      save()
      decor()
      notice('已删除，可撤销')
      break
    case 'backStep':
      rewind(undoStack, redoStack)
      break
    case 'redoStep':
      rewind(redoStack, undoStack)
      break
    case 'custom':
      $('#tune').hidden = !$('#tune').hidden
      break
    case 'background': {
      const [file] = await choose()
      if (file && $('#tvstyle')) {
        room.clock.image = await small(file)
        $('#tvstyle').value = '4'
        $('#tune').oninput()
      }
      break
    }
    case 'close':
      if (modal.open) dismiss()
      else if (layoutOpen) fold()
      else close()
      break
    case 'houses':
      houses()
      break
    case 'switch':
      requireOffline()
      data.current = n
      close()
      local(true)
      ui.home()
      break
    case 'create':
    case 'rename': {
      requireOffline()
      const name = $('#roomName').value.trim()
      if (!name) return notice('先为小屋取一个名字')
      if (a === 'create') {
        data.rooms.push(cabin(data.profile, name))
        data.current = data.rooms.length - 1
      } else room.name = name
      close()
      local(true)
      ui.home()
      break
    }
    case 'settings':
      settings()
      break
    case 'sound':
      audio()
      break
    case 'tags':
      $('#hud').classList.toggle('hideTags')
      dismiss()
      break
    case 'motion':
      notice(ui.reduce() ? '已暂停动态效果' : '已恢复动态效果')
      break
    case 'fullscreen':
      dismiss()
      if (document.fullscreenElement) await document.exitFullscreen()
      else await document.documentElement.requestFullscreen()
      break
    case 'home':
      if (view !== 'decor') hide()
      ui.home()
      break
    case 'plus':
      ui.zoom(1.14)
      break
    case 'minus':
      ui.zoom(1 / 1.14)
      break
    case 'self':
      hide()
      profile()
      break
    case 'animal':
      profileChoice = n
      modal.querySelectorAll('.tile').forEach((b, i) => b.classList.toggle('chosen', i === n))
      break
    case 'applyProfile':
    case 'join': {
      const name = $('#nick').value.trim() || animals[profileChoice]
      person.name = name
      person.animal = profileChoice
      if (a === 'join') {
        person.x = 1.86
        person.z = 1.19
        await sync('join', { code: joining })
        history.replaceState(null, '', location.pathname)
      } else if (!guest()) {
        Object.assign(data.profile, { name, animal: profileChoice })
        save()
      }
      close()
      refresh()
      break
    }
    case 'decor':
      stand()
      route = []
      arrive = null
      decor()
      break
    case 'item':
      if (modal.open && findItem(v)?.kind === 'photo') {
        const i = findItem(v)
        pop(
          esc(i.author),
          '<img class="preview" src="' + i.src + '">' + full('photo', '返回照片墙', 'Images'),
        )
        break
      }
      if (modal.open && findItem(v)?.kind === 'light') {
        dismiss()
        use(findItem(v))
      } else selectItem(v)
      break
    case 'add':
      await add(v)
      break
    case 'turn':
      obj.r += (n * Math.PI) / 8
      draw()

      break
    case 'storage':
      category = 5
      decor()
      break
    case 'store':
      checkpoint()
      if (link) {
        if (guest()) return notice('访客的摆件需由屋主结束联机后收纳')
        if (obj.by !== person.id) return notice('结束联机后才能收纳好友物品')
        const copy = { ...obj, stored: true }
        await sync('remove', { item: obj })
        room.items.push(copy)
      } else findItem(obj.id).stored = true
      arrange(room.items)
      save()
      refresh()
      resetPlacement()
      syncShelf(true)
      break
    case 'restore': {
      checkOwner()
      const i = findItem(v)
      if (i.kind === 'photo' && active().filter((x) => x.kind === 'photo').length >= 8)
        return notice('照片墙已满')
      if (link && i.by !== person.id) return notice('结束联机后可放回好友物品')
      selectItem(v, i, 'restore')
      break
    }
    case 'photo':
      photos()
      break
    case 'upload': {
      const files = await choose(true)
      for (const file of files.slice(0, 8)) await add('photo', { src: await small(file) })
      break
    }
    case 'work':
      work()
      break
    case 'light':
      lights()
      break
    case 'shade':
      modal.querySelector('.chosen')?.classList.remove('chosen')
      target.classList.add('chosen')
      break
    case 'hang':
      await add('light', {
        signature: $('#signature').value.trim() || person.name,
        color: modal.querySelector('.chosen').dataset.color,
        note: $('#note').value.trim() || '圣诞快乐，平安顺遂！',
      })
      break
    case 'portrait': {
      const [f] = await choose()
      if (f) editor(await readImage(f))
      break
    }
    case 'portraitPNG': {
      const cv = $('#avatar')
      memory('圣诞头像', cv)
      data.portrait = draftEditor()
      save()
      cv.toBlob((blob) => result(blob, '圣诞头像.png'))
      break
    }
    case 'wallAvatar':
      await add('photo', { src: compress($('#avatar')) })
      break
    case 'treeAvatar':
      pine(1, compress($('#avatar')))
      break
    case 'tree':
      pine()
      break
    case 'pine':
      pine(n)
      break
    case 'type':
      if (draft.mode !== n) {
        draft.mode = n
        draft.photos = []
      }
      treePanel()
      break
    case 'theme':
      draft.theme = n
      treePanel()
      break
    case 'mark':
      mark = n
      treePanel()
      break
    case 'undo':
      draft.marks.pop()
      treePanel()
      break
    case 'fx':
      draft.fx = n
      treePanel()
      break
    case 'sticker':
      draft.sticker = n
      draft.photos = []
      treePanel()
      break
    case 'random':
      draft.fx = (draft.fx + 1 + Math.floor(Math.random() * 5)) % 6
      draft.sticker = Math.floor(Math.random() * stickers.length)
      treePanel()
      break
    case 'treePhotos': {
      const t = draft,
        files = await choose(t.mode === 2)
      if (!files.length) break
      let arr = []
      for (const file of files.slice(0, 18)) arr.push(await small(file))
      if (draft === t) {
        t.photos = arr
        treePanel()
      }
      break
    }
    case 'applyTree':
      checkOwner()
      if (draft.mode === 2 && !draft.photos.length) return notice('先添加几张照片')
      if (link) await sync('tree', { tree: draft })
      else {
        room.tree = draft
        save()
      }
      close()
      notice('圣诞树已摆回小屋')
      break
    case 'tv':
      tv()
      break
    case 'playVideo': {
      const [file] = await choose(false, 'video/*')
      if (!file) break
      const el = modal.querySelector('video')
      if (!el) break
      if (videoURL) URL.revokeObjectURL(videoURL)
      videoURL = URL.createObjectURL(file)
      el.src = videoURL
      el.hidden = false
      $('.countScreen').hidden = true
      try {
        await el.play()
      } catch {
        notice('浏览器无法播放此文件，请选择其他视频')
      }
      break
    }
    case 'clock':
      modal.querySelector('video').pause()
      modal.querySelector('video').hidden = true
      $('.countScreen').hidden = false
      break
    case 'party':
      checkOwner()
      if (link) await sync('party')
      else partyTime = Date.now() + 10000
      close()
      ui.home()
      break
    case 'invite':
      hide()
      invite()
      break
    case 'open':
      stand()
      await sync('open', {
        room: {
          owner: room.owner,
          name: room.name,
          tree: room.tree,
          wall: room.wall,
          floor: room.floor,
          items: active(),
        },
      })
      invite()
      break
    case 'copy': {
      const input = $('#url')
      input.select()
      try {
        await navigator.clipboard.writeText(input.value)
      } catch {
        if (!document.execCommand('copy')) return notice('链接已选中，请手动复制')
      }
      notice('邀请链接已复制')
      break
    }
    case 'end':
      await sync(guest() ? 'leave' : 'close')
      break
    case 'export':
      hide()
      pop(
        '拍摄纪念',
        list('frame', '构图与分享', '树前特写 · 四种画幅 · 图片与短片', 'TreePine') +
          list('shot', '拍张纪念照', '当前视角 · PNG 无界面原图', 'Camera') +
          list('movie', '录制 8 秒短片', '仅录制 3D 场景，不含界面、声音和本地影片', 'Video') +
          '<p>可先拖动和缩放镜头取景，再开始拍摄。分享前请确认照片已获同意。</p>',
      )
      break
    case 'shot':
      dismiss()
      shoot()
      break
    case 'movie':
      movie()
      break
  }
}
async function run(id, target) {
  try {
    await action(id, target)
  } catch (e) {
    notice(e.message || '操作失败，请重试', 4800)
  }
}
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-do]')
  if (!b) return
  if (b.disabled) return
  if (
    [
      'add',
      'open',
      'end',
      'join',
      'hang',
      'store',
      'restore',
      'applyTree',
      'call',
      'voice',
      'voiceLetter',
      'sendNote',
      'postTrace',
      'rekey',
      'kick',
    ].includes(b.dataset.do.split(':')[0])
  )
    b.disabled = true
  run(b.dataset.do, b).finally(() => (b.disabled = false))
})
modal.oncancel = (e) => {
  e.preventDefault()
  dismiss()
}
document.addEventListener('input', (e) => {
  const { id, value } = e.target,
    v = Number(value)
  if (id === 'size' || id === 'height') {
    if (!placement || committing) return
    if (id === 'height') detach(placement.item)
    placement.item[id === 'size' ? 's' : 'y'] = v
    draw()
  }
})
let draftEditor,
  output,
  previewUrl,
  voicePreview,
  voiceBusy = false,
  messages = [],
  effect = '',
  capsulePhoto = '',
  capsuleAudio = ''
function resetChat() {
  stopVoice()
  voiceBusy = false
  messages = []
  voicePreview = null
  $('#chat').hidden = true
  $('#chat').textContent = '聊天'
}
function paintChat() {
  const el = $('#log')
  if (!el) return
  el.innerHTML =
    messages
      .map(
        (m) =>
          '<article class="' +
          (m.by === person.id ? 'mine' : '') +
          '"><small>' +
          esc(m.name) +
          ' · ' +
          new Date(m.at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) +
          '</small>' +
          (m.voice
            ? '<audio controls preload="none" src="' + esc(m.voice) + '"></audio>'
            : '<div>' + esc(m.body) + '</div>') +
          '</article>',
      )
      .join('') || '<p>和身边的小动物打个招呼吧</p>'
  el.scrollTop = el.scrollHeight
}
function chat() {
  if (!link) return
  side(
    'chat',
    '炉边聊天',
    '<div id="log"></div><div class="chips">' +
      ['一起拍照吧', '快来这里', '圣诞快乐！'].map((s, i) => btn('phrase:' + i, s, 'chip')).join('') +
      '</div>' +
      row('<input id="say" maxlength="180" placeholder="说点什么…">', btn('send', '发送', 'good')) +
      '<label>声音</label><select id="effect" ' +
      (calling() || voiceBusy ? 'disabled' : '') +
      '><option value="">原声</option><option value="robot">机器人</option><option value="echo">雪山回声</option><option value="elf">颤音精灵</option></select>' +
      (calling()
        ? row(btn('mute', '静音切换'), btn('hangup', '退出通话', 'primary'))
        : row(btn('voice', voiceBusy ? '结束录音' : '录语音'), btn('call', '加入通话', 'good'))) +
      '<div id="voicePreview"></div><div id="peers"></div>' +
      (guest() ? btn('trace', '给屋主留一句话', 'soft full') : ''),
  )
  $('#effect').value = effect
  $('#effect').onchange = (e) => (effect = e.target.value)
  $('#say').onkeydown = (e) => {
    if (e.key === 'Enter' && !e.isComposing) run('send')
  }
  $('#chat').textContent = calling() ? '通话中' : '聊天'
  drawPeers()
  paintChat()
  if (voicePreview) previewNote()
}
function drawPeers() {
  const box = $('#peers')
  if (!box) return
  const active = people.filter((p) => p.call && p.id !== person.id)
  const ids = active.map((p) => p.id).join()
  if (box.dataset.ids === ids) return
  box.dataset.ids = ids
  box.innerHTML = active
    .map(
      (p) =>
        '<label>通话中 · ' +
        esc(p.name) +
        (calling()
          ? '<input data-audio="' + p.id + '" type="range" min="0" max="1" step=".05" value="1">'
          : '') +
        '</label>',
    )
    .join('')
  box.oninput = (e) => volume(e.target.dataset.audio, +e.target.value)
}
function previewNote() {
  if ($('#voicePreview'))
    $('#voicePreview').innerHTML =
      '<audio controls src="' +
      voicePreview +
      '"></audio>' +
      row(btn('sendNote', '发送语音', 'good'), btn('discard', '丢弃'))
}
function receiveChat(d) {
  $('#chat').hidden = false
  relay(person.id, d.people, d.signals || [], sync, notice)
  drawPeers()
  if (d.messages?.length) {
    messages = messages.concat(d.messages).slice(-40)
    paintChat()
    for (const m of d.messages) {
      if (m.by !== person.id && !$('#log')) $('#chat').textContent = '新消息'
      if (Date.now() - m.at > 7000) continue
      document.querySelectorAll('.speech').forEach((n) => {
        if (n.dataset.spot === m.by) n.remove()
      })
      const b = document.createElement('span')
      b.className = 'dot speech'
      b.dataset.spot = m.by
      b.textContent = m.voice ? '♫ 语音消息' : m.body
      $('#bubbles').append(b)
      setTimeout(() => b.remove(), 4300)
    }
  }
  if (!guest()) {
    const traces = (room.traces ||= [])
    for (const tr of d.traces || [])
      if (!traces.some((t) => t.by === tr.by && t.at === tr.at)) {
        room.traces = room.traces
          .filter((t) => t.by !== tr.by)
          .slice(-39)
          .concat(tr)
        save()
        spots()
      }
  }
}
function memory(title, src) {
  if (guest()) return
  const cv = document.createElement('canvas'),
    ratio = src.width / src.height
  cv.width = Math.round(780 * Math.min(1, ratio))
  cv.height = Math.round(cv.width / ratio)
  cv.getContext('2d').drawImage(src, 0, 0, cv.width, cv.height)
  room.album = [
    { title, at: Date.now(), src: cv.toDataURL('image/jpeg', 0.85) },
    ...(room.album || []),
  ].slice(0, 24)
  save()
}
function entries() {
  return [
    ...(room.album || []),
    ...active()
      .filter((i) => i.kind === 'photo' || i.kind === 'light')
      .map((i) => ({ src: i.src, title: i.signature || i.author, body: i.note })),
    ...(room.traces || []).map((t) => ({ title: t.name + ' 来过', body: t.body, at: t.at })),
  ].sort((a, b) => (b.at || 0) - (a.at || 0))
}
function album() {
  checkOwner()
  const all = entries()
  pop(
    '圣诞纪念册',
    row(btn('remember', '收录当前画面', 'good'), btn('poster', '导出长图'), btn('reel', '回忆短片')) +
      '<div class="album">' +
      all
        .map((i, j) =>
          btn(
            'memory:' + j,
            (i.src ? '<img src="' + i.src + '">' : '<strong>' + esc(i.body) + '</strong>') +
              '<small>' +
              esc(i.title) +
              '</small>',
            'memo',
          ),
        )
        .join('') +
      '</div>' +
      (!all.length ? '<p>拍下第一张小屋合影吧。</p>' : ''),
  )
}
async function reel() {
  if (recording) return
  const items = entries().slice(0, 8)
  if (!items.length) return notice('请先收录一张照片')
  const images = await Promise.all(
    items.map(async (i) => {
      if (!i.src) return null
      const img = new window.Image()
      img.src = i.src
      await img.decode()
      return img
    }),
  )
  if (!modal.open || !$('.album') || recording) return
  const cv = document.createElement('canvas')
  cv.width = 720
  cv.height = 1280
  const c = cv.getContext('2d'),
    start = performance.now(),
    name = room.name
  const duration = Math.max(5, items.length * 2)
  function paint() {
    const t = (performance.now() - start) / 1000
    const pos = Math.min(items.length - 0.001, (t / duration) * items.length),
      n = Math.floor(pos),
      f = pos - n
    const img = images[n],
      item = items[n]
    c.fillStyle = '#123831'
    c.fillRect(0, 0, 720, 1280)
    c.textAlign = 'center'
    c.fillStyle = '#fcd08d'
    c.font = 'italic 54px Georgia'
    c.fillText('Merry Christmas', 360, 157)
    c.save()
    c.translate(360, 655)
    c.rotate((n % 2 ? 1 : -1) * 0.04 * (1 - f))
    c.scale(0.94 + f * 0.06, 0.94 + f * 0.06)
    c.fillStyle = '#fff5dc'
    c.fillRect(-314, -403, 628, 806)
    c.fillStyle = '#703d27'
    if (img) {
      const s = Math.min(576 / img.width, 648 / img.height)
      c.drawImage(img, (-img.width * s) / 2, -42 - (img.height * s) / 2, img.width * s, img.height * s)
    } else {
      c.font = '32px sans-serif'
      ;(item.body || '')
        .match(/.{1,15}/gu)
        ?.forEach((line, j) => c.fillText(line, 0, -175 + j * 48, 560))
    }
    c.font = 'bold 35px sans-serif'
    c.fillText(item.title, 0, 350, 570)
    c.restore()
    c.fillStyle = '#fcf0ca'
    c.font = '30px sans-serif'
    c.fillText(name, 360, 1170, 640)
    for (let k = 0; k < 90; k++) {
      c.beginPath()
      c.arc(
        (k * 127 + Math.cos(t + k) * 22) % 720,
        (k * 89 + t * (21 + (k % 39))) % 1280,
        (k % 4) + 1,
        0,
        Math.PI * 2,
      )
      c.fill()
    }
    if (t < duration) requestAnimationFrame(paint)
  }
  paint()
  recording = record(
    cv,
    duration,
    (ok) => {
      recording = null
      if (!ok) notice('短片生成失败')
    },
    (blob) => result(blob, '圣诞纪念册.' + (blob.type.includes('mp4') ? 'mp4' : 'webm')),
  )
  notice('正在制作 ' + duration + ' 秒短片，请保持前台', duration * 1000)
}
async function poster() {
  const all = entries()
  if (!all.length) return notice('请先收录一张照片')
  const cv = document.createElement('canvas')
  cv.width = 1080
  cv.height = 330 + Math.ceil(Math.min(all.length, 24) / 2) * 470
  const c = cv.getContext('2d')
  c.fillStyle = '#163931'
  c.fillRect(0, 0, 1080, cv.height)
  c.fillStyle = '#ffdb91'
  c.textAlign = 'center'
  c.font = 'italic 62px Georgia'
  c.fillText('Merry Christmas', 540, 105)
  c.font = '32px sans-serif'
  c.fillText(room.name + '  ·  圣诞纪念册', 540, 180, 990)
  for (const [j, i] of all.slice(0, 24).entries()) {
    const x = 55 + (j % 2) * 496 + (j === all.length - 1 && j % 2 === 0 ? 248 : 0),
      y = 245 + Math.floor(j / 2) * 470
    c.fillStyle = '#fff4db'
    c.fillRect(x, y, 470, 440)
    c.fillStyle = '#78372a'
    if (i.src) {
      const img = new window.Image()
      img.src = i.src
      await img.decode()
      const s = Math.min(430 / img.width, 345 / img.height)
      c.drawImage(
        img,
        x + 235 - (img.width * s) / 2,
        y + 190 - (img.height * s) / 2,
        img.width * s,
        img.height * s,
      )
    } else {
      c.font = '26px sans-serif'
      ;(i.body || '')
        .match(/.{1,15}/gu)
        ?.forEach((line, n) => c.fillText(line, x + 235, y + 75 + n * 39, 420))
    }
    c.font = 'bold 27px sans-serif'
    c.fillText(i.title, x + 235, y + 403, 420)
  }
  cv.toBlob((blob) => result(blob, '圣诞纪念册.png'))
}
function letters() {
  checkOwner()
  pop(
    '圣诞时光胶囊',
    full('newLetter', '写给未来的我们', 'Mail') +
      (room.letters || [])
        .map((i, j) =>
          list(
            'letter:' + j,
            esc(i.title),
            new Date(i.time).toLocaleString() + (Date.now() >= i.time ? ' · 拆开' : ' · 封存中'),
            'Gift',
          ),
        )
        .join(''),
  )
}
function result(blob, name) {
  if (!blob) return notice('导出失败，请重试')
  pop(
    '保存与分享',
    '<div id="preview"></div>' +
      row(
        btn('downloadFile', '保存到本机', 'good', 'Download'),
        btn('shareFile', '系统分享', 'soft', 'Heart'),
      ),
  )
  output = new File([blob], name, { type: blob.type })
  previewUrl = URL.createObjectURL(blob)
  $('#preview').innerHTML = blob.type.startsWith('image')
    ? '<img class="preview" src="' + previewUrl + '">'
    : '<video controls playsinline loop class="preview" src="' + previewUrl + '"></video>'
  $('[data-do="shareFile"]').hidden = !navigator.canShare?.({ files: [output] })
}
function cameraMenu() {
  pop(
    '拍摄纪念',
    '<label>拍摄主体</label><select id="subject"><option>圣诞树正面</option><option>当前视角</option></select><label>画幅</label><select id="ratio"><option>9:16</option><option>3:4</option><option>1:1</option><option>16:9</option></select>' +
      row(
        btn('capture:photo', '拍照', 'good', 'Camera'),
        btn('capture:video', '录制 8 秒', 'primary', 'Video'),
      ),
  )
}
async function capture(kind) {
  if (recording) return
  const treeOnly = $('#subject').selectedIndex === 0
  const [w, h] = [
    [720, 1280],
    [810, 1080],
    [1080, 1080],
    [1280, 720],
  ][$('#ratio').selectedIndex]
  dismiss()
  if (treeOnly) ui.focus('tree', [-2.5, 2.67, -4.3], 7.6)
  const restore = ui.capture(w, h, treeOnly)
  recording = true
  const stop = () => {
    world.style.objectFit = ''
    restore()
    recording = null
    $('#hud').hidden = false
    panel.hidden = !view
    if (treeOnly && !draft) ui.home()
    if (draft) ui.closeup([-2.5, 2.72, -4.3])
  }
  world.style.objectFit = 'contain'
  $('#hud').hidden = panel.hidden = true
  try {
    await new Promise((r) => setTimeout(r, 680))
    if (world.width !== w || world.height !== h) throw Error('画面尚未就绪，请重试')
    const name = treeOnly ? '圣诞树' : '小屋'
    memory(name, world)
    if (kind === 'photo') {
      world.toBlob((blob) => result(blob, name + '.png'))
      stop()
    } else {
      notice('正在录制 8 秒短片', 8000)
      record(
        world,
        8,
        (ok) => {
          stop()
          if (!ok) notice('录制失败')
        },
        (blob) => result(blob, name + (blob.type.includes('mp4') ? '.mp4' : '.webm')),
      )
    }
  } catch (e) {
    stop()
    throw e
  }
}
async function imported(files) {
  const list = Array.from(files)
    .filter((f) => f.type.startsWith('image/'))
    .slice(0, 18)
  if (!list.length || recording || layoutOpen) return
  if (draft) {
    draft.mode = list.length === 1 ? 1 : 2
    draft.photos = await Promise.all(list.map(small))
    treePanel()
    return
  }
  if ($('#tvstyle')) {
    room.clock.image = await small(list[0])
    $('#tvstyle').value = '4'
    $('#tune').oninput()
    return
  }
  if ($('#avatar')) {
    data.portrait = draftEditor()
    save()
    editor(await readImage(list[0]))
    return
  }
  if (modal.open && modal.querySelector('[data-do="upload"]')) {
    for (const f of list.slice(0, 8)) await add('photo', { src: await small(f) })
    return
  }
  if (modal.open || (!panel.hidden && view !== 'look')) return
  pop(
    '导入 ' + list.length + ' 张照片',
    full('place:wall', '照片墙', 'Images') +
      full('place:tree', '照片树', 'TreePine') +
      full('place:avatar', '头像工坊', 'PenTool'),
  )
  incoming = list
}
let incoming = []

document.addEventListener('fullscreenchange', () => {
  const b = $('#landscape')
  b.lastChild.textContent = document.fullscreenElement ? '退出全屏' : '横屏'
})
document.addEventListener('dragover', (e) => e.preventDefault())
document.addEventListener('drop', (e) => {
  e.preventDefault()
  imported(e.dataTransfer.files).catch((e) => notice(e.message))
})
document.addEventListener('paste', (e) => {
  if (e.clipboardData.files.length) imported(e.clipboardData.files).catch((e) => notice(e.message))
})
async function start() {
  document.querySelectorAll('[data-i]').forEach((i) => (i.outerHTML = icon(i.dataset.i)))
  $('#dock').innerHTML = dock.map(([a, n, i]) => btn(a, n, '', i)).join('')
  try {
    db = await loadDB()
    data = await read(db)
    if (!location.hash.startsWith('#visit=')) save()
  } catch {
    data = initial()
    notice('无法访问本地存储，本次关闭后内容将丢失', 7000)
  }
  ui = sceneUI(world, sceneAct)
  local()
  controls()
  clock()
  setInterval(clock, 250)
  if (location.hash.startsWith('#visit=') && document.documentElement.dataset.cabinServer) {
    joining = location.hash.slice(7)
    profile(true)
  }
}
start().catch((e) => {
  console.error(e)
  notice('启动失败，请用启用了硬件加速的新版 Edge 或 Chrome 打开。' + e.message, 60000)
})
