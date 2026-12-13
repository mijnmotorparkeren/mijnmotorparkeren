import { describe, expect, it } from 'vitest'
import { jsonLd } from './jsonLd'

describe('jsonLd', () => {
  it('keeps a closing script tag inside the JSON string', () => {
    const out = jsonLd({ name: '</script><script>alert(1)</script>' })
    expect(out).not.toContain('</script>')
    expect(JSON.parse(out)).toEqual({ name: '</script><script>alert(1)</script>' })
  })
})
