import { clamp } from './state.js'
export function crop(img, done) {
  const cv = document.querySelector('#cut'),
    c = cv.getContext('2d'),
    zoom = document.querySelector('#diameter'),
    tabs = document.querySelector('#shapes')
  let x = 0,
    y = 0,
    shape = 0,
    drag
  const masks = ['正方形', '圆形', '五角星', '爱心', '圆角', '菱形', '圣诞树', '花朵']
  function render() {
    c.clearRect(0, 0, 360, 360)
    c.save()
    c.translate(180, 180)
    const path = new Path2D()
    switch (shape) {
      case 0:
        path.rect(-180, -180, 360, 360)
        break
      case 1:
        path.arc(0, 0, 180, 0, Math.PI * 2)
        break
      case 2:
      case 5:
      case 7: {
        const n = [4, 10, 180][shape === 2 ? 1 : shape === 5 ? 0 : 2]
        for (let i = 0; i < n; i++) {
          const a = (i * 2 * Math.PI) / n,
            r = shape === 2 && i % 2 ? 92 : shape === 7 ? 160 + 19 * Math.cos(8 * a) : 179
          path.lineTo(Math.sin(a) * r, -Math.cos(a) * r)
        }
        break
      }
      case 3:
        path.addPath(new Path2D('M0 168 C -335 -58 -102 -239 0 -109 C102 -239 335 -58 0 168Z'))
        break
      case 4:
        path.roundRect(-180, -180, 360, 360, 66)
        break
      case 6:
        path.addPath(
          new Path2D(
            'M0 -180 L110 -52 H67 L146 42 H96 L176 134 H35 V180 H-35 V134 H-176 L-96 42 H-146 L-67 -52 H-110 Z',
          ),
        )
    }
    path.closePath()
    c.clip(path)
    const ratio = (360 / Math.min(img.width, img.height)) * zoom.value,
      w = img.width * ratio,
      h = img.height * ratio
    x = clamp(x, 180 - w / 2, w / 2 - 180)
    y = clamp(y, 180 - h / 2, h / 2 - 180)
    c.drawImage(img, x - w / 2, y - h / 2, w, h)
    c.restore()
    Array.from(tabs.children).forEach((b, i) => b.classList.toggle('chosen', i === shape))
  }
  masks.forEach((name, i) => {
    const b = document.createElement('button')
    b.textContent = name
    b.className = 'chip'
    b.onclick = () => {
      shape = i
      render()
    }
    tabs.append(b)
  })
  cv.onpointerdown = (e) => {
    cv.setPointerCapture(e.pointerId)
    drag = { x, y, a: e.clientX, b: e.clientY }
  }
  cv.onpointermove = (e) => {
    if (!cv.hasPointerCapture(e.pointerId)) return
    const k = 360 / cv.clientWidth
    x = drag.x + (e.clientX - drag.a) * k
    y = drag.y + (e.clientY - drag.b) * k
    render()
  }
  zoom.oninput = render
  document.querySelector('#recenter').onclick = () => {
    x = y = 0
    zoom.value = 1
    render()
  }
  document.querySelector('#take').onclick = () => done([cv.toDataURL()])
  render()
}
