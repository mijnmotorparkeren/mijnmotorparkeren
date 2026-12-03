import { describe, expect, it } from 'vitest'
import { reportUrl } from './reportUrl'

describe('reportUrl', () => {
  it('prefills title, label and body', () => {
    const url = new URL(reportUrl('Gemeente Utrecht', '/gemeente/utrecht'))
    expect(url.pathname).toBe('/mijnmotorparkeren/mijnmotorparkeren/issues/new')
    expect(url.searchParams.get('title')).toBe('[Gemeente Utrecht] Fout in parkeerregels')
    expect(url.searchParams.get('labels')).toBe('data quality')
    expect(url.searchParams.get('body')).toBe(
      'Betreft pagina: https://mijnmotorparkeren.nl/gemeente/utrecht\n\n## Wat klopt er niet?\n\n<Invullen>'
    )
  })

  it('encodes awkward names', () => {
    const url = new URL(reportUrl("'s-Hertogenbosch & co", '/stad/den-bosch'))
    expect(url.searchParams.get('title')).toBe("['s-Hertogenbosch & co] Fout in parkeerregels")
  })
})
