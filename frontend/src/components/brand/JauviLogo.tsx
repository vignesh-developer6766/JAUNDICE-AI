interface JauviLogoProps {
  variant?: 'icon' | 'full'
  theme?: 'light' | 'dark' | 'mono'
  size?: number
}

export function JauviLogo({ variant = 'icon', theme = 'light', size = 34 }: JauviLogoProps) {
  const eyeStroke = theme === 'dark' ? '#FFFFFF' : theme === 'mono' ? 'currentColor' : '#142B45'
  const irisFill = theme === 'mono' ? 'none' : '#E9B949'
  const irisStroke = theme === 'mono' ? 'currentColor' : 'none'
  const pupilFill = theme === 'mono' ? 'currentColor' : '#142B45'
  const curveStroke = theme === 'mono' ? 'currentColor' : '#087F8C'

  const icon = (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      role="img"
      aria-label="JAUVI HEALTH Vision of Care logo"
      className="jauvi-logo-icon"
    >
      <path
        d="M6 31C13.5 17 22.8 12 32 12C41.2 12 50.5 17 58 31C50.5 42.5 41.2 47 32 47C22.8 47 13.5 42.5 6 31Z"
        fill="none"
        stroke={eyeStroke}
        strokeWidth="4"
        strokeLinejoin="round"
      />
      <circle
        cx="32"
        cy="29.5"
        r="10"
        fill={irisFill}
        stroke={irisStroke}
        strokeWidth={theme === 'mono' ? 3.5 : 0}
      />
      <circle cx="32" cy="29.5" r="4.5" fill={pupilFill} />
      {theme !== 'mono' && <circle cx="35.5" cy="26.2" r="1.9" fill="#FFFFFF" />}
      <path
        d="M10 42.5C17.5 52 25 55.5 32 55.5C39 55.5 46.5 52 54 42.5"
        fill="none"
        stroke={curveStroke}
        strokeWidth="4.5"
        strokeLinecap="round"
      />
    </svg>
  )

  if (variant === 'icon') return icon

  return (
    <span className="jauvi-brand-lockup">
      {icon}
      <span className="jauvi-brand-text">
        <strong>JAUVI HEALTH</strong>
        <small>See the Signs. Understand the Risk. Take Action.</small>
      </span>
    </span>
  )
}
