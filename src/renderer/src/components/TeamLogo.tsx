import { useState } from 'react'

interface TeamLogoProps {
  logoUrl?: string
  teamName: string
  size?: 'sm' | 'md' | 'lg'
  className?: string
}

const SIZE_CLASSES: Record<'sm' | 'md' | 'lg', { box: string; text: string }> = {
  sm: { box: 'h-5 w-5', text: 'text-[9px]' },
  md: { box: 'h-7 w-7', text: 'text-[10px]' },
  lg: { box: 'h-12 w-12', text: 'text-sm' }
}

function getTeamInitials(teamName: string): string {
  const words = teamName
    .replace(/^(ФК|FC|CF|CD|UD|SD|RC|RCD|CA|AS|AC|SC|FK)\s+/i, '')
    .trim()
    .split(/\s+/)
    .filter(Boolean)

  if (words.length === 0) return '?'
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase()
  return `${words[0][0]}${words[1][0]}`.toUpperCase()
}

export function TeamLogo({
  logoUrl,
  teamName,
  size = 'sm',
  className = ''
}: TeamLogoProps): React.JSX.Element {
  // Track which specific URL failed so switching teams automatically retries new URLs
  const [failedUrl, setFailedUrl] = useState<string | null>(null)
  const dims = SIZE_CLASSES[size]
  const showImage = Boolean(logoUrl) && failedUrl !== logoUrl

  if (showImage && logoUrl) {
    return (
      <img
        src={logoUrl}
        alt={teamName}
        loading="lazy"
        onError={() => setFailedUrl(logoUrl)}
        className={`${dims.box} shrink-0 object-contain ${className}`}
      />
    )
  }

  return (
    <span
      aria-label={teamName}
      className={`${dims.box} ${dims.text} inline-flex shrink-0 items-center justify-center rounded-full border border-slate-700/90 bg-slate-800 font-bold tracking-tight text-slate-300 ${className}`}
    >
      {getTeamInitials(teamName)}
    </span>
  )
}
