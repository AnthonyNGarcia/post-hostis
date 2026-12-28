import type { AttributeName, Attributes } from './types'

export type SkillBranch = 'survival' | 'crafting' | 'medicine' | 'diplomacy' | 'construction'

export interface SkillDefinition {
  id: string
  name: string
  branch: SkillBranch
  tier: number
  cost: number
  description: string
  unlocks: string
  prerequisite?: string
  requirement?: { attribute: AttributeName; minimum: number }
}

export const skillBranches: Record<SkillBranch, { name: string; color: string; summary: string }> = {
  survival: { name: 'Survival', color: '#80966b', summary: 'Explore farther, identify food and danger, conserve energy, and improve field harvesting.' },
  crafting: { name: 'Crafting', color: '#bb8e57', summary: 'Recover components, unlock recipes, identify salvage, and build reliable tools from poor material.' },
  medicine: { name: 'Medicine', color: '#8ba8aa', summary: 'Treat injury and disease, use scarce supplies efficiently, and protect the party during toxic exposure.' },
  diplomacy: { name: 'Diplomacy', color: '#b8a36f', summary: 'Negotiate conflict, improve trade, recruit unusual companions, and grow settlement trust.' },
  construction: { name: 'Construction', color: '#9a7661', summary: 'Build shelter systems, unlock repeating jobs, improve safety, and construct farming infrastructure.' },
}

export const skillDefinitions: SkillDefinition[] = [
  { id: 'weather-eye', name: 'Weather Eye', branch: 'survival', tier: 1, cost: 1, description: 'Read sky, wind, and pressure before a route turns dangerous.', unlocks: '−3 energy on first-leg exploration; opens safer weather routes.' },
  { id: 'field-forager', name: 'Field Forager', branch: 'survival', tier: 1, cost: 1, description: 'Separate edible plants from lookalikes and recover more useful food.', unlocks: '+1 food from forage tasks; unlocks seed and edible-plant event choices.' },
  { id: 'quiet-foot', name: 'Quiet Foot', branch: 'survival', tier: 2, cost: 1, description: 'Choose paths that leave fewer tracks and fewer witnesses.', unlocks: 'Unlocks retreat, ambush-avoidance, and quiet scouting options.', prerequisite: 'weather-eye' },
  { id: 'pathfinder', name: 'Pathfinder', branch: 'survival', tier: 3, cost: 1, description: 'Carry a route in memory and recognize when the short path is false.', unlocks: '−5 energy from depth 2+ exploration; unlocks farther scenarios.', prerequisite: 'quiet-foot', requirement: { attribute: 'perception', minimum: 5 } },
  { id: 'long-range-scout', name: 'Long-Range Scout', branch: 'survival', tier: 4, cost: 2, description: 'Read the country as one connected system of routes, supplies, and threats.', unlocks: 'Depth 4 events can reveal rare caches and distant communities.', prerequisite: 'pathfinder', requirement: { attribute: 'perception', minimum: 7 } },

  { id: 'salvage-eye', name: 'Salvage Eye', branch: 'crafting', tier: 1, cost: 1, description: 'Recognize reusable parts and avoid carrying worthless weight.', unlocks: '+1 scrap from successful salvage tasks; unlocks recovered-component identification.' },
  { id: 'makeshift-tools', name: 'Makeshift Tools', branch: 'crafting', tier: 1, cost: 1, description: 'Turn common materials into tools that do one job reliably.', unlocks: 'Unlocks field repair kit, spear, sling, and improvised bandage recipes.' },
  { id: 'field-engineer', name: 'Field Engineer', branch: 'crafting', tier: 2, cost: 1, description: 'Reason through broken machines before spending irreplaceable parts.', unlocks: 'Unlocks radio, generator, water filter, and battery repair recipes.', prerequisite: 'salvage-eye' },
  { id: 'precision-work', name: 'Precision Work', branch: 'crafting', tier: 3, cost: 1, description: 'Perform delicate repairs under bad lighting with incomplete tools.', unlocks: 'AI and electronics event choices; reduces complex recipe material costs.', prerequisite: 'field-engineer', requirement: { attribute: 'intelligence', minimum: 6 } },
  { id: 'master-fabricator', name: 'Master Fabricator', branch: 'crafting', tier: 4, cost: 2, description: 'Design mechanisms rather than merely reverse-engineering them.', unlocks: 'Late recipes, vehicle restoration, and advanced workshop actions.', prerequisite: 'precision-work', requirement: { attribute: 'intelligence', minimum: 8 } },

  { id: 'first-aid', name: 'First Aid', branch: 'medicine', tier: 1, cost: 1, description: 'Stop bleeding, recognize shock, and use basic medical supplies safely.', unlocks: '+50% healing from field dressings; unlocks wound treatment choices.' },
  { id: 'clean-water', name: 'Clean Water', branch: 'medicine', tier: 1, cost: 1, description: 'Identify contamination and make limited water supplies safer.', unlocks: 'Unlocks water testing, purification, and toxin-strip options.' },
  { id: 'field-diagnosis', name: 'Field Diagnosis', branch: 'medicine', tier: 2, cost: 1, description: 'Separate disease, injury, poison, and fear by observation.', unlocks: 'Early identification of outbreaks and toxic salvage.', prerequisite: 'first-aid' },
  { id: 'trauma-care', name: 'Trauma Care', branch: 'medicine', tier: 3, cost: 1, description: 'Manage crush injury, severe wounds, and extraction aftercare.', unlocks: 'Exceptional rescue options; unlocks trauma kit crafting.', prerequisite: 'field-diagnosis', requirement: { attribute: 'intelligence', minimum: 6 } },
  { id: 'field-clinic', name: 'Field Clinic', branch: 'medicine', tier: 4, cost: 2, description: 'Run a disciplined clinic with little medicine and no guarantee of resupply.', unlocks: 'Shelter clinic upgrade and advanced medical community actions.', prerequisite: 'trauma-care', requirement: { attribute: 'intelligence', minimum: 8 } },

  { id: 'civil-tongue', name: 'Civil Tongue', branch: 'diplomacy', tier: 1, cost: 1, description: 'Use names, restraint, and clear proposals in tense conversations.', unlocks: 'Improves de-escalation and trust-building branches.' },
  { id: 'fair-trade', name: 'Fair Trade', branch: 'diplomacy', tier: 1, cost: 1, description: 'Understand what a stranger actually needs before naming a price.', unlocks: '+10% buy/sell value; unlocks merchant information trades.' },
  { id: 'group-reader', name: 'Read the Group', branch: 'diplomacy', tier: 2, cost: 1, description: 'Notice who leads, who is frightened, and who is being forced to agree.', unlocks: 'Third-option interaction branches against factions and markets.', prerequisite: 'civil-tongue' },
  { id: 'recruiter', name: 'Recruiter', branch: 'diplomacy', tier: 3, cost: 1, description: 'Offer a clear role and an honest price to people who have seen too many lies.', unlocks: 'Recruit normally unavailable NPCs and reduce companion trust thresholds.', prerequisite: 'group-reader', requirement: { attribute: 'charisma', minimum: 6 } },
  { id: 'settlement-voice', name: 'Settlement Voice', branch: 'diplomacy', tier: 4, cost: 2, description: 'Turn agreement into a rule people will still follow tomorrow.', unlocks: 'Settlement policy, faction mediation, and late-game community actions.', prerequisite: 'recruiter', requirement: { attribute: 'charisma', minimum: 8 } },

  { id: 'sound-shelter', name: 'Sound Shelter', branch: 'construction', tier: 1, cost: 1, description: 'Close the draft, clear the egress, and make a simple space defensible.', unlocks: 'Basic barricade and weatherproofing recipes.' },
  { id: 'rain-catchment', name: 'Rain Catchment', branch: 'construction', tier: 1, cost: 1, description: 'Move, store, and check water without relying on public pipes.', unlocks: 'Rain collector project and tend-water companion job.' },
  { id: 'workshop-bench', name: 'Workshop Bench', branch: 'construction', tier: 2, cost: 1, description: 'Organize tools, parts, and work in a way that saves repeat labor.', unlocks: 'Workshop upgrade, make-repairs job, and advanced recipes.', prerequisite: 'sound-shelter' },
  { id: 'growing-rooms', name: 'Growing Rooms', branch: 'construction', tier: 3, cost: 1, description: 'Control light, water, soil, and frost around valuable food crops.', unlocks: 'Greenhouse upgrade, garden companion job, and crop recipes.', prerequisite: 'rain-catchment', requirement: { attribute: 'intelligence', minimum: 5 } },
  { id: 'fortification', name: 'Fortification', branch: 'construction', tier: 4, cost: 2, description: 'Design layered defense and reserve supply space without trapping residents.', unlocks: 'Heavy barricade, watchtower, settlement security, and late access routes.', prerequisite: 'workshop-bench', requirement: { attribute: 'strength', minimum: 7 } },
]

export function hasSkill(unlocked: string[], id: string) {
  return unlocked.includes(id)
}

export function skillById(id: string) {
  return skillDefinitions.find((skill) => skill.id === id)
}

export function canUnlockSkill(skill: SkillDefinition, unlocked: string[], attributes: Attributes, points: number) {
  if (unlocked.includes(skill.id) || points < skill.cost) return false
  if (skill.prerequisite && !unlocked.includes(skill.prerequisite)) return false
  if (skill.requirement && attributes[skill.requirement.attribute] < skill.requirement.minimum) return false
  return true
}

export function explorationEnergyDiscount(unlocked: string[], depth: number) {
  let discount = 0
  if (hasSkill(unlocked, 'weather-eye')) discount += 3
  if (hasSkill(unlocked, 'pathfinder') && depth >= 2) discount += 5
  if (hasSkill(unlocked, 'quiet-foot')) discount += 1
  return discount
}

export function tradeMultiplier(unlocked: string[]) {
  let multiplier = 1
  if (hasSkill(unlocked, 'fair-trade')) multiplier += 0.1
  return multiplier
}

export function healingMultiplier(unlocked: string[]) {
  return hasSkill(unlocked, 'first-aid') ? 1.5 : 1
}
