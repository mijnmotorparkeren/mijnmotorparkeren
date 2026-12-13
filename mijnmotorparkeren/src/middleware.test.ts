import { describe, expect, it } from 'vitest'
import { onRequest } from './middleware'

async function headersFor(pathname: string) {
  const context = { url: new URL(`https://mijnmotorparkeren.nl${pathname}`) } as Parameters<
    typeof onRequest
  >[0]
  const response = (await onRequest(context, async () => new Response('ok'))) as Response
  return response.headers
}

describe('security headers', () => {
  it('sends a content security policy on pages', async () => {
    const csp = (await headersFor('/stad/amsterdam')).get('Content-Security-Policy') ?? ''
    expect(csp).toContain("default-src 'self'")
    expect(csp).toContain("object-src 'none'")
    expect(csp).toContain("frame-ancestors 'self'")
  })

  it('blocks framing by other sites and content sniffing', async () => {
    const headers = await headersFor('/')
    expect(headers.get('X-Frame-Options')).toBe('SAMEORIGIN')
    expect(headers.get('X-Content-Type-Options')).toBe('nosniff')
    expect(headers.get('Referrer-Policy')).toBe('strict-origin-when-cross-origin')
  })
})
