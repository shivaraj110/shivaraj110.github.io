import { useCallback, useEffect, useRef, useState } from 'react'
import { useInView } from './useInView'

const URL = 'https://api.npmjs.org/downloads/point/last-year/@termdx/piper'

// Piper: a real request against npm, answered on the page
export function Request() {
  const [reply, setReply] = useState('')
  const [status, setStatus] = useState('Ask npm how Piper is doing.')
  const [busy, setBusy] = useState(false)

  const [ref, seen] = useInView<HTMLDivElement>()
  const asked = useRef(false)

  const send = useCallback(async (quiet = false) => {
    asked.current = true
    setBusy(true)
    setStatus('Sending…')
    const t = performance.now()
    try {
      const res = await fetch(URL, { signal: AbortSignal.timeout(8000) })
      const body = await res.json()
      setReply(JSON.stringify(body, null, 2))
      setStatus(`${res.status} in ${Math.round(performance.now() - t)} ms`)
    } catch {
      setReply('')
      setStatus(quiet ? 'Ask npm how Piper is doing.' : 'No reply. Check your connection and send it again.')
    }
    setBusy(false)
  }, [])

  // the first request goes out by itself, and keeps quiet if it fails
  useEffect(() => {
    if (seen && !asked.current) send(true)
  }, [seen, send])

  return (
    <div ref={ref} className="fig request">
      <p className="url">
        <b>GET</b> api.npmjs.org/downloads/<wbr />point/last-year/<wbr />@termdx/piper
      </p>
      <pre>
        {reply
          ? reply.split(/("[^"]*"(?=:)|"[^"]*"|\b\d+\b)/).map((s, i) => (i % 2 ? <b key={i} className={/^\d/.test(s) ? 'n' : ''}>{s}</b> : s))
          : <span className="caret" />}
      </pre>
      <div className="fig-bar">
        <p role="status">{status}</p>
        <button type="button" onClick={() => send()} disabled={busy}>
          Send
        </button>
      </div>
    </div>
  )
}
