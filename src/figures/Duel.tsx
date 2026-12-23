import { useEffect, useRef, useState } from 'react'

type State = 'ready' | 'wait' | 'draw' | 'won' | 'lost' | 'early'

// Ikkii: a one-button quick draw. Winner takes the pot.
export function Duel() {
  const [state, setState] = useState<State>('ready')
  const [ms, setMs] = useState(0)
  const timer = useRef(0)
  const signal = useRef(0)
  const lostAt = useRef(-1e9)

  useEffect(() => () => clearTimeout(timer.current), [])

  const act = () => {
    const now = performance.now()
    // a draw that lands just after the loss is a late draw, not a rematch
    if (now - lostAt.current < 700) return
    if (state === 'wait') {
      clearTimeout(timer.current)
      lostAt.current = now
      setState('early')
    } else if (state === 'draw') {
      clearTimeout(timer.current)
      setMs(Math.round(now - signal.current))
      setState('won')
    } else {
      setState('wait')
      timer.current = window.setTimeout(
        () => {
          signal.current = performance.now()
          setState('draw')
          const rival = 330 + Math.random() * 170
          timer.current = window.setTimeout(() => {
            setMs(Math.round(rival))
            lostAt.current = performance.now()
            setState('lost')
          }, rival)
        },
        1400 + Math.random() * 2400,
      )
    }
  }

  const message = {
    ready: 'Draw when you see the mark. Not before.',
    wait: 'Steady…',
    draw: 'Now!',
    won: `${ms} ms. You take the pot.`,
    lost: `They drew in ${ms} ms and took the pot.`,
    early: 'Too early. You lose the pot.',
  }[state]

  return (
    <div className={`fig duel is-${state}`}>
      <svg viewBox="0 0 800 460" aria-hidden="true">
        {['you', 'rival'].map((who) => (
          <g key={who} className={`blade ${who}`}>
            <path className="steel" d="M250 292 C430 282 610 238 748 128 L786 74 L736 92 C590 182 430 226 250 234 Z" />
            <path className="temper" d="M258 270 C300 276 330 254 372 262 S440 236 484 244 S548 206 590 210 S650 164 688 164 S730 118 760 100" />
            <path className="guard" d="M232 204 L258 200 L264 320 L238 324 Z" />
            <path className="grip" d="M240 236 L10 262 L14 308 L242 290 Z" />
            <path className="cord" d="M46 262l30 38M96 256l30 38M146 250l30 38M196 245l28 38M76 258l-22 44M126 253l-22 44M176 247l-22 44M224 242l-22 44" />
          </g>
        ))}
      </svg>
      {(state === 'draw' || state === 'won' || state === 'lost') && (
        <div className="sfx" aria-hidden="true" lang="ja">
          {state === 'draw' ? '！' : state === 'won' ? '一本' : '敗'}
        </div>
      )}
      <div className="fig-bar">
        <p role="status">{message}</p>
        <button
          type="button"
          onPointerDown={(e) => !e.button && act()}
          onKeyDown={(e) => {
            if (e.key !== 'Enter' && e.key !== ' ') return
            e.preventDefault()
            if (!e.repeat) act()
          }}
          onKeyUp={(e) => e.key === ' ' && e.preventDefault()}
          // assistive tech sends a bare click (detail 0); a real press was handled on the way down
          onClick={(e) => e.detail === 0 && act()}
        >
          {state === 'ready' ? 'Start the duel' : state === 'wait' || state === 'draw' ? 'Draw' : 'Duel again'}
        </button>
      </div>
    </div>
  )
}
