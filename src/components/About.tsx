import { about, skills } from '../data/profile'

export function About() {
  return (
    <section id="about">
      <div className="about-head">
        <h2>About</h2>
        <p>
          {about} I’ve worked with{' '}
          {skills.slice(0, -1).join(', ')} and {skills[skills.length - 1]}.
        </p>
        <span lang="ja" aria-hidden="true">
          自己紹介
        </span>
      </div>
      <div className="strip">
        <p>
          I write it in <strong>Neovim,</strong>
        </p>
        <p>
          on <strong>Arch</strong> (btw),
        </p>
        <p>
          on a lot of <strong>caffeine.</strong>
        </p>
      </div>
    </section>
  )
}
