import type { AttributeName, Attributes, InventoryItem, PlayerProgress } from './types'

export interface TraitDefinition {
  id: string
  name: string
  bonuses: Partial<Attributes>
  perk: string
  note: string
}

export const attributeDefinitions: Record<AttributeName, { name: string; summary: string; detail: string }> = {
  charisma: {
    name: 'Charisma',
    summary: 'Trust, recruitment, de-escalation, and exceptional social opportunities.',
    detail: 'Improves trading, party trust, chances to defuse conflict, recruitment odds, and the rare third option when meeting strangers or merchants. Higher charisma also raises future party and settlement capacity.',
  },
  intelligence: {
    name: 'Intelligence',
    summary: 'Crafting, identification, repairs, learning speed, and salvage value.',
    detail: 'Unlocks complex crafting and repairs, improves identification of dangerous or valuable salvage, and increases character and skill experience. The intelligence of your highest learner can accelerate the rest of the party.',
  },
  strength: {
    name: 'Strength',
    summary: 'Labor output, melee damage, access routes, rescues, and carry capacity.',
    detail: 'Raises yields from physical work, melee damage, construction progress, and the number of containers, doors, or wrecks you can force open. High strength can enable rare rescues and carrying options.',
  },
  endurance: {
    name: 'Endurance',
    summary: 'Health, energy, recovery, damage resistance, and time-efficient work.',
    detail: 'Increases maximum health and energy, energy gained from recovery, and damage resistance. A strong endurance economy makes longer expeditions and sustained project work possible.',
  },
  perception: {
    name: 'Perception',
    summary: 'Hidden finds, danger warning, ranged accuracy, and safe pathfinding.',
    detail: 'Detects concealed supplies, traps, ambushes, weak structures, toxic plants, and changes in weather before they become a crisis. It also improves ranged accuracy and unlocks careful investigative branches.',
  },
}

export const traitDefinitions: Record<string, TraitDefinition> = {
  farmer: { id: 'farmer', name: 'Farmer', bonuses: { endurance: 1, intelligence: 1, perception: 1 }, perk: 'Green Thumb', note: '+20% crop speed and yield; faster farming experience.' },
  programmer: { id: 'programmer', name: 'Programmer', bonuses: { intelligence: 2, perception: 1 }, perk: 'Machine Logic', note: 'Better electronic repairs, data recovery, and automated-system access.' },
  handyman: { id: 'handyman', name: 'Handyman', bonuses: { intelligence: 1, strength: 1, perception: 1 }, perk: 'Makeshift Master', note: 'Repairs and basic construction use fewer materials.' },
  politician: { id: 'politician', name: 'Politician', bonuses: { charisma: 3 }, perk: 'Read the Room', note: 'Stronger negotiation, recruitment, and de-escalation.' },
  teacher: { id: 'teacher', name: 'Teacher', bonuses: { charisma: 2, intelligence: 1 }, perk: 'Patient Instruction', note: 'Party members gain trust and skill experience more quickly.' },
  administrator: { id: 'administrator', name: 'Administrator', bonuses: { intelligence: 1, charisma: 1, perception: 1 }, perk: 'Keep the Ledger', note: 'Supply tracking and settlement planning are more efficient.' },
  'police-officer': { id: 'police-officer', name: 'Police Officer', bonuses: { charisma: 1, endurance: 1, perception: 1 }, perk: 'Threat Assessment', note: 'Better investigation, de-escalation, and ambush warning.' },
  firefighter: { id: 'firefighter', name: 'Firefighter', bonuses: { strength: 1, endurance: 2 }, perk: 'Enter the Inferno', note: 'Rescue, smoke resistance, first aid, and structural decisions.' },
  nurse: { id: 'nurse', name: 'Nurse', bonuses: { intelligence: 1, charisma: 1, perception: 1 }, perk: 'Steady Hands', note: 'Wounds heal faster and basic medicine costs less.' },
  doctor: { id: 'doctor', name: 'Doctor', bonuses: { intelligence: 3 }, perk: 'Clinical Eye', note: 'Greatly improves diagnosis, surgery, medicine, and toxin identification.' },
  investor: { id: 'investor', name: 'Investor', bonuses: { charisma: 2, intelligence: 1 }, perk: 'Value the Future', note: 'Better buy and sell prices, plus improved trade-route decisions.' },
  mechanic: { id: 'mechanic', name: 'Mechanic', bonuses: { strength: 1, intelligence: 2 }, perk: 'Keep It Running', note: 'Vehicle and machinery repairs use fewer parts and less energy.' },
  missionary: { id: 'missionary', name: 'Missionary', bonuses: { charisma: 2, endurance: 1 }, perk: 'Common Ground', note: 'Faster trust, morale recovery, and cooperation with unsettled groups.' },
}

const baseAttributes: Attributes = {
  charisma: 3,
  intelligence: 3,
  strength: 3,
  endurance: 3,
  perception: 3,
}

export function createPlayerProgress(backgroundId: string | null, _inventory: InventoryItem[] = []): PlayerProgress {
  const trait = backgroundId ? traitDefinitions[backgroundId] : undefined
  const attributes = { ...baseAttributes }
  Object.entries(trait?.bonuses ?? {}).forEach(([key, value]) => {
    attributes[key as AttributeName] += value ?? 0
  })
  const maxHealth = 70 + attributes.endurance * 10
  const maxEnergy = 50 + attributes.endurance * 5
  return derivePlayerStats({
    level: 1,
    xp: 0,
    xpToNext: 100,
    attributes,
    maxHealth,
    health: maxHealth,
    maxEnergy,
    carryCapacity: 18 + attributes.strength * 4,
    traitId: trait?.id ?? null,
    traitName: trait?.name ?? null,
    skillPoints: 1,
    unlockedSkills: [],
  }, _inventory)
}

export function effectiveAttributes(player: PlayerProgress, inventory: InventoryItem[]): Attributes {
  const result = { ...player.attributes }
  inventory.filter((item) => item.equipped).forEach((item) => {
    Object.entries(item.bonuses ?? {}).forEach(([key, value]) => {
      result[key as AttributeName] += value ?? 0
    })
  })
  return result
}

export function inventoryWeight(inventory: InventoryItem[]) {
  return inventory.reduce((total, item) => total + (item.weight ?? 0.2) * item.quantity, 0)
}

export function addExperience(player: PlayerProgress, baseXp: number, intelligence = player.attributes.intelligence): PlayerProgress {
  const multiplier = 1 + Math.max(0, intelligence - 3) * 0.08
  let xp = player.xp + Math.round(baseXp * multiplier)
  let level = player.level
  let xpToNext = player.xpToNext
  let skillPoints = player.skillPoints ?? 1
  while (xp >= xpToNext) {
    xp -= xpToNext
    level += 1
    skillPoints += 1
    xpToNext = Math.round(xpToNext * 1.28)
  }
  return { ...player, xp, xpToNext, level, skillPoints, unlockedSkills: player.unlockedSkills ?? [] }
}

export function restEnergy(player: PlayerProgress, base = 22) {
  return Math.round(base * (1 + Math.max(0, player.attributes.endurance - 3) * 0.12))
}

export function formatBonuses(item: InventoryItem) {
  return Object.entries(item.bonuses ?? {})
    .map(([name, value]) => `${value && value > 0 ? '+' : ''}${value ?? 0} ${name}`)
    .join(' · ')
}

export function derivePlayerStats(player: PlayerProgress, inventory: InventoryItem[]): PlayerProgress {
  const attributes = effectiveAttributes(player, inventory)
  const maxHealth = 70 + attributes.endurance * 10
  const maxEnergy = 50 + attributes.endurance * 5
  return {
    ...player,
    maxHealth,
    health: Math.max(0, Math.min(player.health, maxHealth)),
    maxEnergy,
    carryCapacity: 18 + attributes.strength * 4,
    skillPoints: player.skillPoints ?? 1,
    unlockedSkills: player.unlockedSkills ?? [],
  }
}
