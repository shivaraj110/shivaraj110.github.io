import { useEffect, useRef, useState } from 'react'
import { mountCover } from '../cover'
import { intro, introJa } from '../data/profile'

export function Hero() {
  const canvas = useRef<HTMLCanvasElement>(null)
  const cover = useRef<ReturnType<typeof mountCover> | null>(null)
  const [japanese, setJapanese] = useState(false)
  const pause = useRef(0)
  const byMouse = useRef(false)

  useEffect(() => {
    const c = mountCover(canvas.current!)
    cover.current = c
    return () => {
      clearTimeout(pause.current)
      c.destroy()
    }
  }, [])

  useEffect(() => cover.current?.setJapanese(japanese), [japanese])

  // wait a moment, so a flick passing over the panel does not translate the page
  const hover = (e: React.PointerEvent, next: boolean) => {
    if (e.pointerType !== 'mouse') return
    clearTimeout(pause.current)
    pause.current = window.setTimeout(() => setJapanese(next), next ? 110 : 220)
  }

  return (
    <header className="cover">
      <h1 className="sr-only">Shivaraj, software engineer</h1>
      <canvas ref={canvas} aria-hidden="true" />
      <nav aria-label="Main">
        <a href="#work">Work</a>
        <a href="#about">About</a>
        <a href="#contact">Contact</a>
      </nav>
      <div
        className={`caption${japanese ? ' is-ja' : ''}`}
        onPointerEnter={(e) => hover(e, true)}
        onPointerLeave={(e) => hover(e, false)}
      >
        <p aria-hidden={japanese}>{intro}</p>
        <p className="ja" lang="ja" aria-hidden={!japanese}>
          <span>{introJa}</span>
        </p>
        {/* hover does it for a mouse; this is for touch and keyboard */}
        <button
          type="button"
          aria-label={japanese ? 'Show in English' : 'Show in Japanese'}
          onPointerDown={(e) => {
            byMouse.current = e.pointerType === 'mouse'
          }}
          onClick={(e) => {
            if (e.detail === 0 || !byMouse.current) setJapanese((j) => !j)
          }}
        />
      </div>
    </header>
  )
}
