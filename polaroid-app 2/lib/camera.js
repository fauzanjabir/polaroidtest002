export async function startCamera(videoElement, facingMode = 'user') {
  const stream = await navigator.mediaDevices.getUserMedia({
    video: { facingMode, width: { ideal: 1280 }, height: { ideal: 960 } },
    audio: false,
  })
  if (videoElement) {
    videoElement.srcObject = stream
    videoElement.muted = true
    videoElement.playsInline = true
    await new Promise((resolve) => {
      videoElement.onloadedmetadata = () => { videoElement.play().catch(() => {}); resolve() }
      setTimeout(resolve, 3000)
    })
  }
  return stream
}

export function stopCamera(stream) {
  if (!stream) return
  stream.getTracks().forEach(t => t.stop())
}

export function captureFrame(videoElement) {
  const canvas = document.createElement('canvas')
  const w = videoElement.videoWidth || 640
  const h = videoElement.videoHeight || 480
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d')
  ctx.save()
  ctx.scale(-1, 1)
  ctx.drawImage(videoElement, -w, 0, w, h)
  ctx.restore()
  return canvas
}

export function playShutterSound() {
  try {
    const AudioContext = window.AudioContext || window.webkitAudioContext
    if (!AudioContext) return
    const ctx = new AudioContext()
    const bufferSize = Math.floor(ctx.sampleRate * 0.08)
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate)
    const data = buffer.getChannelData(0)
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.15))
    }
    const noise = ctx.createBufferSource()
    noise.buffer = buffer
    const bp = ctx.createBiquadFilter()
    bp.type = 'bandpass'; bp.frequency.value = 2800; bp.Q.value = 0.8
    const gain = ctx.createGain()
    gain.gain.setValueAtTime(0, ctx.currentTime)
    gain.gain.linearRampToValueAtTime(0.8, ctx.currentTime + 0.003)
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.08)
    noise.connect(bp); bp.connect(gain); gain.connect(ctx.destination)
    noise.start(); noise.stop(ctx.currentTime + 0.1)
    const osc = ctx.createOscillator()
    osc.frequency.setValueAtTime(180, ctx.currentTime)
    osc.frequency.exponentialRampToValueAtTime(60, ctx.currentTime + 0.06)
    const oscGain = ctx.createGain()
    oscGain.gain.setValueAtTime(0.4, ctx.currentTime)
    oscGain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.06)
    osc.connect(oscGain); oscGain.connect(ctx.destination)
    osc.start(); osc.stop(ctx.currentTime + 0.07)
    setTimeout(() => ctx.close(), 300)
  } catch (e) { console.warn('Audio error:', e) }
}
