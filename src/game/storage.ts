import type { GameSave, GameSettings } from './types'

export const SETTINGS_KEY = 'post-hostis.settings'
export const SAVES_KEY = 'post-hostis.saves'
export const LATEST_SAVE_KEY = 'post-hostis.latest-save'

export const defaultSettings: GameSettings = {
  fullscreen: false,
  sound: true,
  filterMode: 'pg',
}

export function loadSettings(): GameSettings {
  try {
    const stored = sessionStorage.getItem(SETTINGS_KEY)
    return stored ? { ...defaultSettings, ...JSON.parse(stored) } : defaultSettings
  } catch {
    return defaultSettings
  }
}

export function saveSettings(settings: GameSettings) {
  sessionStorage.setItem(SETTINGS_KEY, JSON.stringify(settings))
}

export function loadSaves(): GameSave[] {
  try {
    const stored = sessionStorage.getItem(SAVES_KEY)
    return stored ? JSON.parse(stored) : []
  } catch {
    return []
  }
}

export function saveGame(save: GameSave) {
  const saves = loadSaves()
  const nextSaves = [save, ...saves.filter((item) => item.id !== save.id)]
  sessionStorage.setItem(SAVES_KEY, JSON.stringify(nextSaves))
  sessionStorage.setItem(LATEST_SAVE_KEY, save.id)
}

export function deleteSave(id: string) {
  const nextSaves = loadSaves().filter((save) => save.id !== id)
  sessionStorage.setItem(SAVES_KEY, JSON.stringify(nextSaves))
}

export function loadLatestSaveId(): string | null {
  return sessionStorage.getItem(LATEST_SAVE_KEY)
}
