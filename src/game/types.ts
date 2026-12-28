export type FilterMode = 'pg' | 'immersive'

export interface GameSettings {
  fullscreen: boolean
  sound: boolean
  filterMode: FilterMode
}

export interface GameSave {
  id: string
  name: string
  updatedAt: string
  world: {
    turn: number
    location: string
  }
}
