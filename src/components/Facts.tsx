import type { Project } from '../data/projects'

export function Facts({ project: p, downloads }: { project: Project; downloads?: number }) {
  return (
    <div className="facts">
      <p>{p.tech}</p>
      {downloads !== undefined && <p>{downloads.toLocaleString('en-GB')} npm downloads</p>}
      <p className="links">
        {p.live && (
          <a href={p.live.href} target="_blank" rel="noopener">
            {p.live.label}
          </a>
        )}
        {p.blog && (
          <a href={p.blog} target="_blank" rel="noopener">
            Read the write-up
          </a>
        )}
        {p.github && (
          <a href={'https://github.com/' + p.github} target="_blank" rel="noopener">
            See the source
          </a>
        )}
      </p>
    </div>
  )
}
