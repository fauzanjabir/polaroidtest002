/**
 * Apply per-pixel color adjustments to imageData
 */
function adjustPixels(imageData, filter) {
  const { colorAdjust, colorShift } = filter
  const data = imageData.data
  const { brightness, contrast, saturation, warmth, fade } = colorAdjust
  const { r: rShift, g: gShift, b: bShift } = colorShift

  for (let i = 0; i < data.length; i += 4) {
    let r = data[i]
    let g = data[i + 1]
    let b = data[i + 2]

    // Brightness
    r *= brightness
    g *= brightness
    b *= brightness

    // Contrast: (value - 128) * contrast + 128
    r = (r - 128) * contrast + 128
    g = (g - 128) * contrast + 128
    b = (b - 128) * contrast + 128

    // Saturation via luminance
    const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b
    r = lum + (r - lum) * saturation
    g = lum + (g - lum) * saturation
    b = lum + (b - lum) * saturation

    // Warmth (shift red/blue balance)
    r += warmth
    b -= warmth * 0.5

    // Color shift per channel
    r += rShift
    g += gShift
    b += bShift

    // Fade (blend toward 200,200,200)
    if (fade > 0) {
      r = r + (200 - r) * fade
      g = g + (200 - g) * fade
      b = b + (200 - b) * fade
    }

    data[i] = Math.max(0, Math.min(255, r))
    data[i + 1] = Math.max(0, Math.min(255, g))
    data[i + 2] = Math.max(0, Math.min(255, b))
  }
  return imageData
}

/**
 * Add film grain noise
 */
export function addGrain(ctx, width, height, intensity) {
  if (intensity <= 0) return
  const imageData = ctx.getImageData(0, 0, width, height)
  const data = imageData.data
  for (let i = 0; i < data.length; i += 4) {
    const noise = (Math.random() - 0.5) * intensity * 80
    data[i] = Math.max(0, Math.min(255, data[i] + noise))
    data[i + 1] = Math.max(0, Math.min(255, data[i + 1] + noise))
    data[i + 2] = Math.max(0, Math.min(255, data[i + 2] + noise))
  }
  ctx.putImageData(imageData, 0, 0)
}

/**
 * Add radial vignette
 */
export function addVignette(ctx, width, height, intensity, color) {
  if (intensity <= 0) return
  const cx = width / 2
  const cy = height / 2
  const radius = Math.sqrt(cx * cx + cy * cy)
  const gradient = ctx.createRadialGradient(cx, cy, radius * 0.3, cx, cy, radius * 1.1)
  gradient.addColorStop(0, 'rgba(0,0,0,0)')
  gradient.addColorStop(1, hexToRgba(color || '#000000', intensity))
  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, width, height)
}

/**
 * Add fade/matte overlay
 */
export function addFade(ctx, width, height, amount) {
  if (amount <= 0) return
  ctx.fillStyle = `rgba(255, 255, 255, ${amount})`
  ctx.fillRect(0, 0, width, height)
}

/**
 * Add expired film artifacts (light leaks, streaks, dust)
 */
export function addArtifacts(ctx, width, height, chance) {
  if (chance <= 0 || Math.random() > chance * 2) return

  // Light leak — random colored streak
  const leakCount = Math.floor(Math.random() * 3) + 1
  for (let l = 0; l < leakCount; l++) {
    const x = Math.random() * width
    const y = Math.random() * height
    const spread = Math.random() * 200 + 100
    const colors = [
      'rgba(255, 80, 80, 0.15)',
      'rgba(255, 180, 40, 0.12)',
      'rgba(120, 80, 255, 0.1)',
      'rgba(255, 100, 180, 0.12)',
    ]
    const col = colors[Math.floor(Math.random() * colors.length)]
    const grad = ctx.createRadialGradient(x, y, 0, x, y, spread)
    grad.addColorStop(0, col)
    grad.addColorStop(1, 'rgba(0,0,0,0)')
    ctx.fillStyle = grad
    ctx.fillRect(0, 0, width, height)
  }

  // Dust spots
  if (Math.random() < 0.5) {
    const dustCount = Math.floor(Math.random() * 20) + 5
    for (let d = 0; d < dustCount; d++) {
      ctx.beginPath()
      const dx = Math.random() * width
      const dy = Math.random() * height
      const dr = Math.random() * 2.5 + 0.5
      ctx.arc(dx, dy, dr, 0, Math.PI * 2)
      ctx.fillStyle = `rgba(0, 0, 0, ${Math.random() * 0.6 + 0.2})`
      ctx.fill()
    }
  }

  // Horizontal streak
  if (Math.random() < 0.3) {
    const sy = Math.random() * height
    const sg = ctx.createLinearGradient(0, sy, width, sy)
    sg.addColorStop(0, 'rgba(255,200,100,0)')
    sg.addColorStop(0.4, 'rgba(255,200,100,0.08)')
    sg.addColorStop(0.6, 'rgba(255,200,100,0.08)')
    sg.addColorStop(1, 'rgba(255,200,100,0)')
    ctx.fillStyle = sg
    const thickness = Math.random() * 40 + 10
    ctx.fillRect(0, sy - thickness / 2, width, thickness)
  }
}

/**
 * Apply full filter pipeline to a source canvas, return new canvas
 */
export function applyFilter(sourceCanvas, filter) {
  const w = sourceCanvas.width
  const h = sourceCanvas.height
  const dest = document.createElement('canvas')
  dest.width = w
  dest.height = h
  const ctx = dest.getContext('2d')
  ctx.drawImage(sourceCanvas, 0, 0)

  // Pixel-level color adjustments
  const imageData = ctx.getImageData(0, 0, w, h)
  adjustPixels(imageData, filter)
  ctx.putImageData(imageData, 0, 0)

  // Fade overlay
  addFade(ctx, w, h, filter.colorAdjust.fade)

  // Artifacts (expired film)
  addArtifacts(ctx, w, h, filter.artifactChance)

  // Grain
  addGrain(ctx, w, h, filter.grain)

  // Vignette (on top)
  addVignette(ctx, w, h, filter.vignette, filter.vignetteColor)

  return dest
}

/**
 * Render the final polaroid including frame, caption, metadata
 * Returns a dataURL (jpeg, quality 0.92)
 */
export async function renderFinalPolaroid(photoCanvas, filter, caption, rotation) {
  const TOTAL_W = 900
  const TOTAL_H = 1100
  const PHOTO_W = 900
  const PHOTO_H = 780
  const BORDER_BOTTOM = 320

  const canvas = document.createElement('canvas')
  canvas.width = TOTAL_W
  canvas.height = TOTAL_H
  const ctx = canvas.getContext('2d')

  // White polaroid background with subtle texture
  ctx.fillStyle = '#fdfcf8'
  ctx.fillRect(0, 0, TOTAL_W, TOTAL_H)

  // Subtle paper texture gradient
  const paperGrad = ctx.createLinearGradient(0, 0, TOTAL_W, TOTAL_H)
  paperGrad.addColorStop(0, 'rgba(255,255,240,0.3)')
  paperGrad.addColorStop(0.5, 'rgba(245,240,228,0.1)')
  paperGrad.addColorStop(1, 'rgba(235,230,218,0.3)')
  ctx.fillStyle = paperGrad
  ctx.fillRect(0, 0, TOTAL_W, TOTAL_H)

  // Draw filtered photo
  const filteredCanvas = applyFilter(photoCanvas, filter)
  ctx.drawImage(filteredCanvas, 0, 0, PHOTO_W, PHOTO_H)

  // Thin inner border for photo
  ctx.strokeStyle = 'rgba(0,0,0,0.06)'
  ctx.lineWidth = 2
  ctx.strokeRect(1, 1, PHOTO_W - 2, PHOTO_H - 2)

  // Caption area (below photo)
  // Subtle line separator
  ctx.strokeStyle = 'rgba(0,0,0,0.08)'
  ctx.lineWidth = 1
  ctx.beginPath()
  ctx.moveTo(60, PHOTO_H + 20)
  ctx.lineTo(TOTAL_W - 60, PHOTO_H + 20)
  ctx.stroke()

  // Caption text
  ctx.fillStyle = '#2a2a2a'
  ctx.font = `italic ${caption ? '52px' : '38px'} 'Dancing Script', cursive`
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  const captionY = PHOTO_H + BORDER_BOTTOM / 2 - 20
  if (caption && caption.trim()) {
    // Handle multi-line wrapping
    const words = caption.split(' ')
    const maxWidth = TOTAL_W - 120
    let line = ''
    const lines = []
    for (const word of words) {
      const testLine = line + (line ? ' ' : '') + word
      if (ctx.measureText(testLine).width > maxWidth && line) {
        lines.push(line)
        line = word
      } else {
        line = testLine
      }
    }
    lines.push(line)
    const lineHeight = 60
    const startY = captionY - ((lines.length - 1) * lineHeight) / 2
    lines.forEach((l, i) => {
      ctx.fillText(l, TOTAL_W / 2, startY + i * lineHeight)
    })
  } else {
    ctx.fillStyle = 'rgba(0,0,0,0.12)'
    ctx.font = 'italic 34px "Dancing Script", cursive'
    ctx.fillText('write something here...', TOTAL_W / 2, captionY)
  }

  // Metadata: date + filter name
  const now = new Date()
  const dateStr = now.toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' })
  ctx.fillStyle = 'rgba(0,0,0,0.2)'
  ctx.font = '22px "Space Mono", monospace'
  ctx.textAlign = 'right'
  ctx.textBaseline = 'bottom'
  ctx.fillText(`${dateStr} · ${filter.name}`, TOTAL_W - 40, TOTAL_H - 24)

  // Small decorative dot in bottom left
  ctx.fillStyle = 'rgba(0,0,0,0.1)'
  ctx.beginPath()
  ctx.arc(40, TOTAL_H - 40, 8, 0, Math.PI * 2)
  ctx.fill()

  return canvas.toDataURL('image/jpeg', 0.92)
}

// ---- Helpers ----
function hexToRgba(hex, alpha) {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex)
  if (!result) return `rgba(0,0,0,${alpha})`
  return `rgba(${parseInt(result[1], 16)}, ${parseInt(result[2], 16)}, ${parseInt(result[3], 16)}, ${alpha})`
}
