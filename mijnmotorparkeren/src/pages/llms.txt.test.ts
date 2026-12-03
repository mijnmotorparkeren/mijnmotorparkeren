import { describe, expect, it } from 'vitest'
import { buildLlmsTxt } from './llms.txt'

describe('buildLlmsTxt', () => {
  it('lists gemeentes and cities, skips countries', () => {
    const md = buildLlmsTxt(
      [
        { id: 'delft', name: 'Delft', province: 'Zuid-Holland', parkingStatus: 'paid_parking' },
        { id: 'belgie', type: 'country', name: 'België', parkingStatus: 'no_info' },
      ],
      [{ id: 'abcoude', name: 'Abcoude', parent: 'de-ronde-venen' }]
    )
    expect(md).toContain(
      '- [Delft](https://mijnmotorparkeren.nl/data/gemeentes/delft.json): Zuid-Holland, betaald parkeren'
    )
    expect(md).toContain(
      '- [Abcoude](https://mijnmotorparkeren.nl/data/city/abcoude.json): binnen gemeente de-ronde-venen'
    )
    expect(md).not.toContain('België')
  })
})
