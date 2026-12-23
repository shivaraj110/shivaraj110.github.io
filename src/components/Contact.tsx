import { useState } from 'react'
import { availability, discord, email, links } from '../data/profile'

export function Contact() {
  const [status, setStatus] = useState('')

  const copyDiscord = async () => {
    try {
      await navigator.clipboard.writeText(discord)
      setStatus('Copied')
      setTimeout(() => setStatus(''), 2000)
    } catch {
      setStatus('Select the name to copy it')
    }
  }

  return (
    <section id="contact">
      <span className="tsuzuku" lang="ja" aria-hidden="true">
        つづく
      </span>
      <div>
        <h2>To be continued</h2>
        <p className="lead">{availability} Always happy to talk about tools, too.</p>
        <a className="email" href={`mailto:${email}`}>
          {email}
        </a>
        <ul className="elsewhere">
          {links.map((l) => (
            <li key={l.label}>
              <a href={l.href} target="_blank" rel="noopener">
                {l.label}
              </a>
            </li>
          ))}
        </ul>
        <p className="discord">
          Discord: <span>{discord}</span>
          <button type="button" onClick={copyDiscord}>
            Copy
          </button>
          <span role="status">{status}</span>
        </p>
      </div>
    </section>
  )
}
