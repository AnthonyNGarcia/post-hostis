export type FilterMode = 'pg' | 'immersive'
export type Gender = 'male' | 'female'
export type AttributeName = 'charisma' | 'intelligence' | 'strength' | 'endurance' | 'perception'
export type Attributes = Record<AttributeName, number>
export type ItemRarity = 'common' | 'useful' | 'rare' | 'exceptional'
export type CompanionTask = 'idle' | 'forage' | 'firewood' | 'salvage' | 'guard' | 'scout' | 'hunt' | 'garden' | 'tend-water' | 'craft' | 'train'
export type ShelterType = 'apartments' | 'road-camp' | 'river-settlement' | 'friend-house'
export type TimeOfDay = 'Morning' | 'Afternoon' | 'Evening' | 'Night'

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
  acquaintanceRelationId: string
  acquaintanceRelation: string
  acquaintanceHistory: string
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

export interface Companion {
  id: string
  name: string
  relationship: string
  description: string
  backgroundId: string | null
  attributes: Attributes
  maxHealth: number
  health: number
  maxEnergy: number
  energy: number
  trust: number
  morale: number
  inventory: InventoryItem[]
  inParty: boolean
  task: CompanionTask
  traitId: string | null
  skills: string[]
}

export interface ShelterState {
  id: string
  name: string
  type: ShelterType
  description: string
  security: number
  comfort: number
  water: number
  food: number
  population: number
  standing: number
  contributionDue: boolean
  residents: string[]
  rules: string[]
  upgrades: string[]
  lastDailyReport?: string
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
  skillPoints: number
  unlockedSkills: string[]
}

export interface GameplayState {
  day: number
  time: TimeOfDay
  location: string
  energy: number
  money: number
  food: number
  inventory: InventoryItem[]
  party?: string[]
  companions: Companion[]
  shelter: ShelterState
  explored: number
  chainDepth: number
  seenEventIds?: string[]
  player?: PlayerProgress
  craftedRecipeIds: string[]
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
