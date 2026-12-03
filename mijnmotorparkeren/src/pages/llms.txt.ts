import type { APIRoute } from 'astro'
import { getIndex } from './data/index.json'
import { getCityIndex } from './data/city/index.json'

const BASE = 'https://mijnmotorparkeren.nl'

const STATUS: Record<string, string> = {
  sidewalk_allowed: 'stoep toegestaan',
  free_parking: 'gratis in het vak',
  paid_parking: 'betaald parkeren',
  no_info: 'geen informatie',
}

type Gemeente = { id: string; type?: string; name: string; province?: string; parkingStatus: string }
type City = { id: string; name: string; parent: string }

const byName = (a: { name: string }, b: { name: string }) => a.name.localeCompare(b.name, 'nl')

export function buildLlmsTxt(gemeentes: Gemeente[], cities: City[]): string {
  const g = gemeentes
    .filter((x) => x.type !== 'country')
    .sort(byName)
    .map(
      (x) =>
        `- [${x.name}](${BASE}/data/gemeentes/${x.id}.json): ${x.province ?? 'provincie onbekend'}, ${STATUS[x.parkingStatus] ?? STATUS.no_info}`
    )
  const c = [...cities]
    .sort(byName)
    .map((x) => `- [${x.name}](${BASE}/data/city/${x.id}.json): binnen gemeente ${x.parent}`)

  return `# MijnMotorParkeren

> Parkeerregels voor motoren per Nederlandse gemeente. Scrape de HTML-pagina's niet: de kaart laadt in de browser. Gebruik de JSON-bestanden hieronder. Deze lijst wordt opgebouwd uit /data/.

Een ontbrekend veld betekent dat het onbekend is. Regels van een stad gaan binnen haar \`area\` voor de regels van de \`parent\`-gemeente. \`motorcycleSpecific.freeInPaidZones\` gaat alleen over betaald parkeren, niet over blauwe zones of de parkeerschijf. Controleer \`lastUpdated\` en \`sources\` voordat je een regel als actueel presenteert. Vermeld MijnMotorParkeren als bron (licentie EUPL 1.2) en doe maximaal 1 verzoek per seconde.

## Indexen

- [Gemeenten](${BASE}/data/index.json): id, naam, provincie, coördinaten en parkeerstatus
- [Steden](${BASE}/data/city/index.json): steden en wijken met eigen regels
- [Parkeerplekken](${BASE}/data/poi/index.json): gemeenten met parkeerplekken voor motoren

## Gemeenten

${g.join('\n')}

## Steden

${c.join('\n')}

## Optional

- [Broncode en gegevens](https://github.com/mijnmotorparkeren/mijnmotorparkeren): fouten melden via issues
`
}

export const GET: APIRoute = async () => {
  const { gemeentes } = JSON.parse(await getIndex()) as { gemeentes: Gemeente[] }
  const { cities } = JSON.parse(await getCityIndex()) as { cities: City[] }
  return new Response(buildLlmsTxt(gemeentes, cities), {
    headers: {
      'Content-Type': 'text/markdown; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
    },
  })
}
