import React, { useEffect, useState } from 'react'
import { clsx } from 'clsx'

interface Heading {
  slug: string
  text: string
}

const OFFSET = 140

export const TableOfContents: React.FC<{ headings: Heading[] }> = ({ headings }) => {
  const [active, setActive] = useState('_top')
  const entries = [{ slug: '_top', text: 'Overzicht' }, ...headings]

  useEffect(() => {
    const update = () => {
      let current = '_top'
      for (const { slug } of headings) {
        const top = document.getElementById(slug)?.getBoundingClientRect().top
        if (top !== undefined && top <= OFFSET) current = slug
      }
      const atBottom =
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2
      if (atBottom && headings.length > 0) current = headings[headings.length - 1].slug
      setActive(current)
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    return () => window.removeEventListener('scroll', update)
  }, [headings])

  return (
    <nav aria-labelledby="toc-title">
      <p id="toc-title" className="text-sm font-semibold text-gray-900">
        Op deze pagina
      </p>
      <ul className="mt-3 border-l border-gray-200">
        {entries.map(({ slug, text }) => (
          <li key={slug}>
            <a
              href={`#${slug}`}
              aria-current={active === slug ? 'location' : undefined}
              className={clsx(
                '-ml-px block border-l-2 py-1.5 pl-4 text-sm transition-colors motion-reduce:transition-none focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-400',
                active === slug
                  ? 'border-brand-green-text font-medium text-gray-900'
                  : 'border-transparent text-gray-600 hover:border-gray-300 hover:text-gray-900'
              )}
            >
              {text}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  )
}

export default TableOfContents
