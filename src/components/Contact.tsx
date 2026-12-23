import { useState } from 'react'
import { availability, discord, email, links } from '../data/profile'
import { Icon } from './Icon'

export function Contact() {
  const [status, setStatus] = useState('')

  const copyDiscord = async () => {
    try {
      await navigator.clipboard.writeText(discord)
      setStatus(`Copied my Discord name, ${discord}`)
    } catch {
      setStatus(`I’m ${discord} on Discord`)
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
        <ul className="socials">
          {links.map((l) => (
            <li key={l.label}>
              <a href={l.href} target="_blank" rel="noopener" aria-label={l.label} title={l.label}>
                <Icon name={l.label} />
              </a>
            </li>
          ))}
          {/* Discord has no profile link for a username, so this one copies it */}
          <li>
            <button type="button" onClick={copyDiscord} aria-label={`Copy my Discord name, ${discord}`} title={`Discord: ${discord}`}>
              <Icon name="Discord" />
            </button>
          </li>
        </ul>
        <p className="copied" role="status">
          {status}
        </p>
      </div>
    </section>
  )
}
