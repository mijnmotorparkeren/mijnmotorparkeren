import React, { useState, useEffect } from 'react'
import { Search, Menu, X, ExternalLink, Coffee, BookOpen, CircleAlert } from 'lucide-react'
import { GENERAL_REPORT_URL } from '../../utils/reportUrl'

const GithubIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={2}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
    <path d="M9 18c-4.51 2-5-2-7-2" />
  </svg>
)

interface HeaderProps {
  onSearchOpen?: () => void
  onMenuToggle?: () => void
}

export const Header: React.FC<HeaderProps> = ({ onSearchOpen, onMenuToggle }) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false)

  const handleMenuToggle = () => {
    setIsMenuOpen(!isMenuOpen)
    onMenuToggle?.()
  }

  const closeMenu = () => setIsMenuOpen(false)
  const SearchControl: React.ElementType = onSearchOpen ? 'button' : 'a'

  useEffect(() => {
    if (!isMenuOpen) return
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeMenu()
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [isMenuOpen])

  return (
    <header className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-[1100]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative z-50 flex flex-wrap items-center justify-between gap-x-2 min-h-14 sm:min-h-16 py-1">
          {/* Logo and Title */}
          <a
            href="/"
            className="-ml-1.5 flex min-h-11 min-w-0 grow basis-40 items-center gap-2 rounded-lg pr-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
          >
            <img
              src="/logo.svg"
              alt=""
              className="h-8 sm:h-10 aspect-square flex-none object-contain"
              aria-hidden="true"
            />
            <span className="min-w-0">
              <span className="block truncate text-lg sm:text-xl font-semibold text-gray-900 leading-tight">
                MijnMotorParkeren.nl
              </span>
              <span className="block truncate text-xs text-gray-500">
                Even snel je motor parkeren
              </span>
            </span>
          </a>

          {/* Actions */}
          <div className="ml-auto flex flex-shrink-0 items-center gap-2 lg:gap-3">
            {/* Search Button */}
            <SearchControl
              id="search-button"
              {...(onSearchOpen ? { type: 'button', onClick: onSearchOpen } : { href: '/?zoeken' })}
              aria-keyshortcuts="Control+K Meta+K"
              className="flex items-center justify-center px-3 h-11 min-w-11 sm:h-10 pointer-coarse:h-11 bg-white border border-gray-300 hover:border-gray-400 rounded-lg transition-all duration-150 ease-out hover:shadow-sm active:scale-[0.97] active:shadow-none motion-reduce:transition-none motion-reduce:hover:shadow-none motion-reduce:active:scale-100"
            >
              <Search className="w-4 h-4 text-gray-600" aria-hidden="true" />
              <span className="sr-only sm:not-sr-only sm:inline text-sm text-gray-600 sm:ml-2">
                Zoek gemeente of stad
              </span>
              <kbd
                aria-hidden="true"
                className="hidden lg:inline-flex items-center px-2 py-1 bg-white border border-gray-300 rounded text-xs font-sans text-gray-500 ml-2"
              >
                ⌘K
              </kbd>
            </SearchControl>

            <nav aria-label="Hoofdmenu" className="hidden md:flex items-center gap-1 lg:gap-3">
              <a
                href="/p/basisregels"
                aria-label="Basisregels"
                className="group flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-lg px-2 text-sm text-gray-700 hover:text-gray-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
              >
                <BookOpen className="h-4 w-4 flex-none text-brand-green-text" aria-hidden="true" />
                <span className="hidden lg:inline underline-offset-4 group-hover:underline">
                  Basisregels
                </span>
              </a>
              <a
                href={GENERAL_REPORT_URL}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Meld probleem (opent GitHub)"
                className="group flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-lg px-2 text-sm text-gray-700 hover:text-gray-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
              >
                <CircleAlert
                  className="h-4 w-4 flex-none text-brand-green-text"
                  aria-hidden="true"
                />
                <span className="hidden lg:inline underline-offset-4 group-hover:underline">
                  Meld probleem
                </span>
              </a>
            </nav>

            <div className="hidden md:flex items-center border-l border-gray-200 pl-2">
              <a
                href="https://github.com/mijnmotorparkeren/mijnmotorparkeren"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Bekijken op GitHub"
                className="flex h-11 w-11 items-center justify-center rounded-lg text-gray-600 hover:bg-gray-100 hover:text-gray-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
              >
                <GithubIcon className="h-4 w-4" />
              </a>
              <a
                href="https://buymeacoffee.com/hawkinslabdev"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Steun mij met een koffie"
                className="flex h-11 w-11 items-center justify-center rounded-lg text-yellow-800 hover:bg-yellow-100 hover:text-yellow-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
              >
                <Coffee className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>

            {/* Mobile Menu Button */}
            <button
              onClick={handleMenuToggle}
              aria-label={isMenuOpen ? 'Sluit menu' : 'Open menu'}
              aria-expanded={isMenuOpen}
              aria-controls="mobile-menu"
              className="md:hidden p-2 min-h-11 min-w-11 flex items-center justify-center hover:bg-gray-100 rounded-lg transition-all duration-150 ease-out active:scale-[0.88] active:bg-gray-100 motion-reduce:transition-none motion-reduce:active:scale-100"
            >
              {isMenuOpen ? (
                <X className="w-5 h-5 text-gray-600" aria-hidden="true" />
              ) : (
                <Menu className="w-5 h-5 text-gray-600" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {isMenuOpen && (
          <>
            <button
              className="fixed inset-0 z-40 w-full cursor-default md:hidden"
              onClick={closeMenu}
              aria-label="Sluit menu"
              tabIndex={-1}
            />
            <div
              id="mobile-menu"
              className="absolute inset-x-0 top-full z-50 border-t border-gray-200 bg-white px-1 pb-3 pt-2 shadow-lg transition-[opacity,translate] duration-200 ease-out starting:-translate-y-2 starting:opacity-0 motion-reduce:transition-none md:hidden"
            >
              <ul className="space-y-1">
                <li>
                  <a
                    href="/p/basisregels"
                    className="flex min-h-16 items-center gap-3 rounded-lg px-3 py-3 hover:bg-gray-50 active:bg-gray-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
                  >
                    <BookOpen
                      className="h-5 w-5 flex-none text-brand-green-text"
                      aria-hidden="true"
                    />
                    <span className="min-w-0 grow">
                      <span className="block text-base font-semibold text-gray-900">
                        Basisregels
                      </span>
                      <span className="block text-sm text-gray-600">
                        De belangrijkste regels voor het parkeren
                      </span>
                    </span>
                  </a>
                </li>
                <li>
                  <a
                    href={GENERAL_REPORT_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Meld probleem (opent GitHub)"
                    className="flex min-h-16 items-center gap-3 rounded-lg px-3 py-3 hover:bg-gray-50 active:bg-gray-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
                  >
                    <CircleAlert
                      className="h-5 w-5 flex-none text-brand-green-text"
                      aria-hidden="true"
                    />
                    <span className="min-w-0 grow">
                      <span className="block text-base font-semibold text-gray-900">
                        Meld probleem
                      </span>
                      <span className="block text-sm text-gray-600">
                        Fout op de kaart of in de site
                      </span>
                    </span>
                    <ExternalLink className="h-4 w-4 flex-none text-gray-500" aria-hidden="true" />
                  </a>
                </li>
              </ul>
              <div className="mx-3 mt-3 flex flex-wrap gap-x-6 border-t border-gray-200 pt-2 text-sm text-gray-600">
                <a
                  href="https://github.com/mijnmotorparkeren/mijnmotorparkeren"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex min-h-11 items-center gap-2 rounded-lg hover:text-gray-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
                >
                  <GithubIcon className="h-4 w-4" />
                  GitHub
                </a>
                <a
                  href="https://buymeacoffee.com/hawkinslabdev"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex min-h-11 items-center gap-2 rounded-lg hover:text-gray-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
                >
                  <Coffee className="h-4 w-4 text-yellow-700" aria-hidden="true" />
                  Trakteer op een koffie
                </a>
              </div>
            </div>
          </>
        )}
      </div>
    </header>
  )
}

export default Header
