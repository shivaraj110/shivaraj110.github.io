import { BOX, drawCharacter, drawSky } from './character'

// The cover: an ink print that can be cut like paper. Under it lies the same drawing in full
// colour, in register, so every cut shows the colour version through the gap.
type Pt = [number, number]
// One slash. Each opens, holds and heals on its own clock, so a new one never has to wait.
type Cut = { a: Pt; ux: number; uy: number; at: number; closeAt: number; open: number }
// A region of the page and which side of every live cut it lies on.
type Piece = { poly: Pt[]; sides: number[] }

const RED = '#ec2a1c'
const INK = '#000'
const DELAY = 40
const SLIDE = 240
const HOLD = 1100
const HEAL = 420
// past this many open cuts, the oldest starts healing early to make room
const MAX_OPEN = 5
// a hover becomes a slash at this speed (px per ms) over this distance (px)
const FLICK_SPEED = 1.5
const FLICK_REACH = 130

const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v))
const easeOut = (t: number) => 1 - (1 - t) ** 4

function sheet(w: number, h: number) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  return c
}

export function mountCover(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext('2d')!
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
  let ready = false
  let japanese = false
  let W = 0
  let H = 0
  let dpr = 1
  // everything behind the character, kept so moving the eyes only redraws the figure
  let back = sheet(1, 1)
  let print = sheet(1, 1)
  let under = sheet(1, 1)
  let pieces: Piece[] = []
  let cuts: Cut[] = []
  let touched = false
  let trail: Pt[] = []
  let raf = 0
  let dead = false

  function place() {
    const wide = W > H
    const s = wide ? H * 0.00096 : Math.max(W * 0.00128, H * 0.0006)
    return { s, x: W * (wide ? 0.56 : 0.5) - (BOX.w / 2) * s, y: H * (wide ? 0.17 : 0.27) }
  }

  function figure(target: HTMLCanvasElement, kind: 'ink' | 'colour') {
    const { s, x, y } = place()
    const g = target.getContext('2d')!
    g.save()
    g.setTransform(dpr * s, 0, 0, dpr * s, dpr * x, dpr * y)
    drawCharacter(g, kind, gaze)
    g.restore()
  }

  // pointer position turned into a glance, from -1 to 1 on each axis
  let gaze: Pt = [0, 0]
  let glance = 0
  const look = (e: PointerEvent) => {
    if (calm || !ready || e.pointerType !== 'mouse' || glance || cuts.length || scrollY > H) return
    glance = requestAnimationFrame(() => {
      glance = 0
      const { s, x, y } = place()
      const dx = e.clientX - (x + 400 * s)
      const dy = e.clientY + scrollY - (y + 320 * s)
      const next: Pt = [clamp(dx / (W * 0.35), -1, 1), clamp(dy / (H * 0.4), -1, 1)]
      if (Math.hypot(next[0] - gaze[0], next[1] - gaze[1]) < 0.04) return
      gaze = next
      reprint()
      wake()
    })
  }

  const trim = () => parseFloat(getComputedStyle(canvas).getPropertyValue('--trim')) || 0

  function compose() {
    if (!ready) return
    W = canvas.clientWidth
    H = canvas.clientHeight
    dpr = Math.min(devicePixelRatio || 1, 2)
    canvas.width = Math.round(W * dpr)
    canvas.height = Math.round(H * dpr)

    under = sheet(canvas.width, canvas.height)
    const u = under.getContext('2d')!
    u.scale(dpr, dpr)
    drawSky(u, W, H)
    figure(under, 'colour')

    paintBack()
    reprint()

    cuts = []
    pieces = []
    draw(performance.now())
  }

  // the figure over its backdrop
  function reprint() {
    if (print.width !== canvas.width || print.height !== canvas.height) print = sheet(canvas.width, canvas.height)
    const p = print.getContext('2d')!
    p.setTransform(1, 0, 0, 1, 0, 0)
    p.drawImage(back, 0, 0)
    figure(print, 'ink')
  }

  // red ground, focus lines and the name, in either language
  function paintBack() {
    const { s, x, y } = place()
    const cx = x + 400 * s
    const cy = y + 300 * s
    back = sheet(canvas.width, canvas.height)
    const p = back.getContext('2d')!
    p.scale(dpr, dpr)
    p.fillStyle = RED
    p.fillRect(0, 0, W, H)

    // focus lines, seeded so a resize does not reshuffle them
    let seed = 7
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647
    const far = Math.hypot(W, H)
    for (let i = 0; i < 120; i++) {
      const a = (i / 120) * Math.PI * 2 + rnd() * 0.05
      const near = Math.min(W, H) * (0.5 + rnd() * 0.45)
      const half = 0.004 + rnd() * 0.013
      p.fillStyle = i % 4 ? '#c0170c' : INK
      p.beginPath()
      p.moveTo(cx + Math.cos(a) * near, cy + Math.sin(a) * near)
      p.lineTo(cx + Math.cos(a - half) * far, cy + Math.sin(a - half) * far)
      p.lineTo(cx + Math.cos(a + half) * far, cy + Math.sin(a + half) * far)
      p.fill()
    }

    // the name, stretched to the edges like a volume title
    const wide = W > H
    const title = japanese ? 'シヴァラージ' : 'SHIVARAJ'
    p.font = '100px Dela'
    p.textBaseline = 'alphabetic'
    const m = p.measureText(title)
    const inkW = m.actualBoundingBoxLeft + m.actualBoundingBoxRight
    const inkH = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent
    const pad = Math.max(14, W * 0.022)
    const nameTop = wide ? 76 : 84
    const nameH = wide ? H * 0.46 : H * 0.27
    p.save()
    p.translate(pad, nameTop + nameH)
    p.scale((W - pad * 2) / inkW, nameH / inkH)
    p.fillStyle = '#fff'
    p.fillText(title, m.actualBoundingBoxLeft, -m.actualBoundingBoxDescent)
    p.restore()

    // シヴァラージ, set vertically where there is room beside the figure
    if (wide) {
      // sized to fit between the name and the slanted trim, whatever the screen height
      const room = H - trim() - (nameTop + nameH) - 28
      // the other language runs down the side; Latin capitals stand upright and closer
      const side = japanese ? 'SHIVARAJ' : 'シヴァラージ'
      const step = japanese ? 0.75 : 1
      const glyph = Math.min(H * 0.049, room / 6.7)
      const gx = W - pad - glyph / 2
      const gy = nameTop + nameH + 14 + glyph * 0.78
      p.font = `${glyph}px Dela`
      p.fillStyle = INK
      p.textAlign = 'center'
      p.textBaseline = 'middle'
      p.fillRect(gx - glyph * 0.72, gy - glyph * 0.78, glyph * 1.44, glyph * 6.6)
      p.fillStyle = '#fff'
      ;[...side].forEach((ch, i) => {
        p.save()
        p.translate(gx, gy + i * glyph * step)
        if (ch === 'ー') p.rotate(Math.PI / 2)
        p.fillText(ch, 0, 0)
        p.restore()
      })
    }
  }

  // divide the page along every live cut
  function split() {
    pieces = [{ poly: [[0, 0], [W, 0], [W, H], [0, H]], sides: [] }]
    for (const { a, ux, uy } of cuts) {
      const side = (p: Pt) => (p[0] - a[0]) * -uy + (p[1] - a[1]) * ux
      const next: Piece[] = []
      for (const { poly: from, sides } of pieces)
        for (const sign of [1, -1]) {
          const poly: Pt[] = []
          from.forEach((p, i) => {
            const q = from[(i + 1) % from.length]
            const dp = side(p) * sign
            const dq = side(q) * sign
            if (dp >= 0) poly.push(p)
            if (dp * dq < 0) {
              const t = dp / (dp - dq)
              poly.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t])
            }
          })
          if (poly.length > 2) next.push({ poly, sides: [...sides, sign] })
        }
      pieces = next
    }
  }

  function cut(a: Pt, b: Pt) {
    const now = performance.now()
    const len = Math.hypot(b[0] - a[0], b[1] - a[1])
    if (!ready || len < 1) return
    touched = true
    cuts.push({ a, ux: (b[0] - a[0]) / len, uy: (b[1] - a[1]) / len, at: now, closeAt: now + HOLD, open: 0 })
    const live = cuts.filter((c) => c.closeAt > now)
    for (const c of live.slice(0, -MAX_OPEN)) c.closeAt = now
    split()
    wake()
  }

  function openness(c: Cut, now: number) {
    const closing = (now - c.closeAt) / HEAL
    if (calm) return closing < 0 ? 1 : 0
    const opening = easeOut(clamp((now - c.at - DELAY) / SLIDE))
    return opening * (1 - clamp(closing) ** 3)
  }

  function draw(now: number) {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    // a healed cut has no gap left, so dropping it changes nothing on screen
    const healed = cuts.filter((c) => now < c.closeAt + (calm ? 0 : HEAL))
    if (healed.length !== cuts.length) {
      cuts = healed
      split()
    }
    for (const c of cuts) c.open = openness(c, now)

    if (!cuts.length) {
      ctx.drawImage(print, 0, 0, W, H)
    } else {
      ctx.drawImage(under, 0, 0, W, H)
      const gap = Math.min(W, H) * 0.045
      const ease = 1 / Math.sqrt(Math.max(1, cuts.length / 2))
      for (const { poly, sides } of pieces) {
        // apart from each blade, and along it, the way cut paper slips
        let dx = 0
        let dy = 0
        let rot = 0
        cuts.forEach(({ ux, uy, open }, i) => {
          const k = sides[i] * open * gap * ease
          dx += (-uy + ux * 1.3) * k
          dy += (ux + uy * 1.3) * k
          rot += sides[i] * open * 0.012 * ease
        })
        const xs = poly.map((p) => p[0])
        const ys = poly.map((p) => p[1])
        const x0 = Math.max(0, Math.floor(Math.min(...xs)))
        const y0 = Math.max(0, Math.floor(Math.min(...ys)))
        const w = Math.min(W, Math.ceil(Math.max(...xs))) - x0
        const h = Math.min(H, Math.ceil(Math.max(...ys))) - y0
        if (w < 1 || h < 1) continue
        const mx = x0 + w / 2
        const my = y0 + h / 2
        ctx.save()
        ctx.translate(mx + dx, my + dy)
        ctx.rotate(rot)
        ctx.translate(-mx, -my)
        ctx.beginPath()
        poly.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)))
        ctx.closePath()
        ctx.save()
        ctx.clip()
        // only this piece's part of the print, so many pieces cost no more than one page
        ctx.drawImage(print, x0 * dpr, y0 * dpr, w * dpr, h * dpr, x0, y0, w, h)
        ctx.restore()
        // the inked edge fades in and out with the gap
        ctx.lineWidth = 5 * Math.min(1, Math.max(...cuts.map((c) => c.open)) * 4)
        if (ctx.lineWidth > 0.2) {
          ctx.strokeStyle = INK
          ctx.stroke()
        }
        ctx.restore()
      }
    }

    // the blade itself: a sliver of white that is gone almost at once
    if (!calm)
      for (const { a, ux, uy, at } of cuts) {
        const k = 1 - (now - at) / 200
        if (k <= 0) continue
        const w = 13 * Math.min(1, k)
        const reach = W + H
        ctx.fillStyle = '#fff'
        ctx.beginPath()
        ctx.moveTo(a[0] - ux * reach, a[1] - uy * reach)
        ctx.lineTo(a[0] - uy * w, a[1] + ux * w)
        ctx.lineTo(a[0] + ux * reach, a[1] + uy * reach)
        ctx.lineTo(a[0] + uy * w, a[1] - ux * w)
        ctx.fill()
      }

    if (trail.length > 1) {
      ctx.lineCap = 'round'
      ctx.lineJoin = 'round'
      for (const [w, c] of [[9, INK], [4, '#fff']] as const) {
        ctx.lineWidth = w
        ctx.strokeStyle = c
        ctx.beginPath()
        ctx.moveTo(...trail[0])
        ctx.lineTo(...trail[trail.length - 1])
        ctx.stroke()
      }
    }
    return cuts.length > 0
  }

  function wake() {
    if (raf || dead) return
    const tick = (now: number) => {
      raf = draw(now) && !dead ? requestAnimationFrame(tick) : 0
    }
    raf = requestAnimationFrame(tick)
  }

  const point = (e: PointerEvent): Pt => {
    const r = canvas.getBoundingClientRect()
    return [e.clientX - r.left, e.clientY - r.top]
  }
  const down = (e: PointerEvent) => {
    if (e.button) return
    canvas.setPointerCapture(e.pointerId)
    trail = [point(e)]
  }
  // Hovering slowly only draws the character's eyes. A quick flick cuts, once per stroke:
  // the blade re-arms when the pointer slows down or turns.
  let swipe: { p: Pt; t: number }[] = []
  let spent: Pt | null = null
  const hover = (e: PointerEvent) => {
    if (calm || e.pointerType !== 'mouse' || e.buttons || trail.length) {
      swipe = []
      return
    }
    const now = performance.now()
    swipe = swipe.filter((s) => now - s.t < 110)
    swipe.push({ p: point(e), t: now })
    const from = swipe[0]
    const to = swipe[swipe.length - 1]
    const dx = to.p[0] - from.p[0]
    const dy = to.p[1] - from.p[1]
    const reach = Math.hypot(dx, dy)
    const speed = reach / Math.max(8, to.t - from.t)
    if (spent) {
      const turned = reach > 20 && (dx * spent[0] + dy * spent[1]) / reach < 0.4
      if (speed > 0.5 && !turned) return
      spent = null
      swipe = [to]
      return
    }
    if (reach < FLICK_REACH || speed < FLICK_SPEED) return
    cut(from.p, to.p)
    spent = [dx / reach, dy / reach]
  }
  const leave = () => {
    swipe = []
    spent = null
  }
  const move = (e: PointerEvent) => {
    if (!trail.length) return
    trail.push(point(e))
    wake()
  }
  const up = (e: PointerEvent) => {
    if (!trail.length) return
    const a = trail[0]
    const b = point(e)
    trail = []
    if (Math.hypot(b[0] - a[0], b[1] - a[1]) > 24) cut(a, b)
    else random(a)
  }
  const cancel = () => {
    trail = []
    wake()
  }

  function random(through?: Pt) {
    const { s, x, y } = place()
    const [cx, cy] = through ?? [x + 400 * s, y + (280 + Math.random() * 120) * s]
    const a = (Math.random() < 0.5 ? -1 : 1) * (0.25 + Math.random() * 0.6)
    cut([cx - Math.cos(a), cy - Math.sin(a)], [cx + Math.cos(a), cy + Math.sin(a)])
  }

  addEventListener('pointermove', look)
  // on the whole cover, so a flick can pass over the caption
  const cover = canvas.parentElement!
  cover.addEventListener('pointermove', hover)
  cover.addEventListener('pointerleave', leave)
  canvas.addEventListener('pointerdown', down)
  canvas.addEventListener('pointermove', move)
  canvas.addEventListener('pointerup', up)
  canvas.addEventListener('pointercancel', cancel)
  let settle = 0
  const ro = new ResizeObserver(() => {
    clearTimeout(settle)
    settle = window.setTimeout(() => {
      if (canvas.clientWidth !== W || canvas.clientHeight !== H) compose()
    }, 120)
  })

  let intro = 0
  Promise.all([document.fonts.load('100px Dela', 'SHIVARAJ:wq'), document.fonts.load('100px Dela', 'シヴァラージ')])
    .then(() => {
      if (dead) return
      ready = true
      compose()
      ro.observe(canvas)
      // one cut on arrival shows what the cover does
      if (!calm)
        intro = window.setTimeout(() => {
          if (!touched) {
            const { s, x, y } = place()
            cut([x + 100 * s, y + 440 * s], [x + 700 * s, y + 230 * s])
          }
        }, 900)
    })
    .catch(() => {
      /* without the print, the caption still says who this is */
    })

  return {
    // the page is slashed through its title and heals in the other language
    setJapanese(next: boolean) {
      if (next === japanese) return
      japanese = next
      if (!ready) return
      if (!calm) {
        const y = H * (W > H ? 0.32 : 0.23)
        const lean = H * 0.07 * (next ? 1 : -1)
        cut([0, y + lean], [W, y - lean])
        cuts[cuts.length - 1].closeAt = performance.now() + 420
      }
      paintBack()
      reprint()
      if (calm) draw(performance.now())
    },
    destroy() {
      dead = true
      clearTimeout(intro)
      clearTimeout(settle)
      cancelAnimationFrame(raf)
      cancelAnimationFrame(glance)
      ro.disconnect()
      removeEventListener('pointermove', look)
      cover.removeEventListener('pointermove', hover)
      cover.removeEventListener('pointerleave', leave)
      canvas.removeEventListener('pointerdown', down)
      canvas.removeEventListener('pointermove', move)
      canvas.removeEventListener('pointerup', up)
      canvas.removeEventListener('pointercancel', cancel)
    },
  }
}
