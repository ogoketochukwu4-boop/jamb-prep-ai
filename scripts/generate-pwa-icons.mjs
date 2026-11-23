// Generates the PWA icons without external dependencies.
// Run: npm run pwa:icons
import { deflateSync } from 'node:zlib'
import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const outDir = resolve(root, 'public/icons')

const CRC_TABLE = Array.from({ length: 256 }, (_, n) => {
  let c = n
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
  return c >>> 0
})

function crc32(buffer) {
  let crc = 0xffffffff
  for (const byte of buffer) crc = CRC_TABLE[(crc ^ byte) & 0xff] ^ (crc >>> 8)
  return (crc ^ 0xffffffff) >>> 0
}

function chunk(type, data) {
  const length = Buffer.alloc(4)
  length.writeUInt32BE(data.length, 0)
  const typeBuffer = Buffer.from(type, 'ascii')
  const crc = Buffer.alloc(4)
  crc.writeUInt32BE(crc32(Buffer.concat([typeBuffer, data])), 0)
  return Buffer.concat([length, typeBuffer, data, crc])
}

function encodePng(width, height, rgba) {
  const stride = width * 4
  const raw = Buffer.alloc((stride + 1) * height)
  for (let y = 0; y < height; y++) {
    raw[y * (stride + 1)] = 0
    rgba.copy(raw, y * (stride + 1) + 1, y * stride, (y + 1) * stride)
  }
  const ihdr = Buffer.alloc(13)
  ihdr.writeUInt32BE(width, 0)
  ihdr.writeUInt32BE(height, 4)
  ihdr[8] = 8
  ihdr[9] = 6
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk('IHDR', ihdr),
    chunk('IDAT', deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ])
}

const hex = (value) => [
  parseInt(value.slice(1, 3), 16),
  parseInt(value.slice(3, 5), 16),
  parseInt(value.slice(5, 7), 16),
]

const mix = (a, b, t) => a.map((value, index) => Math.round(value + (b[index] - value) * t))

function render(size) {
  const scale = 3
  const width = size * scale
  const pixels = Buffer.alloc(width * width * 4)
  const top = hex('#0b1220')
  const bottom = hex('#14213a')

  const set = (x, y, color) => {
    if (x < 0 || y < 0 || x >= width || y >= width) return
    const offset = (y * width + x) * 4
    pixels[offset] = color[0]
    pixels[offset + 1] = color[1]
    pixels[offset + 2] = color[2]
    pixels[offset + 3] = 255
  }

  // Subtle vertical gradient background.
  for (let y = 0; y < width; y++) {
    const color = mix(top, bottom, y / width)
    for (let x = 0; x < width; x++) set(x, y, color)
  }

  const polygon = (points, color) => {
    const scaled = points.map(([x, y]) => [x * width, y * width])
    const minX = Math.floor(Math.min(...scaled.map((p) => p[0])))
    const maxX = Math.ceil(Math.max(...scaled.map((p) => p[0])))
    const minY = Math.floor(Math.min(...scaled.map((p) => p[1])))
    const maxY = Math.ceil(Math.max(...scaled.map((p) => p[1])))
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        let inside = false
        for (let i = 0, j = scaled.length - 1; i < scaled.length; j = i++) {
          const [xi, yi] = scaled[i]
          const [xj, yj] = scaled[j]
          if (yi > y + 0.5 !== yj > y + 0.5) {
            const intersection = xi + ((y + 0.5 - yi) * (xj - xi)) / (yj - yi)
            if (x + 0.5 < intersection) inside = !inside
          }
        }
        if (inside) set(x, y, color)
      }
    }
  }

  const circle = (cx, cy, radius, color) => {
    const sx = cx * width
    const sy = cy * width
    const sr = radius * width
    for (let y = Math.floor(sy - sr); y <= Math.ceil(sy + sr); y++) {
      for (let x = Math.floor(sx - sr); x <= Math.ceil(sx + sr); x++) {
        if ((x + 0.5 - sx) ** 2 + (y + 0.5 - sy) ** 2 <= sr ** 2) set(x, y, color)
      }
    }
  }

  const line = (x1, y1, x2, y2, thickness, color) => {
    const ax = x1 * width
    const ay = y1 * width
    const bx = x2 * width
    const by = y2 * width
    const half = (thickness * width) / 2
    const dx = bx - ax
    const dy = by - ay
    const lengthSquared = dx * dx + dy * dy
    for (let y = Math.floor(Math.min(ay, by) - half); y <= Math.ceil(Math.max(ay, by) + half); y++) {
      for (let x = Math.floor(Math.min(ax, bx) - half); x <= Math.ceil(Math.max(ax, bx) + half); x++) {
        const t = Math.max(0, Math.min(1, ((x + 0.5 - ax) * dx + (y + 0.5 - ay) * dy) / lengthSquared))
        const px = ax + t * dx
        const py = ay + t * dy
        if ((x + 0.5 - px) ** 2 + (y + 0.5 - py) ** 2 <= half ** 2) set(x, y, color)
      }
    }
  }

  // Halo, mortarboard, cap band and tassel.
  circle(0.5, 0.47, 0.33, hex('#10342e'))
  polygon(
    [
      [0.5, 0.23],
      [0.82, 0.39],
      [0.5, 0.55],
      [0.18, 0.39],
    ],
    hex('#34d399'),
  )
  polygon(
    [
      [0.34, 0.48],
      [0.66, 0.48],
      [0.62, 0.66],
      [0.38, 0.66],
    ],
    hex('#10b981'),
  )
  line(0.76, 0.41, 0.76, 0.64, 0.014, hex('#fbbf24'))
  circle(0.76, 0.66, 0.026, hex('#fbbf24'))

  // Downsample for antialiased edges.
  const output = Buffer.alloc(size * size * 4)
  const box = scale * scale
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      let r = 0
      let g = 0
      let b = 0
      for (let sy = 0; sy < scale; sy++) {
        for (let sx = 0; sx < scale; sx++) {
          const offset = ((y * scale + sy) * width + x * scale + sx) * 4
          r += pixels[offset]
          g += pixels[offset + 1]
          b += pixels[offset + 2]
        }
      }
      const offset = (y * size + x) * 4
      output[offset] = Math.round(r / box)
      output[offset + 1] = Math.round(g / box)
      output[offset + 2] = Math.round(b / box)
      output[offset + 3] = 255
    }
  }
  return encodePng(size, size, output)
}

mkdirSync(outDir, { recursive: true })
for (const [name, size] of [
  ['icon-192.png', 192],
  ['icon-512.png', 512],
  ['apple-touch-icon.png', 180],
]) {
  writeFileSync(resolve(outDir, name), render(size))
  console.log(`Generated public/icons/${name} (${size}x${size})`)
}
