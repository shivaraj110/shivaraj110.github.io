export interface Project {
  name: string
  kind: string
  desc: string
  tech: string
  // omitted for private client repos
  github?: string
  live?: { label: string; href: string }
  npm?: string
  // link to a blog post about the project
  blog?: string
}

export const projects: Project[] = [
  {
    name: 'ghost.blog',
    kind: 'AI publishing',
    desc: 'An AI publishing SaaS that writes SEO articles and posts them to WordPress. Every article goes through 17 stages. As founding engineer, I rebuilt that pipeline on BullMQ and Redis, so a crash at stage 12 picks up at stage 12 instead of starting over. I also built the live progress updates, the Stripe-metered credits and the WordPress plugin.',
    tech: 'Next.js, Supabase, Drizzle, PostgreSQL, BullMQ, Redis, Gemini, Stripe, Payload CMS, Bun WebSockets, WordPress (PHP)',
    live: { label: 'Visit ghost.blog', href: 'https://ghost.blog' },
    blog: 'https://blog.shivaraj110.com/post/rearchitecting-ai-content-pipeline-bullmq-redis-websockets',
  },
  {
    name: 'Codrop',
    kind: 'File sync',
    desc: 'Dropbox for devs. Change a file on your laptop and it changes on your other machines and cloud agents too. I built the sync daemon in Rust. It splits files into content-addressed chunks, settles conflicting edits with vector clocks, and sends everything end-to-end encrypted over QUIC, even through NAT.',
    tech: 'Rust, QUIC, iroh, Ed25519, BLAKE3',
    github: 'termdx/Codrop',
  },
  {
    name: 'Ikkii',
    kind: 'Mobile gaming',
    desc: '1v1 duels for mobile gamers, with crypto on the line. Winner takes the pot. I led full-stack development: the Solana escrow programs in Rust, the React Native app, and the backend on Hono and PostgreSQL.',
    tech: 'React Native, Expo, Solana, Anchor, Rust, Bun, Hono, Drizzle, PostgreSQL',
    github: 'ikkii-org',
    live: { label: 'Visit ikkii.app', href: 'https://ikkii.app' },
  },
  {
    name: 'Piper',
    kind: 'Terminal API client',
    desc: 'Test APIs without leaving the terminal. Everything runs from the keyboard: JSON comes back highlighted, your request history is searchable, and one key exports a request as cURL.',
    tech: 'TypeScript, Bun, OpenTUI',
    github: 'termdx/piper',
    live: { label: 'Get it on npm', href: 'https://www.npmjs.com/package/@termdx/piper' },
    npm: '@termdx/piper',
  },
  {
    name: 'BlogStack',
    kind: 'Blogging platform',
    desc: 'Write a post once and publish it everywhere. I built it end to end, with server-side rendering in Remix and type-safe data access through Prisma on PostgreSQL.',
    tech: 'Remix, TypeScript, Prisma, PostgreSQL',
    github: 'shivaraj110/BlogStack-remix',
  },
  {
    name: 'ShelfCook',
    kind: 'Recipe app',
    desc: 'Recipes and meal planning with smart shopping lists, built with a team. It’s a React Native app on top of a GraphQL API and PostgreSQL.',
    tech: 'React Native, Expo, TypeScript, GraphQL, PostgreSQL',
    github: 'shivaraj110/sc-newui',
    live: { label: 'Visit ShelfCook', href: 'https://shelfcook.netlify.app/' },
  },
  {
    name: 'Flowro',
    kind: 'Landing page',
    desc: 'A prototype landing page for a SaaS agency, built for fun. It’s mostly a study in motion, with scroll and hover interactions in Framer Motion over a particle background.',
    tech: 'React, Tailwind, TypeScript, Framer Motion, tsParticles',
    github: 'shivaraj110/Flowro-landing',
    live: { label: 'Visit Flowro', href: 'https://flowro.netlify.app/' },
  },
  {
    name: 'FontAI',
    kind: 'Font finder',
    desc: 'Describe a vibe, get fonts. Gemini 2.5 Flash picks Google Fonts that match your keywords, and each one comes back as a live preview.',
    tech: 'TypeScript, React, Vite, Gemini',
    github: 'shivaraj110/fontAI',
    live: { label: 'Try FontAI', href: 'https://fontpickerai.netlify.app/' },
  },
  {
    name: 'Pomo TUI',
    kind: 'Terminal timer',
    desc: 'A pomodoro timer that lives in your terminal. It has pomodoro, break and stopwatch modes, big gradient type, and keyboard-only controls.',
    tech: 'TypeScript, Ink',
    github: 'shivaraj110/pomo-tui',
    live: { label: 'Get it on npm', href: 'https://www.npmjs.com/package/pomo-tui' },
    npm: 'pomo-tui',
  },
  {
    name: 'StoreLinks',
    kind: 'Browser extension',
    desc: 'Save links and sort them by category. You sign in with a one-time code, keep your own links, and browse curated boards for jobs, hackathons, scholarships, study material and software.',
    tech: 'TypeScript, React, Chrome API',
    github: 'shivaraj110/store-links',
  },
  {
    name: 'WebRTC Signaling',
    kind: 'Backend',
    desc: 'A server that connects two people for a peer-to-peer call. It pairs a sender with a receiver, relays their offers, answers and ICE candidates, and enforces which side may send which.',
    tech: 'TypeScript, Bun, WebSockets',
    github: 'shivaraj110/webRTC-signaling-server',
  },
]
