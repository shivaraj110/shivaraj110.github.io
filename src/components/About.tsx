import { useState } from 'react'
import { motion } from 'motion/react'
import { photo, setup, skills } from '../data/profile'

const facts: [string, React.ReactNode][] = [
  ['Role', 'Freelance Software Engineer'],
  ['Status', 'Independent, open to projects'],
  ...setup,
]

export function About() {
  const [imgFailed, setImgFailed] = useState(false)

  return (
    <motion.section
      id="about"
      className="section"
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.6, ease: 'easeOut' }}
    >
      <h2 className="display h1-white" style={{ margin: 0 }}>
        About
      </h2>
      <div className="about">
        <div className="about-intro">
          {!imgFailed && <img src={photo} alt="Shivaraj" className="portrait" onError={() => setImgFailed(true)} />}
          <p className="text-lg" style={{ margin: 0 }}>
            Freelance software engineer. I build agentic workflows, web apps, CLI tools and mobile applications for
            clients — primarily in TypeScript, increasingly in Rust. Neovim enthusiast.
          </p>
        </div>
        <div>
          <dl className="facts">
            {facts.map(([k, v]) => (
              <div key={k} className="fact">
                <dt className="label">{k}</dt>
                <dd className="value">{v}</dd>
              </div>
            ))}
          </dl>
          <div className="stack">
            <div className="label">Stack</div>
            <p className="value text-md" style={{ margin: '8px 0 0' }}>
              {skills.join(', ')}
            </p>
          </div>
        </div>
      </div>
    </motion.section>
  )
}
