import 'tracking/build/tracking-min.js'
import 'tracking/build/data/face-min.js'
import { canvas } from './art.js'

export function cutout(img, done) {
  const size = 320,
    scale = size / Math.max(img.width, img.height),
    w = Math.round(img.width * scale),
    h = Math.round(img.height * scale)
  const mini = canvas(w, h, (c) => c.drawImage(img, 0, 0, w, h))
  const api = window.tracking.ViolaJones
  const faces = api
    .detect(
      mini.getContext('2d').getImageData(0, 0, w, h).data,
      w,
      h,
      1,
      1.23,
      1.4,
      0.1,
      api.classifiers.face,
    )
    .sort((a, b) => b.width - a.width)
    .slice(0, 18)
  const cv = document.querySelector('#cut'),
    ctx = cv.getContext('2d', { willReadFrequently: true })
  const radius = document.querySelector('#diameter'),
    tool = document.querySelector('#brush')
  let x = w / 2,
    y = h / 2,
    drag,
    round = true,
    remove = false,
    strokes = []
  function render() {
    const size = +radius.value
    ctx.clearRect(0, 0, 360, 360)
    ctx.save()
    if (round) {
      ctx.beginPath()
      ctx.ellipse(180, 180, 162, 178, 0, 0, Math.PI * 2)
      ctx.clip()
    }
    ctx.drawImage(
      img,
      180 - (x * 360) / size,
      180 - (y * 360) / size,
      (w * 360) / size,
      (h * 360) / size,
    )
    ctx.restore()
    if (remove) eraseEdges(ctx, +document.querySelector('#tolerance').value)

    for (const [px, py, restore] of strokes) {
      ctx.save()
      ctx.beginPath()
      ctx.arc(px, py, 13, 0, Math.PI * 2)
      ctx.clip()
      if (restore)
        ctx.drawImage(
          img,
          180 - (x * 360) / size,
          180 - (y * 360) / size,
          (w * 360) / size,
          (h * 360) / size,
        )
      else ctx.clearRect(0, 0, 360, 360)
      ctx.restore()
    }
  }
  function pick(f) {
    x = f ? f.x + f.width / 2 : w / 2
    y = f ? f.y + 0.4 * f.height : h / 2
    radius.value = f ? f.width * 1.54 : Math.min(w, h)
    strokes = []
    round = !!f
    remove = false
    render()
  }
  const list = document.querySelector('#faces')
  list.textContent = faces.length ? '候选头像  ' : '可拖动取景，或选用去底'
  for (const [i, f] of faces.entries()) {
    const b = document.createElement('button')
    b.className = 'chip'
    b.textContent = i + 1
    b.onclick = () => pick(f)
    list.append(b)
  }
  pick(faces[0])
  radius.oninput = () => {
    strokes = []
    render()
  }
  document.querySelector('#tolerance').oninput = () => {
    remove = true
    round = false
    render()
  }
  document.querySelector('#shape').onclick = () => {
    round = !round
    remove = false
    render()
  }
  document.querySelector('#isolate').onclick = () => {
    remove = !remove
    round = false
    render()
  }
  document.querySelector('#correct').onclick = () => {
    strokes.pop()
    render()
  }
  cv.onpointerdown = (e) => {
    cv.setPointerCapture(e.pointerId)
    drag = [e.clientX, e.clientY, x, y]
    cv.onpointermove(e)
  }
  cv.onpointermove = (e) => {
    if (!drag) return
    const b = cv.getBoundingClientRect()
    if (tool.value === 'move') {
      x = drag[2] - ((e.clientX - drag[0]) * radius.value) / b.width
      y = drag[3] - ((e.clientY - drag[1]) * radius.value) / b.height
    } else
      strokes.push([
        ((e.clientX - b.left) * 360) / b.width,
        ((e.clientY - b.top) * 360) / b.height,
        tool.value === 'recover',
      ])
    render()
  }
  cv.onlostpointercapture = () => (drag = null)
  document.querySelector('#take').onclick = () => done([cv.toDataURL()])
  document.querySelector('#every').hidden = faces.length < 2
  document.querySelector('#every').onclick = () =>
    done(
      faces.map((f) => {
        pick(f)
        return cv.toDataURL()
      }),
    )
}
// Only remove similar colours connected to the image border.
function eraseEdges(ctx, tolerance) {
  const im = ctx.getImageData(0, 0, 360, 360),
    a = im.data
  const seen = new Uint8Array(360 * 360)
  for (const seed of [
    0,
    359,
    360 * 359,
    360 * 360 - 1,
    180,
    360 * 180,
    360 * 181 - 1,
    360 * 359 + 180,
  ]) {
    const q = [seed],
      s = seed * 4
    while (q.length) {
      const k = q.pop(),
        j = k * 4
      if (
        seen[k] ||
        Math.abs(a[j] - a[s]) + Math.abs(a[j + 1] - a[s + 1]) + Math.abs(a[j + 2] - a[s + 2]) > tolerance
      )
        continue
      seen[k] = 1
      a[j + 3] = 0
      if (k % 360) q.push(k - 1)
      if (k % 360 < 359) q.push(k + 1)
      if (k >= 360) q.push(k - 360)
      if (k < 360 * 359) q.push(k + 360)
    }
  }
  ctx.putImageData(im, 0, 0)
}
