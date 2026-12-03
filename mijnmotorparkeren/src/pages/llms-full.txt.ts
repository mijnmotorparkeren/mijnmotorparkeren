/// <reference types="node" />

import type { APIRoute } from 'astro'
import { createHash } from 'node:crypto'
import { readdir, readFile } from 'node:fs/promises'
import path from 'node:path'
import type { Gemeente } from '@/types/gemeente'
import type { City } from '@/types/city'
import type { POI } from '@/types/poi'

const BASE = 'https://mijnmotorparkeren.nl'

const POI_LABELS: Record<string, string> = {
  freeStreetParking: 'free street parking',
  dedicatedMotorcycleSpot: 'motorcycle bay',
}

const yesNo = (value: boolean | undefined, yes: string, no: string) =>
  value === undefined ? [] : [value ? yes : no]

export function areaMarkdown(area: Gemeente | City, pois: POI[] = []): string {
  const isCity = 'parent' in area
  const rules = area.parkingRules
  const moto = rules?.motorcycleSpecific
  const paid = rules?.paid
  const json = `${BASE}/data/${isCity ? 'city' : 'gemeentes'}/${area.id}.json`

  const meta = [
    isCity && `Parent municipality: ${area.parent}`,
    isCity && 'City rules override the parent municipality rules inside the city area.',
    area.province && `Province: ${area.province}`,
    area.lastUpdated && `Updated: ${area.lastUpdated}`,
    `JSON: ${json}`,
  ].filter(Boolean)

  const facts = [
    ...yesNo(moto?.allowedOnSidewalk, 'Sidewalk parking: allowed', 'Sidewalk parking: not allowed'),
    ...yesNo(
      moto?.freeInPaidZones,
      'Paid zones: free for motorcycles',
      'Paid zones: motorcycles are required to pay'
    ),
    paid?.enabled === false && 'Paid parking: no',
    paid?.enabled &&
      [
        'Paid parking: yes',
        paid.rates && `€${paid.rates.hourly.toFixed(2)} per hour`,
        paid.rates?.daily && `€${paid.rates.daily.toFixed(2)} per day`,
        paid.areas?.length && `areas: ${paid.areas.join(', ')}`,
      ]
        .filter(Boolean)
        .join(', '),
    rules?.permits?.required === true &&
      `Permit required${rules.permits.types?.length ? `: ${rules.permits.types.join(', ')}` : ''}`,
    rules?.restrictions?.timeLimit && `Time limit: ${rules.restrictions.timeLimit} hours`,
    ...(rules?.restrictions?.noParking ?? []).map((zone) =>
      [`No parking: ${zone.location}`, zone.days?.length && `(${zone.days.join(', ')})`, zone.times]
        .filter(Boolean)
        .join(' ')
    ),
    ...(moto?.dedicatedSpots ?? []).map(
      (spot) => `Motorcycle bay: ${spot.location}${spot.spots ? ` (${spot.spots} spaces)` : ''}`
    ),
  ].filter(Boolean)

  const poiLines = pois.map(
    (poi) =>
      `- ${poi.name} (${POI_LABELS[poi.type] ?? poi.type}, ${poi.coordinates.lat}, ${poi.coordinates.lng})${poi.description ? `: ${poi.description}` : ''}`
  )

  const sourceLines = (area.sources ?? []).map((s) => {
    const name = s.name ?? s.url ?? 'Source'
    return `- ${s.url ? `[${name}](${s.url})` : name}${s.date ? ` (${s.date})` : ''}`
  })

  return [
    `## ${area.name}`,
    meta.join('\n'),
    facts.length ? facts.map((f) => `- ${f}`).join('\n') : 'No rules known.',
    moto?.notes,
    poiLines.length && `Parking locations:\n${poiLines.join('\n')}`,
    sourceLines.length && `Sources:\n${sourceLines.join('\n')}`,
  ]
    .filter(Boolean)
    .join('\n\n')
}

const readJsonDir = async <T>(dir: string): Promise<T[]> => {
  const full = path.join(process.cwd(), 'data', dir)
  const files = (await readdir(full)).filter((f) => f.endsWith('.json') && f !== 'index.json')
  return Promise.all(
    files.map(async (f) => JSON.parse(await readFile(path.join(full, f), 'utf-8')))
  )
}

const poiMap = async (dir: string) =>
  new Map(
    (await readJsonDir<{ municipalityId: string; pois: POI[] }>(dir)).map((f) => [
      f.municipalityId,
      f.pois,
    ])
  )

let cache: { body: string; etag: string } | null = null

async function build(): Promise<string> {
  const [gemeentes, cities, gemeentePois, cityPois] = await Promise.all([
    readJsonDir<Gemeente>('gemeentes'),
    readJsonDir<City>('city'),
    poiMap('poi'),
    poiMap('poi/city'),
  ])
  const byName = (a: { name: string }, b: { name: string }) => a.name.localeCompare(b.name, 'nl')

  return `# MijnMotorParkeren: all parking rules

> All motorcycle parking rules per Dutch municipality and city in one file. A missing fact is unknown. Check the date and sources before presenting a rule as current. Rule notes, names and descriptions are in Dutch. License: EUPL 1.2. Credit MijnMotorParkeren as the source.

\`Paid zones\` applies to paid parking zones. It does not apply to blue zones or parking discs.

# Municipalities

${gemeentes
  .filter((g) => g.type !== 'country')
  .sort(byName)
  .map((g) => areaMarkdown(g, gemeentePois.get(g.id)))
  .join('\n\n')}

# Cities

${cities
  .sort(byName)
  .map((c) => areaMarkdown(c, cityPois.get(c.id)))
  .join('\n\n')}
`
}

export const GET: APIRoute = async ({ request }) => {
  if (!cache || import.meta.env.DEV) {
    const body = await build()
    cache = { body, etag: `"${createHash('sha1').update(body).digest('base64url')}"` }
  }
  const headers = {
    ETag: cache.etag,
    'Cache-Control': import.meta.env.DEV ? 'no-cache' : 'public, max-age=3600',
  }
  if (request.headers.get('If-None-Match') === cache.etag) {
    return new Response(null, { status: 304, headers })
  }
  return new Response(cache.body, {
    headers: { ...headers, 'Content-Type': 'text/markdown; charset=utf-8' },
  })
}
