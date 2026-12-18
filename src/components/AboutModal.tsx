import { useEffect, useRef } from 'react'
import type { KeyboardEvent as ReactKeyboardEvent, MouseEvent } from 'react'
import { open } from '@tauri-apps/plugin-shell'
import { XIcon } from '../icons'
import type { Dict } from '../i18n'

const WEBSITE_URL = 'https://akiromusic.com'

interface AboutModalProps {
  t: Dict
  version: string
  onClose: () => void
}

export function AboutModal({ t, version, onClose }: AboutModalProps) {
  const closeButtonRef = useRef<HTMLButtonElement>(null)
  const previouslyFocused = useRef<HTMLElement | null>(null)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  // Move focus into the dialog when it opens and hand it back to the
  // trigger element when it closes — aria-modal alone doesn't move focus.
  useEffect(() => {
    previouslyFocused.current = document.activeElement as HTMLElement | null
    closeButtonRef.current?.focus()
    return () => previouslyFocused.current?.focus()
  }, [])

  // Simple focus trap: keep Tab cycling inside the dialog.
  const trapTab = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    if (e.key !== 'Tab') return
    const focusables = e.currentTarget.querySelectorAll<HTMLElement>(
      'button, a[href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    )
    const first = focusables[0]
    const last = focusables[focusables.length - 1]
    if (!first || !last) return
    const active = document.activeElement
    if (e.shiftKey && (active === first || active === e.currentTarget)) {
      e.preventDefault()
      last.focus()
    } else if (!e.shiftKey && active === last) {
      e.preventDefault()
      first.focus()
    }
  }

  // target="_blank" is blocked by the Tauri webview; the shell plugin opens
  // the link in the system browser instead.
  const handleOpenLink = (e: MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault()
    open(WEBSITE_URL).catch(console.error)
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="modal-content glass-surface"
        role="dialog"
        aria-modal="true"
        aria-label={t.about}
        onClick={(e) => e.stopPropagation()}
        onKeyDown={trapTab}
      >
        <div className="modal-header">
          <h2>{t.about} AkiClick</h2>
          <button ref={closeButtonRef} className="icon-btn" onClick={onClose} aria-label={t.close} title={t.close}>
            <XIcon />
          </button>
        </div>
        <div className="modal-body">
          <img src="/icon.png" alt="AkiClick" className="about-logo" />
          <div className="about-version">
            {t.version} {version || '—'}
          </div>
          <p className="about-desc">{t.description}</p>
          <div className="about-author">
            <div className="author-name">{t.author}: Akiro</div>
            <a href={WEBSITE_URL} onClick={handleOpenLink} className="author-link">
              akiromusic.com
            </a>
          </div>
        </div>
      </div>
    </div>
  )
}
