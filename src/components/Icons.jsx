export function IconSpinner({ className = 'w-3.5 h-3.5' }) {
  return (
    <svg aria-hidden="true" className={`${className} spin-fast`} viewBox="0 0 16 16" fill="none">
      <circle
        cx="8"
        cy="8"
        r="6"
        stroke="currentColor"
        strokeWidth="2"
        strokeDasharray="28"
        strokeLinecap="round"
      />
    </svg>
  )
}

export function IconUpload({ className = 'w-3.5 h-3.5' }) {
  return (
    <svg aria-hidden="true" className={className} fill="none" viewBox="0 0 16 16" stroke="currentColor" strokeWidth="1.5">
      <path d="M8 10V2.5M4.75 5.5L8 2.25 11.25 5.5M2.5 11.5V13a1 1 0 001 1h9a1 1 0 001-1v-1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export function IconDownload({ className = 'w-3.5 h-3.5' }) {
  return (
    <svg aria-hidden="true" className={className} fill="none" viewBox="0 0 16 16" stroke="currentColor" strokeWidth="1.5">
      <path d="M8 2.5v7.5M4.75 7L8 10.25 11.25 7M2.5 11.5V13a1 1 0 001 1h9a1 1 0 001-1v-1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export function IconSun({ className = 'w-3.5 h-3.5' }) {
  return (
    <svg aria-hidden="true" className={className} fill="none" viewBox="0 0 16 16" stroke="currentColor" strokeWidth="1.5">
      <circle cx="8" cy="8" r="2.75" />
      <path d="M8 1.5v1.75M8 12.75v1.75M1.5 8h1.75M12.75 8h1.75M3.4 3.4l1.25 1.25M11.35 11.35l1.25 1.25M3.4 12.6l1.25-1.25M11.35 4.65l1.25-1.25" strokeLinecap="round" />
    </svg>
  )
}

export function IconMoon({ className = 'w-3.5 h-3.5' }) {
  return (
    <svg aria-hidden="true" className={className} fill="none" viewBox="0 0 16 16" stroke="currentColor" strokeWidth="1.5">
      <path d="M13.5 10.25A5.75 5.75 0 015.75 2.5a5.75 5.75 0 107.75 7.75z" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export function IconSidebar({ className = 'w-3.5 h-3.5' }) {
  return (
    <svg aria-hidden="true" className={className} fill="none" viewBox="0 0 16 16" stroke="currentColor" strokeWidth="1.5">
      <rect x="2" y="2.5" width="12" height="11" rx="1.75" />
      <path d="M10 2.5v11" />
    </svg>
  )
}

export function IconSpin({ className = 'w-3.5 h-3.5' }) {
  return (
    <svg aria-hidden="true" className={className} fill="none" viewBox="0 0 16 16" stroke="currentColor" strokeWidth="1.5">
      <path d="M13.5 8a5.5 5.5 0 11-1.35-3.6M13.5 2.5v2.4h-2.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export function IconTarget({ className = 'w-3.5 h-3.5' }) {
  return (
    <svg aria-hidden="true" className={className} fill="none" viewBox="0 0 16 16" stroke="currentColor" strokeWidth="1.5">
      <circle cx="8" cy="8" r="2.5" />
      <path d="M8 1.5v2M8 12.5v2M1.5 8h2M12.5 8h2" strokeLinecap="round" />
    </svg>
  )
}

export function IconRuler({ className = 'w-3.5 h-3.5' }) {
  return (
    <svg aria-hidden="true" className={className} fill="none" viewBox="0 0 16 16" stroke="currentColor" strokeWidth="1.5">
      <path d="M2.5 10.5l8-8 3 3-8 8-3-3z" strokeLinejoin="round" />
      <path d="M6.25 6.75l1.25 1.25M8.25 4.75l1 1M4.25 8.75l1 1" strokeLinecap="round" />
    </svg>
  )
}

export function IconFog({ className = 'w-3.5 h-3.5' }) {
  return (
    <svg aria-hidden="true" className={className} fill="none" viewBox="0 0 16 16" stroke="currentColor" strokeWidth="1.5">
      <path d="M2.5 5.5h11M4 8.5h8M2.5 11.5h11" strokeLinecap="round" />
    </svg>
  )
}

export function IconCamera({ className = 'w-3.5 h-3.5' }) {
  return (
    <svg aria-hidden="true" className={className} fill="none" viewBox="0 0 16 16" stroke="currentColor" strokeWidth="1.5">
      <path d="M2.5 5.5h2l1-1.5h5l1 1.5h2a1 1 0 011 1v6a1 1 0 01-1 1h-11a1 1 0 01-1-1v-6a1 1 0 011-1z" strokeLinejoin="round" />
      <circle cx="8" cy="9.25" r="2" />
    </svg>
  )
}

export function IconLink({ className = 'w-3.5 h-3.5' }) {
  return (
    <svg aria-hidden="true" className={className} fill="none" viewBox="0 0 16 16" stroke="currentColor" strokeWidth="1.5">
      <path d="M6.5 9.5l3-3M5.75 11.25l-1 1a2.12 2.12 0 01-3-3l1-1M10.25 4.75l1-1a2.12 2.12 0 013 3l-1 1" strokeLinecap="round" />
    </svg>
  )
}

export function IconSearch({ className = 'w-3.5 h-3.5' }) {
  return (
    <svg aria-hidden="true" className={className} fill="none" viewBox="0 0 16 16" stroke="currentColor" strokeWidth="1.5">
      <circle cx="7" cy="7" r="4.25" />
      <path d="M10.25 10.25L13.5 13.5" strokeLinecap="round" />
    </svg>
  )
}

export function IconClose({ className = 'w-3.5 h-3.5' }) {
  return (
    <svg aria-hidden="true" className={className} fill="none" viewBox="0 0 16 16" stroke="currentColor" strokeWidth="1.5">
      <path d="M4 4l8 8M12 4l-8 8" strokeLinecap="round" />
    </svg>
  )
}

export function IconChevronDown({ className = 'w-3 h-3' }) {
  return (
    <svg aria-hidden="true" className={className} fill="none" viewBox="0 0 16 16" stroke="currentColor" strokeWidth="1.5">
      <path d="M4 6l4 4 4-4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export function IconArrowRight({ className = 'w-3.5 h-3.5' }) {
  return (
    <svg aria-hidden="true" className={className} fill="none" viewBox="0 0 16 16" stroke="currentColor" strokeWidth="1.5">
      <path d="M3 8h10M9 4l4 4-4 4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export function IconSequence({ className = 'w-3.5 h-3.5' }) {
  return (
    <svg aria-hidden="true" className={className} fill="none" viewBox="0 0 16 16" stroke="currentColor" strokeWidth="1.5">
      <rect x="2" y="5" width="3" height="6" rx="0.75" />
      <rect x="6.5" y="5" width="3" height="6" rx="0.75" />
      <rect x="11" y="5" width="3" height="6" rx="0.75" />
    </svg>
  )
}

export function IconTrash({ className = 'w-3.5 h-3.5' }) {
  return (
    <svg aria-hidden="true" className={className} fill="none" viewBox="0 0 16 16" stroke="currentColor" strokeWidth="1.5">
      <path d="M3 4.5h10M6 4.5V3a.75.75 0 01.75-.75h2.5A.75.75 0 0110 3v1.5M4.5 4.5l.6 8.25a1 1 0 001 .95h3.8a1 1 0 001-.95l.6-8.25" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export function IconKeyboard({ className = 'w-3.5 h-3.5' }) {
  return (
    <svg aria-hidden="true" className={className} fill="none" viewBox="0 0 16 16" stroke="currentColor" strokeWidth="1.5">
      <rect x="1.75" y="3.5" width="12.5" height="9" rx="1.5" />
      <path d="M4.5 6.5h1M7.5 6.5h1M10.5 6.5h1M5 9.5h6" strokeLinecap="round" />
    </svg>
  )
}

export function IconCheck({ className = 'w-3.5 h-3.5' }) {
  return (
    <svg aria-hidden="true" className={className} fill="none" viewBox="0 0 16 16" stroke="currentColor" strokeWidth="1.75">
      <path d="M3.5 8.25l3 3 6-6.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export function IconCube({ className = 'w-3.5 h-3.5' }) {
  return (
    <svg aria-hidden="true" className={className} fill="none" viewBox="0 0 16 16" stroke="currentColor" strokeWidth="1.5">
      <path d="M8 2L13.2 5v6L8 14 2.8 11V5L8 2z" strokeLinejoin="round" />
      <path d="M8 8V14M8 8l5.2-3M8 8L2.8 5" strokeLinecap="round" />
    </svg>
  )
}
