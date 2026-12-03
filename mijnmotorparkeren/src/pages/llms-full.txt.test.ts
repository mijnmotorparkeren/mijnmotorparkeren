import { describe, expect, it } from 'vitest'
import { areaMarkdown, GET } from './llms-full.txt'
import type { Gemeente } from '@/types/gemeente'
import type { City } from '@/types/city'

describe('areaMarkdown', () => {
  it('lists known rules, POIs and sources; omits unknowns', () => {
    const md = areaMarkdown(
      {
        id: 'delft',
        name: 'Delft',
        province: 'Zuid-Holland',
        coordinates: { lat: 52, lng: 4.3 },
        lastUpdated: '2026-01-01',
        parkingRules: {
          paid: { enabled: true, rates: { hourly: 3, currency: 'EUR' } },
          restrictions: { noParking: [{ location: 'Markt', days: ['Saturday'] }] },
          motorcycleSpecific: { allowedOnSidewalk: false, notes: 'Let op.' },
        },
        sources: [{ name: 'Gemeente Delft', url: 'https://delft.nl' }],
      } as Gemeente,
      [
        {
          id: 'p',
          type: 'dedicatedMotorcycleSpot',
          name: 'Marktgarage',
          coordinates: { lat: 52.01, lng: 4.36 },
          municipalityId: 'delft',
        },
      ]
    )
    expect(md).toContain('## Delft')
    expect(md).toContain('- Sidewalk parking: not allowed')
    expect(md).toContain('- Paid parking: yes, €3.00 per hour')
    expect(md).toContain('- No parking: Markt (Saturday)')
    expect(md).toContain('- Marktgarage (motorcycle bay, 52.01, 4.36)')
    expect(md).toContain('- [Gemeente Delft](https://delft.nl)')
    expect(md).toContain('Let op.')
    expect(md).not.toContain('Paid zones')
    expect(md).not.toContain('undefined')
  })

  it('marks cities and empty rules', () => {
    const md = areaMarkdown({ id: 'abcoude', name: 'Abcoude', parent: 'de-ronde-venen' } as City)
    expect(md).toContain('Parent municipality: de-ronde-venen')
    expect(md).toContain('https://mijnmotorparkeren.nl/data/city/abcoude.json')
    expect(md).toContain('No rules known.')
  })
})

describe('GET /llms-full.txt', () => {
  it('returns 304 for a matching ETag', async () => {
    const first = await GET({ request: new Request('http://x/llms-full.txt') } as never)
    const etag = first.headers.get('ETag')!
    expect(first.status).toBe(200)
    const second = await GET({
      request: new Request('http://x/llms-full.txt', { headers: { 'If-None-Match': etag } }),
    } as never)
    expect(second.status).toBe(304)
    expect(second.headers.get('ETag')).toBe(etag)
  })
})
