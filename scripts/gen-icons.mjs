import { deflateSync } from 'node:zlib'
import { writeFileSync, mkdirSync } from 'node:fs'
import { Buffer } from 'node:buffer'

// ---- Minimal PNG encoder (RGBA, no deps) ----
function crc32(buf) {
  let c = ~0
  for (let i = 0; i < buf.length; i++) {
    c ^= buf[i]
    for (let k = 0; k < 8; k++) c = c & 1 ? (c >>> 1) ^ 0xedb88320 : c >>> 1
  }
  return ~c >>> 0
}
function chunk(type, data) {
  const len = Buffer.alloc(4)
  len.writeUInt32BE(data.length, 0)
  const typeBuf = Buffer.from(type, 'ascii')
  const body = Buffer.concat([typeBuf, data])
  const crc = Buffer.alloc(4)
  crc.writeUInt32BE(crc32(body), 0)
  return Buffer.concat([len, body, crc])
}
function encodePNG(width, height, rgba) {
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])
  const ihdr = Buffer.alloc(13)
  ihdr.writeUInt32BE(width, 0)
  ihdr.writeUInt32BE(height, 4)
  ihdr[8] = 8 // bit depth
  ihdr[9] = 6 // RGBA
  // rest 0
  // add filter byte (0) per row
  const stride = width * 4
  const raw = Buffer.alloc((stride + 1) * height)
  for (let y = 0; y < height; y++) {
    raw[y * (stride + 1)] = 0
    rgba.copy(raw, y * (stride + 1) + 1, y * stride, y * stride + stride)
  }
  const idat = deflateSync(raw)
  return Buffer.concat([
    sig,
    chunk('IHDR', ihdr),
    chunk('IDAT', idat),
    chunk('IEND', Buffer.alloc(0)),
  ])
}

function hex(c) {
  return [
    parseInt(c.slice(1, 3), 16),
    parseInt(c.slice(3, 5), 16),
    parseInt(c.slice(5, 7), 16),
  ]
}

// Draw the DukaanBook icon into an RGBA buffer
function drawIcon(size, maskable) {
  const buf = Buffer.alloc(size * size * 4)
  const bg = hex('#0f172a')
  const panel = hex('#1e293b')
  const blue = hex('#38bdf8')
  const green = hex('#22c55e')
  const orange = hex('#f97316')

  const set = (x, y, [r, g, b], a = 255) => {
    if (x < 0 || y < 0 || x >= size || y >= size) return
    const i = (y * size + x) * 4
    buf[i] = r
    buf[i + 1] = g
    buf[i + 2] = b
    buf[i + 3] = a
  }

  // Background fill
  const radius = maskable ? 0 : size * 0.22
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      // rounded corners (transparent outside on non-maskable)
      let inside = true
      if (radius > 0) {
        const cx = Math.min(x, size - 1 - x)
        const cy = Math.min(y, size - 1 - y)
        if (cx < radius && cy < radius) {
          const dx = radius - cx
          const dy = radius - cy
          if (dx * dx + dy * dy > radius * radius) inside = false
        }
      }
      if (inside) set(x, y, bg, 255)
      else set(x, y, bg, 0)
    }
  }

  // Inner panel (the "book/card")
  const m = maskable ? size * 0.28 : size * 0.2
  const px0 = Math.round(m)
  const px1 = Math.round(size - m)
  const py0 = Math.round(m * 1.05)
  const py1 = Math.round(size - m * 1.05)
  for (let y = py0; y < py1; y++) {
    for (let x = px0; x < px1; x++) {
      set(x, y, panel, 255)
    }
  }

  // Bar chart inside panel
  const innerW = px1 - px0
  const innerH = py1 - py0
  const barColors = [green, orange, blue]
  const heights = [0.45, 0.7, 1.0]
  const gap = innerW * 0.08
  const barW = (innerW - gap * 4) / 3
  const baseY = py1 - innerH * 0.18
  for (let b = 0; b < 3; b++) {
    const bx0 = Math.round(px0 + gap + b * (barW + gap))
    const bx1 = Math.round(bx0 + barW)
    const bh = innerH * 0.62 * heights[b]
    const by0 = Math.round(baseY - bh)
    for (let y = by0; y < baseY; y++) {
      for (let x = bx0; x < bx1; x++) {
        set(x, y, barColors[b], 255)
      }
    }
  }

  return buf
}

const outDir = new URL('../public/icons/', import.meta.url)
mkdirSync(outDir, { recursive: true })

const targets = [
  { name: 'icon-192.png', size: 192, maskable: false },
  { name: 'icon-512.png', size: 512, maskable: false },
  { name: 'icon-512-maskable.png', size: 512, maskable: true },
]

for (const t of targets) {
  const rgba = drawIcon(t.size, t.maskable)
  const png = encodePNG(t.size, t.size, rgba)
  writeFileSync(new URL(t.name, outDir), png)
  console.log('wrote', t.name, png.length, 'bytes')
}

// favicon.ico — embed a 32x32 PNG inside a minimal ICO container
function makeIco() {
  const size = 32
  const rgba = drawIcon(size, false)
  const png = encodePNG(size, size, rgba)
  const header = Buffer.alloc(6)
  header.writeUInt16LE(0, 0) // reserved
  header.writeUInt16LE(1, 2) // type icon
  header.writeUInt16LE(1, 4) // count
  const entry = Buffer.alloc(16)
  entry[0] = size // width
  entry[1] = size // height
  entry[2] = 0 // colors
  entry[3] = 0 // reserved
  entry.writeUInt16LE(1, 4) // planes
  entry.writeUInt16LE(32, 6) // bpp
  entry.writeUInt32LE(png.length, 8) // size
  entry.writeUInt32LE(6 + 16, 12) // offset
  return Buffer.concat([header, entry, png])
}
writeFileSync(new URL('../public/favicon.ico', import.meta.url), makeIco())
console.log('wrote favicon.ico')
