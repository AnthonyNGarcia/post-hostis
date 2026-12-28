export type FilterMode = 'pg' | 'immersive'
export type Gender = 'male' | 'female'

export interface GameSettings {
  fullscreen: boolean
  sound: boolean
  filterMode: FilterMode
}

export interface ChoiceOption {
  id: string
  name: string
  description: string
}

export interface PrologueState {
  step: number
  backgroundOptions: ChoiceOption[]
  calamityOptions: ChoiceOption[]
  locationOptions: ChoiceOption[]
  itemOptions: ChoiceOption[]
  backgroundId: string | null
  calamityId: string | null
  locationId: string | null
  itemId: string | null
  playerName: string
  gender: Gender | null
  coworkerName: string
  complete: boolean
}

export interface InventoryItem {
  id: string
  name: string
  quantity: number
}

export interface GameplayState {
  day: number
  time: 'Morning' | 'Afternoon' | 'Evening' | 'Night'
  location: string
  energy: number
  money: number
  food: number
  inventory: InventoryItem[]
  party: string[]
  explored: number
}

export interface GameSave {
  id: string
  name: string
  updatedAt: string
  world: {
    turn: number
    location: string
  }
  prologue: PrologueState
  game?: GameplayState
}
