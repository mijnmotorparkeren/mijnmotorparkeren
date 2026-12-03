const NEW_ISSUE = 'https://github.com/mijnmotorparkeren/mijnmotorparkeren/issues/new'
const SITE = 'https://mijnmotorparkeren.nl'

export function reportUrl(name: string, path: string): string {
  const params = new URLSearchParams({
    title: `[${name}] Fout in parkeerregels`,
    labels: 'data quality',
    body: `Betreft pagina: ${SITE}${path}\n\n## Wat klopt er niet?\n\n<Invullen>`,
  })
  return `${NEW_ISSUE}?${params}`
}

export const GENERAL_REPORT_URL = NEW_ISSUE
