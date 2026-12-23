import { useEffect } from 'react'
import { startSmoothScroll } from './scroll'
import { Hero } from './components/Hero'
import { Work } from './components/Work'
import { About } from './components/About'
import { Contact } from './components/Contact'

export function App() {
  useEffect(startSmoothScroll, [])

  return (
    <>
      <Hero />
      <main>
        <Work />
        <About />
        <Contact />
      </main>
    </>
  )
}
