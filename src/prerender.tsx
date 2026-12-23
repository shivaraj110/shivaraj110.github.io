import { StrictMode } from 'react'
import { renderToString } from 'react-dom/server'
import { App } from './App'
import { about, availability, discord, email, intro, links, setup, site, skills } from './data/profile'
import { projects, type Project } from './data/projects'

// Build-time only: everything a crawler or an AI agent reads instead of running the page.
const today = new Date().toISOString().slice(0, 10)
const blog = 'https://blog.shivaraj110.com'

const source = (p: Project) => p.github && `https://github.com/${p.github}`
const mainLink = (p: Project) => p.live?.href ?? source(p) ?? p.blog ?? site
const opening = (s: string) => s.split(/(?<=[.!?])\s/).slice(0, 2).join(' ')

export const html = renderToString(
  <StrictMode>
    <App />
  </StrictMode>,
)

const person = {
  '@type': 'Person',
  '@id': `${site}#person`,
  name: 'Shivaraj',
  url: site,
  jobTitle: 'Software Engineer',
  description: intro,
  email: `mailto:${email}`,
  knowsAbout: ['Rust', ...skills],
  sameAs: links.filter((l) => l.label !== 'Sponsor').map((l) => l.href),
}

const graph = {
  '@context': 'https://schema.org',
  '@graph': [
    { '@type': 'WebSite', '@id': `${site}#website`, url: site, name: 'Shivaraj', inLanguage: 'en', publisher: { '@id': person['@id'] } },
    {
      '@type': 'ProfilePage',
      '@id': `${site}#page`,
      url: site,
      name: 'Shivaraj | Software Engineer',
      dateModified: today,
      isPartOf: { '@id': `${site}#website` },
      mainEntity: { '@id': person['@id'] },
    },
    person,
    {
      '@type': 'ItemList',
      name: 'Projects',
      numberOfItems: projects.length,
      itemListElement: projects.map((p, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        item: {
          '@type': 'CreativeWork',
          name: p.name,
          description: p.desc,
          url: mainLink(p),
          keywords: p.tech,
          contributor: { '@id': person['@id'] },
        },
      })),
    },
  ],
}

export const head = `    <script type="application/ld+json">${JSON.stringify(graph).replace(/</g, '\\u003c')}</script>`

const contact = [
  `- [Email](mailto:${email}): ${email}, the best way to get in touch about work`,
  ...links.map((l) => `- [${l.label}](${l.href})`),
  `- Discord: ${discord}`,
].join('\n')

const llms = `# Shivaraj

> ${intro} ${availability}

This is the personal portfolio of Shivaraj, a software engineer. It is a single page with three sections: Work (${projects.length} projects), About and Contact. Everything on it is also in [llms-full.txt](${site}llms-full.txt) as plain text.

## Projects

${projects.map((p) => `- [${p.name}](${mainLink(p)}): ${p.kind}. ${opening(p.desc)}`).join('\n')}

## Site

- [Portfolio](${site}): the page itself
- [Full text](${site}llms-full.txt): every project with its description, stack and links, plus background and contact details

## Writing

- [Blog](${blog}): posts about backend work, CLI tools, web development and Linux
- [Blog RSS feed](${blog}/rss.xml): every post, newest first
${projects
  .filter((p) => p.blog)
  .map((p) => `- [How the ${p.name} pipeline was rebuilt](${p.blog}): the engineering write-up`)
  .join('\n')}

## Contact

${contact}
`

const full = `# Shivaraj

> ${intro} ${availability}

Source: ${site}
Last updated: ${today}

## About

${about}

I’ve worked with ${skills.join(', ')}.

${setup}

## Projects

${projects
  .map((p) =>
    [
      `### ${p.name}`,
      `${p.kind}\n`,
      `${p.desc}\n`,
      `- Stack: ${p.tech}`,
      p.live && `- ${p.live.label}: ${p.live.href}`,
      source(p) && `- Source code: ${source(p)}`,
      p.blog && `- Write-up: ${p.blog}`,
      p.npm && `- npm package: ${p.npm}`,
    ]
      .filter(Boolean)
      .join('\n'),
  )
  .join('\n\n')}

All repositories: https://github.com/shivaraj110?tab=repositories

## Writing

Blog: ${blog}
RSS: ${blog}/rss.xml

## Contact

${availability}

${contact}
`

export const files = {
  'robots.txt': `# Everyone is welcome, search engines and AI agents included.
# A plain-text summary for language models is at ${site}llms.txt

User-agent: *
Allow: /

Sitemap: ${site}sitemap.xml
`,
  'sitemap.xml': `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>${site}</loc>
    <lastmod>${today}</lastmod>
  </url>
</urlset>
`,
  'llms.txt': llms,
  'llms-full.txt': full,
}
