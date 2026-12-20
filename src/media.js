import { canvas, drawCover } from './art.js'
export function choose(multiple = false, accept = 'image/*') {
  return new Promise((resolve) => {
    const f = document.createElement('input')
    f.type = 'file'
    f.multiple = multiple
    f.accept = accept
    f.onchange = () => resolve([...f.files])
    f.oncancel = () => resolve([])
    f.click()
  })
}
export async function readImage(file) {
  const img = new Image(),
    url = URL.createObjectURL(file)
  try {
    img.src = url
    await img.decode()
    return img
  } finally {
    URL.revokeObjectURL(url)
  }
}
export async function small(file) {
  return compress(await readImage(file))
}
export const compress = (img) =>
  canvas(512, 512, (c) => {
    c.fillStyle = '#ffecd4'
    c.fillRect(0, 0, 512, 512)
    drawCover(c, img, 0, 0, 512, 512)
  }).toDataURL('image/jpeg', 0.83)
export function download(url, name) {
  const a = document.createElement('a')
  a.href = url
  a.download = '雪夜小屋-' + name
  a.click()
}
export function record(canvas, seconds, onDone, preview) {
  const type = ['video/mp4;codecs=avc1.42E01E', 'video/webm;codecs=vp9', 'video/webm', 'video/mp4'].find(
    (t) => window.MediaRecorder?.isTypeSupported(t),
  )
  if (!type || !canvas.captureStream) throw Error('当前浏览器不支持视频录制，请使用新版 Edge 或 Chrome')
  const stream = canvas.captureStream(25),
    chunks = []
  const recorder = new MediaRecorder(stream, { mimeType: type, videoBitsPerSecond: 6500000 })
  const stop = () => {
    if (recorder.state !== 'inactive') recorder.stop()
  }
  recorder.ondataavailable = (e) => {
    if (e.data.size) chunks.push(e.data)
  }
  recorder.onstop = () => {
    stream.getTracks().forEach((t) => t.stop())
    if (!chunks.length) {
      onDone(false)
      return
    }
    const blob = new Blob(chunks, { type: type.split(';')[0] })
    if (preview) {
      preview(blob)
      onDone(true)
      return
    }
    const url = URL.createObjectURL(blob)
    download(url, '雪夜.' + (type.includes('mp4') ? 'mp4' : 'webm'))
    setTimeout(() => URL.revokeObjectURL(url), 60000)
    onDone(true)
  }
  recorder.start()
  setTimeout(stop, seconds * 1000)
  return stop
}
