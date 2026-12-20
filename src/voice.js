// Room audio is opt-in. Signalling stays on the same cabin server.
let source,
  context,
  stream,
  recorder,
  epoch = 0,
  timer
const peers = new Map()
export const calling = () => !!stream && !recorder
export function mute() {
  if (!source) return false
  const track = source.getAudioTracks()[0]
  track.enabled = !track.enabled
  return !track.enabled
}
function closePeer(id) {
  const p = peers.get(id)
  if (!p) return
  p.audio.pause()
  p.audio.srcObject = null
  p.pc.close()
  peers.delete(id)
}
export function stopVoice() {
  epoch++
  clearTimeout(timer)
  for (const id of peers.keys()) closePeer(id)
  if (recorder?.state === 'recording') {
    recorder.onstop = null
    recorder.stop()
  }
  for (const s of [stream, source]) s?.getTracks().forEach((t) => t.stop())
  context?.close()
  source = context = stream = recorder = null
}
async function begin(effect) {
  if (!navigator.mediaDevices?.getUserMedia) throw Error('麦克风需本机 localhost 或受信任的 HTTPS 地址')
  if (source) throw Error('请先结束当前语音')
  const n = ++epoch
  const raw = await navigator.mediaDevices.getUserMedia({
    audio: { echoCancellation: true, noiseSuppression: true },
  })
  if (n !== epoch) {
    raw.getTracks().forEach((t) => t.stop())
    throw Error('已取消')
  }
  source = raw
  if (!effect) return (stream = source)
  const ctx = (context = new AudioContext())
  await ctx.resume()
  if (n !== epoch) throw Error('已取消')
  const input = ctx.createMediaStreamSource(source),
    out = ctx.createMediaStreamDestination()
  if (effect === 'echo') {
    input.connect(out)
    for (const d of [0.13, 0.26, 0.39]) {
      const delay = ctx.createDelay(),
        gain = ctx.createGain()
      delay.delayTime.value = d
      gain.gain.value = 0.07 / d
      input.connect(delay).connect(gain).connect(out)
    }
  } else {
    const g = ctx.createGain(),
      o = ctx.createOscillator(),
      depth = ctx.createGain()
    g.gain.value = 0.48
    depth.gain.value = 0.5
    o.frequency.value = effect === 'robot' ? 55 : 9
    o.connect(depth).connect(g.gain)
    o.start()
    input.connect(g).connect(out)
  }
  return (stream = out.stream)
}
export async function voiceNote(effect, done) {
  if (!window.MediaRecorder) throw Error('浏览器不支持录音')
  const s = await begin(effect)
  const chunks = []
  const current = (recorder = new MediaRecorder(s, { audioBitsPerSecond: 48000 }))
  recorder.ondataavailable = (e) => chunks.push(e.data)
  recorder.onstop = () => {
    if (recorder !== current) return
    const type = current.mimeType.split(';')[0]
    const blob = new Blob(chunks, { type })
    stopVoice()
    const reader = new FileReader()
    const version = epoch
    reader.onload = () => {
      if (version === epoch) done(reader.result)
    }
    reader.readAsDataURL(blob)
  }
  recorder.start()
  timer = setTimeout(endNote, 12000)
}
export function endNote() {
  if (recorder?.state === 'recording') recorder.stop()
}
export async function startCall(effect) {
  if (!window.RTCPeerConnection) throw Error('当前浏览器不支持语音通话')
  await begin(effect)
}
export function volume(id, value) {
  const peer = peers.get(id)
  if (peer) peer.audio.volume = value
}
export function relay(me, people, signals, send, notice) {
  if (!calling()) return
  const others = people.filter((p) => p.id !== me && p.call)
  for (const id of peers.keys()) if (!others.some((p) => p.id === id)) closePeer(id)
  for (const { id } of others) {
    if (peers.has(id)) continue
    const pc = new RTCPeerConnection({ iceServers: [] }),
      audio = new Audio()
    peers.set(id, { pc, audio })
    for (const track of stream.getAudioTracks()) pc.addTrack(track, stream)
    pc.ontrack = (e) => {
      audio.srcObject = e.streams[0]
      audio.play().catch(() => notice('请允许浏览器播放声音'))
    }
    pc.onicecandidate = (e) => {
      if (!e.candidate && pc.localDescription && peers.get(id)?.pc === pc)
        send('signal', { to: id, sdp: pc.localDescription.toJSON() }).catch((e) => notice(e.message))
    }
    pc.onconnectionstatechange = () => {
      if (pc.connectionState === 'failed') {
        closePeer(id)
        notice('语音未连通，请检查网络')
      }
    }
    if (me < id) pc.setLocalDescription().catch((e) => notice(e.message))
  }
  for (const { by, sdp } of signals) {
    const pc = peers.get(by)?.pc
    if (!pc) continue
    pc.setRemoteDescription(sdp)
      .then(() => {
        if (sdp.type === 'offer') return pc.setLocalDescription()
      })
      .catch((e) => notice(e.message))
  }
}
window.addEventListener('pagehide', stopVoice)
