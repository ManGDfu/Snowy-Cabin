import { artwork, colors, designs, categories } from './accessories.js'
import { clamp } from './state.js'
const angle = Math.PI / 180
const cache = new Map()
function sprite(p) {
  const key = p.type + '-' + p.hue
  if (!cache.has(key)) {
    const cv = artwork(p.type, p.hue)
    const pixels = cv.getContext('2d').getImageData(0, 0, 640, 640).data
    let left = 640,
      right = 0,
      top = 640,
      bottom = 0
    for (let y = 0; y < 640; y++)
      for (let x = 0; x < 640; x++) {
        if (pixels[(y * 640 + x) * 4 + 3] < 25) continue
        left = Math.min(x, left)
        right = Math.max(x, right)
        top = Math.min(y, top)
        bottom = Math.max(y, bottom)
      }
    cache.set(key, {
      cv,
      box: [left - 320, top - 320, right - left + 1, bottom - top + 1],
      thumb: cv.toDataURL(),
    })
    if (cache.size > 24) cache.delete(cache.keys().next().value)
  }
  return cache.get(key)
}
function rotated(x, y, r) {
  const c = Math.cos(r * angle),
    s = Math.sin(r * angle)
  return [x * c - y * s, x * s + y * c]
}
function hit(p, x, y) {
  const [u, v] = rotated((x - p.x) / p.s, (y - p.y) / p.s, -p.r)
  if (Math.abs(u) >= 320 || Math.abs(v) >= 320) return false
  return (
    sprite(p)
      .cv.getContext('2d')
      .getImageData(Math.floor(u + 320), Math.floor(v + 320), 1, 1).data[3] > 24
  )
}
export function editorHTML() {
  return `<div class="workarea">
 <div class="workspace">
  <div class="artboard"><canvas id="avatar" width="1024" height="1024" aria-label="头像预览，点选配饰后拖动"></canvas><canvas id="outlines" width="1024" height="1024"></canvas><button type="button" data-edit="remove" aria-label="删除所选配饰" class="partX" hidden>×</button></div>
  <div class="chips">${button('undo', 0, '撤销')}${button('redo', 0, '重做')}${button('lock', 0, '锁定')}${button('hide', 0, '隐藏')}${button('clone', 0, '复制')}<input type="color" id="tint" aria-label="自定义配饰颜色"></div>
 </div>
 <div class="inspector">
  <div id="kinds" class="controlrow">${categories.map((t, i) => button('tab', i, t)).join('')}</div>
  <div id="library"></div>
  <div class="controlrow"><strong>图层 <small id="count"></small></strong><div>${button('multi', 0, '多选')}${button('all', 0, '全选配饰')}</div></div>
  <div id="layerList"></div>
  <div class="controlrow tools">${button('back', 0, '下移一层')}${button('front', 0, '上移一层')}${button('reset', 0, '复位')}</div>
  <div id="palette" class="controlrow">${colors.map(([name, color], i) => `<button data-edit="color" data-value="${i}" title="${name}" aria-label="${name}" style="--ink-color:${color}"></button>`).join('')}</div>
  <div class="adjust"><label for="scale">缩放</label><input id="scale" type="range" min=".15" max="3" step=".01"><output id="percent"></output></div>
  <div class="adjust"><label for="rotate">旋转</label><input id="rotate" type="range" min="-180" max="180"><output id="degrees"></output></div>
 </div></div>`
}
function button(action, value, text, selected = false) {
  return `<button data-edit="${action}" data-value="${value}" aria-pressed="${selected}">${text}</button>`
}
function defaults(type) {
  const category = designs[type][1]
  return {
    x: 512,
    y: [270, 735, 795, 265][category],
    s: [1, 1, 0.69, 0.81][category],
    r: type === 0 ? -8 : 0,
  }
}
export function mountEditor(root, img, notice, saved) {
  const get = (sel) => root.querySelector(sel)
  const cv = get('#avatar'),
    c = cv.getContext('2d'),
    overlay = get('#outlines').getContext('2d')
  const base = { id: 0, x: 512, y: 512, r: 0, s: 1 }
  const parts = [],
    past = [],
    future = []
  const snapshot = () => JSON.stringify({ base, parts })
  function mark() {
    past.push(snapshot())
    if (past.length > 48) past.shift()
    future.length = 0
  }
  function restore(data) {
    Object.assign(base, { x: 512, y: 512, s: 1, r: 0 })
    parts.splice(0, parts.length, ...data.parts)
    selected = [parts.at(-1) || base]
    serial = Math.max(0, ...parts.map((p) => p.id))
    multi = false
    sync()
  }
  let selected = [base],
    multi = false,
    serial = 0,
    drag,
    origin,
    tab = 0
  function draw() {
    c.fillStyle = '#ffebd0'
    c.fillRect(0, 0, 1024, 1024)
    const del = get('.partX')
    del.hidden = true
    overlay.clearRect(0, 0, 1024, 1024)
    for (const p of [base, ...parts]) {
      if (p.hidden) continue
      c.save()
      c.translate(p.x, p.y)
      c.rotate(p.r * angle)
      c.scale(p.s, p.s)
      if (p === base) {
        const scale = Math.max(1024 / img.width, 1024 / img.height)
        c.drawImage(
          img,
          (-img.width * scale) / 2,
          (-img.height * scale) / 2,
          img.width * scale,
          img.height * scale,
        )
      } else {
        const {
          cv: art,
          box: [x, y, w, h],
        } = sprite(p)
        c.drawImage(art, -320, -320)
        if (selected.includes(p)) {
          overlay.save()
          overlay.translate(p.x, p.y)
          overlay.rotate(p.r * angle)
          const b = [x * p.s - 12, y * p.s - 12, w * p.s + 24, h * p.s + 24]
          overlay.strokeStyle = '#14392fb0'
          overlay.lineWidth = 7
          overlay.strokeRect(...b)
          overlay.strokeStyle = 'white'
          overlay.lineWidth = 4
          overlay.setLineDash([15, 8])
          overlay.strokeRect(...b)
          if (!selected.some((i) => i.locked)) {
            const [u, v] = rotated(b[0] + b[2], b[1], p.r)
            del.hidden = false
            del.style.left = clamp((u + p.x) / 10.24, 6, 94) + '%'
            del.style.top = clamp((v + p.y) / 10.24, 6, 94) + '%'
          }
          overlay.restore()
        }
      }
      c.restore()
    }
  }
  function library() {
    get('#kinds')
      .querySelectorAll('button')
      .forEach((b, i) => b.setAttribute('aria-pressed', i === tab))
    get('#library').innerHTML = designs
      .map(([name, category, hue], type) =>
        category === tab
          ? button('add', type, '<img alt="" src="' + sprite({ type, hue }).thumb + '">' + name)
          : '',
      )
      .join('')
  }
  function sliderValues() {
    get('#percent').textContent = Math.round(+get('#scale').value * 100) + '%'
    get('#degrees').textContent = get('#rotate').value + '°'
  }
  function sync() {
    const bg = selected.includes(base),
      one = selected.length === 1,
      p = selected[0]
    origin = selected.map((p) => ({ ...p }))
    get('#count').textContent = bg ? '底图' : selected.length + ' / ' + parts.length
    get('[data-edit="multi"]').setAttribute('aria-pressed', multi)
    get('[data-edit="all"]').disabled = !parts.length
    const list = get('#layerList'),
      offset = list.scrollLeft
    list.innerHTML = [base, ...parts]
      .map((part) =>
        button(
          'select',
          part.id,
          part === base
            ? '底图'
            : '<img alt="" src="' +
                sprite(part).thumb +
                '">' +
                (part.hidden ? '◌ ' : part.locked ? '🔒 ' : '') +
                designs[part.type][0] +
                ' ' +
                part.id,
          selected.includes(part),
        ),
      )
      .join('')
    list.scrollLeft = offset
    const active = list.querySelector('[data-value="' + selected.at(-1).id + '"]')
    if (
      active.offsetLeft < list.scrollLeft ||
      active.offsetLeft + active.offsetWidth > list.scrollLeft + list.clientWidth
    )
      list.scrollLeft = active.offsetLeft - list.clientWidth / 2 + active.offsetWidth / 2
    const locked = selected.some((p) => p.locked)
    get('#tint').disabled = bg || locked
    for (const key of ['hide', 'lock', 'clone']) get('[data-edit="' + key + '"]').disabled = bg
    get('[data-edit="lock"]').textContent = locked ? '解锁' : '锁定'
    get('[data-edit="hide"]').textContent = p.hidden ? '显示' : '隐藏'
    get('#scale').disabled = get('#rotate').disabled = bg || locked
    get('[data-edit=reset]').disabled = bg || locked
    get('#palette')
      .querySelectorAll('button')
      .forEach((b, i) => {
        b.disabled = bg || locked
        b.setAttribute('aria-pressed', !bg && selected.every((p) => p.hue === i))
      })
    get('[data-edit="remove"]').disabled = bg
    get('[data-edit="back"]').disabled = bg || !one || parts.indexOf(p) === 0
    get('[data-edit="front"]').disabled = bg || !one || parts.indexOf(p) === parts.length - 1
    get('#scale').value = one ? p.s : 1
    get('#rotate').value = one ? p.r : 0
    sliderValues()
    draw()
  }
  function select(p, more) {
    if (p === base || selected.includes(base) || !more) selected = [p]
    else if (!selected.includes(p)) selected.push(p)
    else if (selected.length > 1) selected = selected.filter((part) => part !== p)
    sync()
  }
  function add(type) {
    if (parts.length >= 15) {
      notice('最多可同时添加 15 件配饰，请先移除一件')
      return
    }
    const offset = (parts.filter((p) => p.type === type).length % 4) * 45
    const p = { ...defaults(type), type, hue: designs[type][2], id: ++serial }
    p.x += offset
    p.y += offset
    parts.push(p)
    select(p, multi)
  }
  root.querySelector('.workarea').onclick = (e) => {
    const b = e.target.closest('[data-edit]')
    if (!b) return
    const n = Number(b.dataset.value),
      p = selected[0]
    const op = b.dataset.edit
    if (['redo', 'undo'].includes(op)) {
      const [from, to] = op === 'undo' ? [past, future] : [future, past]
      if (from.length) {
        to.push(snapshot())
        restore(JSON.parse(from.pop()))
      }
      return
    }
    if (!['tab', 'select', 'multi', 'all'].includes(op)) {
      if (selected.some((p) => p.locked) && !['lock', 'hide', 'add'].includes(op))
        return notice('请先解锁图层')
      mark()
    }
    switch (op) {
      case 'lock': {
        const lock = !selected.some((p) => p.locked)
        selected.forEach((p) => (p.locked = lock))
        break
      }
      case 'hide': {
        const hide = !p.hidden
        selected.forEach((p) => (p.hidden = hide))
        break
      }
      case 'clone':
        if (parts.length + selected.length <= 15) {
          selected = selected.map((p) => ({ ...p, x: p.x + 25, id: ++serial }))
          parts.push(...selected)
        } else notice('最多 15 件配饰')
        break
      case 'tab':
        tab = n
        library()
        return
      case 'select':
        select(parts.find((p) => p.id === n) || base, multi || e.shiftKey)
        return
      case 'multi':
        multi = !multi
        if (!multi) selected = [selected.at(-1)]
        break
      case 'all':
        selected = [...parts]
        multi = true
        break
      case 'add':
        add(n)
        return
      case 'color':
        selected.forEach((p) => (p.hue = n))
        break
      case 'remove':
        for (let i = parts.length - 1; i >= 0; i--) if (selected.includes(parts[i])) parts.splice(i, 1)
        selected = [parts.at(-1) || base]
        break
      case 'reset':
        for (const part of selected)
          Object.assign(part, part === base ? { x: 512, y: 512, s: 1, r: 0 } : defaults(part.type))
        break
      case 'back':
      case 'front': {
        const i = parts.indexOf(p),
          to = i + (b.dataset.edit === 'front' ? 1 : -1)
        parts.splice(i, 1)
        parts.splice(to, 0, p)
        break
      }
    }
    sync()
  }
  // Group transforms are computed from a fixed snapshot so repeated slider
  // input doesn't compound rounding or erase the relative offsets.
  function adjust() {
    if (selected.includes(base)) return
    const scale = +get('#scale').value,
      rotation = +get('#rotate').value
    if (selected.length === 1) Object.assign(selected[0], { s: scale, r: rotation })
    else {
      const cx = origin.reduce((a, p) => a + p.x, 0) / origin.length,
        cy = origin.reduce((a, p) => a + p.y, 0) / origin.length
      const factor = clamp(
        scale,
        Math.max(...origin.map((p) => 0.15 / p.s)),
        Math.min(...origin.map((p) => 3 / p.s)),
      )
      get('#scale').value = factor
      origin.forEach((p, i) => {
        const [x, y] = rotated((p.x - cx) * factor, (p.y - cy) * factor, rotation)
        Object.assign(selected[i], {
          x: cx + x,
          y: cy + y,
          s: p.s * factor,
          r: ((p.r + rotation + 540) % 360) - 180,
        })
      })
    }
    sliderValues()
    draw()
  }
  for (const key of ['scale', 'rotate', 'tint']) {
    get('#' + key).onpointerdown = mark
    get('#' + key).onkeydown = mark
  }
  get('#tint').oninput = (e) => {
    selected.forEach((p) => (p.hue = e.target.value))
    sync()
  }
  get('#scale').oninput = get('#rotate').oninput = adjust
  function point(e) {
    const b = cv.getBoundingClientRect()
    return [((e.clientX - b.left) * 1024) / b.width, ((e.clientY - b.top) * 1024) / b.height]
  }
  cv.onpointerdown = (e) => {
    if (drag) return
    const [x, y] = point(e)
    const target = [...parts].reverse().find((p) => !p.hidden && hit(p, x, y))
    const more = multi || e.shiftKey
    if (!target) {
      select(base, false)
      return
    }
    const keep = selected.includes(target)
    if (!keep) select(target, more)
    if (selected.some((p) => p.locked || p.hidden)) return
    cv.setPointerCapture(e.pointerId)
    drag = {
      id: e.pointerId,
      x,
      y,
      coords: selected.map((p) => [p.x, p.y]),
      anchors: origin.map((p) => [p.x, p.y]),
      toggle: keep && target,
      moved: false,
      more,
    }
  }
  cv.onpointermove = (e) => {
    if (drag?.id !== e.pointerId) return
    const [x, y] = point(e)
    if (!drag.moved && Math.hypot(x - drag.x, y - drag.y) < 4) return
    if (!drag.moved) mark()
    drag.moved = true
    const dx = clamp(
      x - drag.x,
      -Math.max(...drag.coords.map((a) => a[0])) + 16,
      1008 - Math.min(...drag.coords.map((a) => a[0])),
    )
    const dy = clamp(
      y - drag.y,
      -Math.max(...drag.coords.map((a) => a[1])) + 16,
      1008 - Math.min(...drag.coords.map((a) => a[1])),
    )
    drag.coords.forEach(([a, b], i) => {
      selected[i].x = a + dx
      selected[i].y = b + dy
      origin[i].x = drag.anchors[i][0] + dx
      origin[i].y = drag.anchors[i][1] + dy
    })
    draw()
  }
  cv.onpointerup = cv.onpointercancel = (e) => {
    if (drag?.id !== e.pointerId) return
    if (!drag.moved && drag.toggle && e.type === 'pointerup') select(drag.toggle, drag.more)
    drag = null
  }
  let pinch
  const gesture = (e) => {
    const [a, b] = e.touches
    return [
      Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY),
      Math.atan2(b.clientY - a.clientY, b.clientX - a.clientX),
    ]
  }
  cv.ontouchstart = (e) => {
    if (selected.includes(base) || e.touches.length !== 2 || selected.some((p) => p.locked)) return
    drag = null
    mark()
    sync()
    pinch = [...gesture(e), +get('#scale').value, +get('#rotate').value]
  }
  cv.ontouchmove = (e) => {
    if (!pinch || e.touches.length !== 2) return
    e.preventDefault()
    const [d, a] = gesture(e)
    get('#scale').value = (d / pinch[0]) * pinch[2]
    get('#rotate').value = pinch[3] + (a - pinch[1]) / angle
    adjust()
  }
  cv.ontouchend = () => (pinch = null)
  library()
  if (saved) restore(saved)
  else add(0)
  return () => {
    const cv = document.createElement('canvas'),
      s = Math.min(1, 1600 / Math.max(img.width, img.height))
    cv.width = img.width * s
    cv.height = img.height * s
    cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height)
    return { ...JSON.parse(snapshot()), src: cv.toDataURL() }
  }
}
