import { useEffect, useRef, useState } from 'react'
import type { Project } from '../data/projects'
import { scrollToShow } from '../scroll'
import { Facts } from './Facts'

// The list works like a Neovim buffer: a cursorline marks the current project, and j / k
// (with counts, like 3j) move between projects. Line numbers are plain until the first
// motion key, then relative, so the gutter says how far each project is from the cursor.
export function Buffer({ projects, downloads }: { projects: Project[]; downloads: Record<string, number> }) {
  const [current, setCurrent] = useState(0)
  const [relative, setRelative] = useState(false)
  const [open, setOpen] = useState<ReadonlySet<number>>(new Set([0]))
  const list = useRef<HTMLUListElement>(null)
  const rows = useRef<(HTMLButtonElement | null)[]>([])
  const cursor = useRef(current)
  cursor.current = current
  const last = projects.length - 1

  useEffect(() => {
    let count = ''

    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return
      const box = list.current!.getBoundingClientRect()
      if (box.bottom < 0 || box.top > innerHeight) return
      if (/^\d$/.test(e.key) && (count || e.key !== '0')) {
        count = (count + e.key).slice(-2)
        setRelative(true)
        return
      }
      if (e.key === 'j' || e.key === 'k') {
        const step = Number(count || 1) * (e.key === 'j' ? 1 : -1)
        const row = rows.current[Math.min(last, Math.max(0, cursor.current + step))]
        row?.focus({ preventScroll: true })
        scrollToShow(row)
        setRelative(true)
      }
      // the mouse moves the cursorline without moving focus, so Enter follows the cursorline
      const active = document.activeElement
      if (e.key === 'Enter' && !e.repeat && (active === document.body || rows.current.some((r) => r === active))) {
        e.preventDefault()
        rows.current[cursor.current]?.focus()
        rows.current[cursor.current]?.click()
      }
      count = ''
    }

    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [last])

  // once a project has unfolded, bring its details on screen if they opened below the edge
  const reveal = (row?: Element | null) => setTimeout(() => scrollToShow(row), 340)

  const toggle = (i: number) => {
    if (!open.has(i)) reveal(rows.current[i]?.closest('li'))
    setCurrent(i)
    setOpen((prev) => {
      const next = new Set(prev)
      if (!next.delete(i)) next.add(i)
      return next
    })
  }

  return (
    <section className="buffer" aria-labelledby="more">
      <div className="buffer-head">
        <h3 id="more">And {['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven'][projects.length] ?? projects.length} more</h3>
        <p className="keys">
          <kbd>j</kbd> and <kbd>k</kbd> move, <kbd>Enter</kbd> opens. Counts work, so try <kbd>3j</kbd>.
        </p>
      </div>
      <ul ref={list}>
        {projects.map((p, i) => {
          const isOpen = open.has(i)
          return (
            <li
              key={p.name}
              className={`line${i === current ? ' is-current' : ''}${isOpen ? ' is-open' : ''}`}
              // pointermove, not enter: scrolling under a still mouse must not steal the cursor
              onPointerMove={(e) => e.pointerType === 'mouse' && (e.movementX || e.movementY) && setCurrent(i)}
              onFocus={() => setCurrent(i)}
            >
              <h4>
                <button
                  type="button"
                  ref={(el) => {
                    rows.current[i] = el
                  }}
                  className="row"
                  aria-expanded={isOpen}
                  aria-controls={`project-${i}`}
                  onClick={() => toggle(i)}
                >
                  <span className="num" aria-hidden="true">
                    {!relative || i === current ? i + 1 : Math.abs(i - current)}
                  </span>
                  <span className="name">{p.name}</span>
                  <span className="kind">{p.kind}</span>
                </button>
              </h4>
              <div id={`project-${i}`} className="fold">
                <div className="fold-clip">
                  <div className="detail">
                    <p>{p.desc}</p>
                    <Facts project={p} downloads={p.npm ? downloads[p.npm] : undefined} />
                  </div>
                </div>
              </div>
            </li>
          )
        })}
      </ul>
      <p className="more">
        <a href="https://github.com/shivaraj110?tab=repositories" target="_blank" rel="noopener">
          All repositories on GitHub
        </a>
      </p>
    </section>
  )
}
