import { useEffect, useState } from 'react'
import { projects } from './data/projects'

export function useDownloads() {
  const [downloads, setDownloads] = useState<Record<string, number>>({})

  useEffect(() => {
    projects.forEach(async ({ npm }) => {
      if (!npm) return
      try {
        const res = await fetch('https://api.npmjs.org/downloads/range/2010-01-01:2030-01-01/' + npm)
        const data = await res.json()
        const total = data.downloads.reduce((sum: number, d: { downloads: number }) => sum + d.downloads, 0)
        setDownloads((all) => ({ ...all, [npm]: total }))
      } catch {
        /* count stays hidden */
      }
    })
  }, [])

  return downloads
}
