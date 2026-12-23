import type { ComponentType } from 'react'
import { projects } from '../data/projects'
import { useDownloads } from '../useDownloads'
import { Pipeline } from '../figures/Pipeline'
import { Sync } from '../figures/Sync'
import { Duel } from '../figures/Duel'
import { Request } from '../figures/Request'
import { Buffer } from './Buffer'
import { Facts } from './Facts'

const figures: Record<string, ComponentType> = {
  'ghost.blog': Pipeline,
  Codrop: Sync,
  Ikkii: Duel,
  Piper: Request,
}

export function Work() {
  const downloads = useDownloads()
  const spreads = projects.filter((p) => figures[p.name])
  const rest = projects.filter((p) => !figures[p.name])

  return (
    <div id="work">
      <div className="title-page">
        <h2>Work</h2>
        <span lang="ja" aria-hidden="true">
          作品
        </span>
      </div>
      {spreads.map((p) => {
        const Figure = figures[p.name]
        return (
          <article key={p.name} className={`spread ${p.name.toLowerCase().replace('.', '-')}`}>
            <Figure />
            <div className="story">
              <h3>{p.name}</h3>
              <p>{p.desc}</p>
              <Facts project={p} downloads={p.npm ? downloads[p.npm] : undefined} />
            </div>
          </article>
        )
      })}
      <Buffer projects={rest} downloads={downloads} />
    </div>
  )
}
