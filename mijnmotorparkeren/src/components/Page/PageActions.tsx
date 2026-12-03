import React, { useEffect, useRef, useState } from 'react'
import { ArrowUpRight, Check, Copy, Eye, MoreVertical, Pencil } from 'lucide-react'

interface PageActionsProps {
  markdownUrl: string
  editUrl: string
}

const itemClass =
  'flex min-h-10 w-full items-center gap-2.5 px-3 text-left text-sm text-gray-700 hover:bg-gray-100 hover:text-gray-900 focus:bg-gray-100 focus:text-gray-900 focus:outline-none'

export const PageActions: React.FC<PageActionsProps> = ({ markdownUrl, editUrl }) => {
  const [open, setOpen] = useState(false)
  const [copied, setCopied] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)
  const menuRef = useRef<HTMLDivElement>(null)

  const menuItems = () =>
    Array.from(menuRef.current?.querySelectorAll<HTMLElement>('[role="menuitem"]') ?? [])

  useEffect(() => {
    if (!open) return
    menuItems()[0]?.focus()
    const onPointerDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('pointerdown', onPointerDown)
    return () => document.removeEventListener('pointerdown', onPointerDown)
  }, [open])

  useEffect(() => {
    if (!copied) return
    const timer = window.setTimeout(() => setCopied(false), 2000)
    return () => window.clearTimeout(timer)
  }, [copied])

  const close = () => {
    setOpen(false)
    buttonRef.current?.focus()
  }

  const onMenuKeyDown = (e: React.KeyboardEvent) => {
    const items = menuItems()
    const index = items.indexOf(document.activeElement as HTMLElement)
    const focusAt = (i: number) => items[(i + items.length) % items.length]?.focus()
    if (e.key === 'Escape') {
      e.preventDefault()
      close()
    } else if (e.key === 'ArrowDown') {
      e.preventDefault()
      focusAt(index + 1)
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      focusAt(index - 1)
    } else if (e.key === 'Home') {
      e.preventDefault()
      focusAt(0)
    } else if (e.key === 'End') {
      e.preventDefault()
      focusAt(items.length - 1)
    } else if (e.key === 'Tab') {
      setOpen(false)
    }
  }

  const copyPage = async () => {
    try {
      const response = await fetch(markdownUrl)
      if (!response.ok) throw new Error(String(response.status))
      await navigator.clipboard.writeText(await response.text())
      setCopied(true)
    } catch {
      window.open(markdownUrl, '_blank', 'noopener,noreferrer')
    }
  }

  return (
    <div ref={rootRef} className="relative flex-none">
      <button
        ref={buttonRef}
        type="button"
        id="page-actions-toggle"
        aria-label="Pagina-opties"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls="page-actions-menu"
        onClick={() => setOpen((value) => !value)}
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown' && !open) {
            e.preventDefault()
            setOpen(true)
          }
        }}
        className="flex size-11 items-center justify-center rounded-lg text-gray-500 hover:bg-gray-100 hover:text-gray-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
      >
        <MoreVertical className="size-5" aria-hidden="true" />
      </button>

      {open && (
        <div
          ref={menuRef}
          id="page-actions-menu"
          role="menu"
          aria-labelledby="page-actions-toggle"
          onKeyDown={onMenuKeyDown}
          className="absolute right-0 top-full z-30 mt-1 w-60 rounded-lg border border-gray-200 bg-white py-1.5 shadow-lg"
        >
          <button
            type="button"
            role="menuitem"
            tabIndex={-1}
            onClick={copyPage}
            className={itemClass}
          >
            {copied ? (
              <Check className="size-4 flex-none text-brand-green-text" aria-hidden="true" />
            ) : (
              <Copy className="size-4 flex-none" aria-hidden="true" />
            )}
            {copied ? 'Gekopieerd' : 'Kopieer pagina'}
          </button>
          <a
            role="menuitem"
            tabIndex={-1}
            href={markdownUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={itemClass}
          >
            <Eye className="size-4 flex-none" aria-hidden="true" />
            <span className="grow">Bekijk als Markdown</span>
            <span className="sr-only">(opent in nieuw tabblad)</span>
            <ArrowUpRight className="size-3.5 flex-none text-gray-400" aria-hidden="true" />
          </a>
          <div role="separator" className="my-1.5 border-t border-gray-200" />
          <a
            role="menuitem"
            tabIndex={-1}
            href={editUrl}
            target="_blank"
            rel="noopener noreferrer nofollow"
            className={itemClass}
          >
            <Pencil className="size-4 flex-none" aria-hidden="true" />
            <span className="grow">Bewerk op GitHub</span>
            <span className="sr-only">(opent in nieuw tabblad)</span>
            <ArrowUpRight className="size-3.5 flex-none text-gray-400" aria-hidden="true" />
          </a>
        </div>
      )}
      <span className="sr-only" aria-live="polite">
        {copied ? 'Pagina gekopieerd' : ''}
      </span>
    </div>
  )
}

export default PageActions
