import { useCallback, useEffect, useRef } from 'react'
import { calm, useInView } from './useInView'

type Dab = { x0: number; y0: number; x1: number; y1: number; w: number }
const LAG = 170

// Codrop: paint on either machine and the ink turns up on the other
export function Sync() {
  const [ref, seen] = useInView<HTMLDivElement>()
  const pads = useRef<(HTMLCanvasElement | null)[]>([])
  const dabs = useRef<Dab[]>([])
  const drawn = useRef(false)
  const timers = useRef<Set<number>>(new Set())

  const later = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(() => {
      timers.current.delete(id)
      fn()
    }, ms)
    timers.current.add(id)
  }, [])

  const ink = (pad: number, d: Dab) => {
    const c = pads.current[pad]
    if (!c) return
    const g = c.getContext('2d')!
    const unit = Math.min(c.width, c.height)
    g.strokeStyle = '#000'
    g.lineCap = 'round'
    // a brush is a handful of hairs, each a little off the line
    for (let i = -3; i <= 3; i++) {
      const o = (i / 3) * d.w * unit * 0.36
      g.lineWidth = Math.max(1, d.w * unit * (i % 2 ? 0.34 : 0.24))
      g.beginPath()
      g.moveTo(d.x0 * c.width + o, d.y0 * c.height - o)
      g.lineTo(d.x1 * c.width + o, d.y1 * c.height - o)
      g.stroke()
    }
  }

  const paint = useCallback(
    (from: number, d: Dab) => {
      dabs.current.push(d)
      ink(from, d)
      later(() => ink(1 - from, d), LAG)
    },
    [later],
  )

  const clear = useCallback(() => {
    timers.current.forEach(clearTimeout)
    timers.current.clear()
    dabs.current = []
    pads.current.forEach((c) => c?.getContext('2d')!.clearRect(0, 0, c.width, c.height))
  }, [])

  const circle = useCallback(() => {
    clear()
    drawn.current = true
    const c = pads.current[0]!
    const r0 = Math.min(c.width, c.height) * 0.31
    const rx = r0 / c.width
    const ry = r0 / c.height
    // on tall phone pads, sit above the controls
    const cy = c.height > c.width * 2 ? 0.37 : 0.47
    const steps = 80
    const at = (i: number) => {
      const a = 1.9 + (i / steps) * 5.9
      const r = 1 + Math.sin(i / 9) * 0.02
      return [0.56 + Math.cos(a) * rx * r, cy + Math.sin(a) * ry * r]
    }
    for (let i = 0; i < steps; i++) {
      const [x0, y0] = at(i)
      const [x1, y1] = at(i + 1)
      const w = 0.105 * (1 - (i / steps) * 0.75) + Math.sin(i) * 0.006
      if (calm()) paint(0, { x0, y0, x1, y1, w })
      else later(() => paint(0, { x0, y0, x1, y1, w }), i * 11)
    }
  }, [clear, later, paint])

  useEffect(() => {
    const size = () =>
      pads.current.forEach((c, i) => {
        if (!c) return
        const dpr = Math.min(devicePixelRatio || 1, 2)
        c.width = c.clientWidth * dpr
        c.height = c.clientHeight * dpr
        dabs.current.forEach((d) => ink(i, d))
      })
    const ro = new ResizeObserver(size)
    pads.current.forEach((c) => c && ro.observe(c))
    const pending = timers.current
    return () => {
      ro.disconnect()
      pending.forEach(clearTimeout)
    }
  }, [])

  useEffect(() => {
    if (seen && !drawn.current) circle()
  }, [seen, circle])

  const stroke = useRef<{ x: number; y: number; w: number } | null>(null)
  const pos = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    return { x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height }
  }

  return (
    <div ref={ref} className="fig sync">
      {['Laptop', 'Cloud agent'].map((name, pad) => (
        <div key={name} className="machine">
          <canvas
            ref={(el) => {
              pads.current[pad] = el
            }}
            aria-hidden="true"
            onPointerDown={(e) => {
              if (e.button) return
              e.currentTarget.setPointerCapture(e.pointerId)
              drawn.current = true
              const p = pos(e)
              stroke.current = { ...p, w: 0.07 }
              paint(pad, { x0: p.x, y0: p.y, x1: p.x + 0.001, y1: p.y, w: 0.07 })
            }}
            onPointerMove={(e) => {
              const s = stroke.current
              if (!s) return
              const p = pos(e)
              const speed = Math.hypot(p.x - s.x, p.y - s.y)
              if (speed < 0.004) return
              const w = s.w * 0.7 + Math.max(0.018, 0.085 - speed * 0.9) * 0.3
              paint(pad, { x0: s.x, y0: s.y, x1: p.x, y1: p.y, w })
              stroke.current = { ...p, w }
            }}
            onPointerUp={() => (stroke.current = null)}
            onPointerCancel={() => (stroke.current = null)}
          />
          <span>{name}</span>
        </div>
      ))}
      <div className="fig-bar">
        <p>Paint on either machine.</p>
        <button type="button" onClick={circle}>
          Draw a circle
        </button>
        <button type="button" onClick={clear}>
          Clear
        </button>
      </div>
    </div>
  )
}
