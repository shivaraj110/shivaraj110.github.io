import { useEffect, useState } from 'react'
import { calm, useInView } from './useInView'

const STAGES = 17
type Run = { stage: number; state: 'running' | 'crashed' | 'resumed' | 'done' }

// ghost.blog: a run that picks up at the stage where it crashed
export function Pipeline() {
  const [ref, seen] = useInView<HTMLDivElement>()
  const [run, setRun] = useState<Run>({ stage: 1, state: 'running' })
  const [started, setStarted] = useState(true)

  // decided after hydration, so the pre-rendered page and the first render agree
  useEffect(() => {
    if (calm()) setStarted(false)
  }, [])

  useEffect(() => {
    if (!seen || !started) return
    const wait = { running: 480, crashed: 1500, resumed: 1300, done: 2600 }[run.state]
    const id = setTimeout(
      () =>
        setRun(({ stage, state }) => {
          if (state === 'crashed') return { stage, state: 'resumed' }
          if (state === 'done') return { stage: 1, state: 'running' }
          return stage === STAGES ? { stage, state: 'done' } : { stage: stage + 1, state: 'running' }
        }),
      wait,
    )
    return () => clearTimeout(id)
  }, [run, seen, started])

  const message = {
    running: `Stage ${run.stage} of ${STAGES}`,
    crashed: `Crashed at stage ${run.stage}`,
    resumed: `Resumed at stage ${run.stage}`,
    done: 'Published',
  }[run.state]

  return (
    <div ref={ref} className={`fig pipeline is-${run.state}`}>
      <div className="numeral" aria-hidden="true">
        {run.stage}
      </div>
      {run.state === 'crashed' && (
        <div className="sfx" aria-hidden="true" lang="ja">
          ドン
        </div>
      )}
      <div className="stages" aria-hidden="true">
        {Array.from({ length: STAGES }, (_, i) => (
          <i key={i} className={i + 1 < run.stage || run.state === 'done' ? 'on' : i + 1 === run.stage ? 'now' : ''} />
        ))}
      </div>
      <div className="fig-bar">
        <p>{message}</p>
        {started ? (
          <button
            type="button"
            disabled={run.state === 'crashed' || run.state === 'done'}
            onClick={() => setRun(({ stage }) => ({ stage, state: 'crashed' }))}
          >
            Crash it
          </button>
        ) : (
          <button type="button" onClick={() => setStarted(true)}>
            Run it
          </button>
        )}
      </div>
    </div>
  )
}
