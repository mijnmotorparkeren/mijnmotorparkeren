import type { APIRoute } from 'astro'

const sources = import.meta.glob<string>('./*.md', { query: '?raw', import: 'default', eager: true })

export const GET: APIRoute = ({ params }) => {
  const raw = sources[`./${params.slug}.md`]
  if (!raw) return new Response('Niet gevonden', { status: 404 })
  const body = raw.replace(/^---\n[\s\S]*?\n---\n/, '')
  const heading = raw.match(/^heading: (.+)$/m)?.[1]
  return new Response(heading ? `# ${heading}\n${body}` : body, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  })
}
