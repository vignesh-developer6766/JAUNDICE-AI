import { createContext, useContext, useState, type ReactNode } from 'react'

export type ExperienceMode = 'simple' | 'professional'

interface ModeContextValue {
  mode: ExperienceMode
  setMode: (mode: ExperienceMode) => void
  toggleMode: () => void
}

const STORAGE_KEY = 'jauvi_experience_mode'
const ModeContext = createContext<ModeContextValue | null>(null)

function readInitialMode(): ExperienceMode {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY)
    return saved === 'professional' ? 'professional' : 'simple'
  } catch {
    return 'simple'
  }
}

export function ModeProvider({ children }: { children: ReactNode }) {
  const [mode, setModeState] = useState<ExperienceMode>(readInitialMode)

  function setMode(next: ExperienceMode) {
    setModeState(next)
    try {
      window.localStorage.setItem(STORAGE_KEY, next)
    } catch {
      // Ignore storage restrictions in private browsing
    }
  }

  function toggleMode() {
    setMode(mode === 'simple' ? 'professional' : 'simple')
  }

  return <ModeContext.Provider value={{ mode, setMode, toggleMode }}>{children}</ModeContext.Provider>
}

export function useExperienceMode() {
  const ctx = useContext(ModeContext)
  if (!ctx) throw new Error('useExperienceMode must be used inside ModeProvider')
  return ctx
}
