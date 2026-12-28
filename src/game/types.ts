export type FilterMode = 'pg' | 'immersive'
export type Gender = 'male' | 'female'
export type AttributeName = 'charisma' | 'intelligence' | 'strength' | 'endurance' | 'perception'
export type Attributes = Record<AttributeName, number>
export type ItemRarity = 'common' | 'useful' | 'rare' | 'exceptional'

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
  shelterId?: string
  shelterName?: string
}

export interface InventoryItem {
  id: string
  name: string
  quantity: number
  description?: string
  category?: 'food' | 'medicine' | 'tool' | 'gear' | 'weapon' | 'material' | 'valuable' | 'knowledge'
  rarity?: ItemRarity
  value?: number
  weight?: number
  bonuses?: Partial<Attributes>
  consumable?: boolean
  equipped?: boolean
}

export interface PlayerProgress {
  level: number
  xp: number
  xpToNext: number
  attributes: Attributes
  maxHealth: number
  health: number
  maxEnergy: number
  carryCapacity: number
  traitId: string | null
  traitName: string | null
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
  seenEventIds?: string[]
  player?: PlayerProgress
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
