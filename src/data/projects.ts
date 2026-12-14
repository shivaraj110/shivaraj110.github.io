export interface Project {
  name: string
  tag: string
  desc: string
  tech: string
  // omitted for private client repos
  github?: string
  live?: string
  npm?: string
  // link to a blog post about the project
  blog?: string
  freelance?: boolean
}

export const projects: Project[] = [
  {
    name: 'ghost.blog',
    tag: 'SaaS / AI',
    desc: 'Founding engineer on an AI publishing SaaS that writes and auto-publishes SEO articles to WordPress. Re-architected its 17-stage generation pipeline onto BullMQ/Redis workers with stage-level resume and live WebSocket progress, and built Stripe-metered credits and the WordPress connector plugin.',
    tech: 'Next.js, Supabase, Drizzle, PostgreSQL, BullMQ, Redis, Gemini, Stripe, Payload CMS, Bun WebSockets, WordPress (PHP)',
    live: 'https://ghost.blog',
    blog: 'https://blog.shivaraj110.com/post/rearchitecting-ai-content-pipeline-bullmq-redis-websockets',
    freelance: true,
  },
  {
    name: 'Codrop',
    tag: 'Dev tool / P2P',
    desc: 'Dropbox for devs — working directories synced live across machines and cloud agents. Built the Rust sync daemon: BLAKE3 content-addressed chunking, vector clocks for conflict resolution, and end-to-end encrypted QUIC transport with public-key auth and hole-punch/relay NAT traversal.',
    tech: 'Rust, QUIC, iroh, Ed25519',
    github: 'termdx/Codrop',
  },
  {
    name: 'Ikkii',
    tag: 'Mobile / Crypto',
    desc: '1v1 crypto duels for mobile gamers, winner takes the pot. Led full-stack development across trustless Solana escrow programs written in Rust with Anchor, the React Native/Expo app, and a Hono + PostgreSQL backend.',
    tech: 'React Native, Expo, Solana, Anchor, Rust, Bun, Hono, Drizzle, PostgreSQL',
    github: 'ikkii-org',
    live: 'https://ikkii.app',
  },
  {
    name: 'Piper',
    tag: 'Terminal',
    desc: 'Test APIs without leaving the terminal. Built a keyboard-driven TUI with syntax-highlighted JSON, searchable request history and one-key cURL export, on a protocol-agnostic core designed to extend to WebSocket streams and chained requests.',
    tech: 'TypeScript, Bun, OpenTUI',
    github: 'termdx/piper',
    live: 'https://www.npmjs.com/package/@termdx/piper',
    npm: '@termdx/piper',
  },
  {
    name: 'BlogStack',
    tag: 'Full-stack',
    desc: 'Blogging platform with cross-posting — write once, publish everywhere. Built it end-to-end with Remix server-side rendering and type-safe data access through Prisma on PostgreSQL.',
    tech: 'Remix, TypeScript, Prisma',
    github: 'shivaraj110/BlogStack-remix',
    live: 'https://blogstack-ruby.vercel.app',
  },
  {
    name: 'ShelfCook',
    tag: 'Mobile',
    desc: 'Recipe and meal-planning app with smart shopping lists, built as a team project. A React Native mobile client backed by a GraphQL API over PostgreSQL.',
    tech: 'React Native, Expo, TypeScript, GraphQL, PostgreSQL',
    github: 'shivaraj110/sc-newui',
    live: 'https://shelfcook.netlify.app/',
  },
  {
    name: 'Flowro Landing',
    tag: 'Web',
    desc: 'Prototype landing page for a SaaS agency, built for fun. Focused on motion — scroll and hover micro-interactions with Framer Motion over a tsParticles background.',
    tech: 'React, Tailwind, TypeScript',
    github: 'shivaraj110/Flowro-landing',
    live: 'https://flowro.netlify.app/',
  },
  {
    name: 'FontAI',
    tag: 'AI / Web',
    desc: 'Describe a vibe, get fonts. Wired Gemini 2.5 Flash with a structured-output schema to return Google Fonts matching your keywords, then rendered each one as a live preview card.',
    tech: 'TypeScript, React, Vite',
    github: 'shivaraj110/fontAI',
    live: 'https://fontpickerai.netlify.app/',
  },
  {
    name: 'Pomo TUI',
    tag: 'Terminal',
    desc: 'Pomodoro timer that lives in your terminal. Built with React Ink — pomodoro, break and stopwatch modes, big gradient type, fullscreen and keyboard-only controls. Published on npm.',
    tech: 'TypeScript, Ink',
    github: 'shivaraj110/pomo-tui',
    live: 'https://www.npmjs.com/package/pomo-tui',
    npm: 'pomo-tui',
  },
  {
    name: 'StoreLinks',
    tag: 'Extension',
    desc: 'Browser extension for saving categorized links. Built a Manifest V3 React popup with OTP auth, personal link management, and curated boards for jobs, hackathons, scholarships, study material and software.',
    tech: 'TypeScript, Chrome API',
    github: 'shivaraj110/store-links',
  },
  {
    name: 'WebRTC Signaling',
    tag: 'Backend',
    desc: 'Signaling server for peer-to-peer WebRTC calls. Built on Bun + ws: pairs a sender and receiver, relays SDP offers/answers and ICE candidates, and enforces which peer may offer or answer.',
    tech: 'TypeScript, WebSockets',
    github: 'shivaraj110/webRTC-signaling-server',
  },
]
