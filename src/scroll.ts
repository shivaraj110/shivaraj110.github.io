import Lenis from 'lenis'
import 'lenis/dist/lenis.css'

let lenis: Lenis | null = null
const MARGIN = 24

// eased wheel scrolling and anchor jumps; touch and reduced motion keep the native behaviour
export function startSmoothScroll() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const l = new Lenis({ autoRaf: true, anchors: true, lerp: 0.09 })
  lenis = l
  return () => {
    l.destroy()
    lenis = null
  }
}

// scroll only as far as it takes to get an element fully on screen
export function scrollToShow(el?: Element | null) {
  if (!el) return
  if (!lenis) return el.scrollIntoView({ block: 'nearest' })
  const { top, bottom, height } = el.getBoundingClientRect()
  const over = bottom + MARGIN - innerHeight
  if (top < MARGIN || height > innerHeight) lenis.scrollTo(scrollY + top - MARGIN)
  else if (over > 0) lenis.scrollTo(scrollY + over)
}
