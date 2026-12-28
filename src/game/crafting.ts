import type { AttributeName, GameplayState, InventoryItem } from './types'
import { addInventory, createItem } from './items'

export interface CraftRecipe {
  id: string
  name: string
  category: 'field' | 'medicine' | 'tool' | 'weapon' | 'shelter'
  description: string
  inputs: Record<string, number>
  outputs: { itemId: string; quantity: number }[]
  upgrade?: string
  skill?: string
  station?: string
  intelligence?: number
  strength?: number
  energy: number
  time: 1 | 2 | 3
  story: string
}

export const craftingRecipes: CraftRecipe[] = [
  {
    id: 'clean-bandage', name: 'Clean Field Bandage', category: 'medicine', description: 'Turn clean cloth into a sealed, organized wound dressing.',
    inputs: { cloth: 1, 'clean-water': 1 }, outputs: [{ itemId: 'field-dressing', quantity: 1 }], energy: 4, time: 1,
    story: 'Boiled cloth and careful folding become one useful dressing. The work is small, but the next injury may not be.',
  },
  {
    id: 'herbal-salve', name: 'Tested Herbal Salve', category: 'medicine', description: 'Process identified herbs into a safe external salve.',
    inputs: { 'medicinal-herbs': 2, charcoal: 1, cloth: 1 }, outputs: [{ itemId: 'herbal-salve', quantity: 2 }], skill: 'clean-water', energy: 7, time: 1,
    story: 'The preparation smells sharp and bitter. The herbs are clean, identified, and written down before they become medicine.',
  },
  {
    id: 'trauma-kit', name: 'Trauma Kit', category: 'medicine', description: 'Organize serious wound-care supplies into a rapid-use kit.',
    inputs: { 'field-dressing': 2, cloth: 2, 'scrap-metal': 1, 'pain-relief': 1 }, outputs: [{ itemId: 'trauma-kit', quantity: 1 }], skill: 'trauma-care', station: 'clinic', intelligence: 6, energy: 12, time: 2,
    story: 'Every item is placed for a hand that may be shaking. Nothing in the kit is decorative; every piece has one job.',
  },
  {
    id: 'repair-kit', name: 'Field Repair Kit', category: 'tool', description: 'A sorted kit for vehicles, doors, radios, pumps, and structural fittings.',
    inputs: { 'scrap-metal': 3, cloth: 1, cordage: 1, 'multi-tool': 1 }, outputs: [{ itemId: 'repair-kit', quantity: 1 }], skill: 'makeshift-tools', station: 'workshop', intelligence: 5, energy: 10, time: 2,
    story: 'The final clink of parts in the kit is satisfying because each item now has a known place and purpose.',
  },
  {
    id: 'improvised-filter', name: 'Improvised Water Filter', category: 'tool', description: 'Layer cloth, charcoal, and clean sand in a sealed container.',
    inputs: { cloth: 2, charcoal: 2, clay: 1 }, outputs: [{ itemId: 'improvised-filter', quantity: 1 }], skill: 'clean-water', energy: 8, time: 1,
    story: 'The filter removes sediment and some contamination, not every poison. You mark the warning on the barrel so the distinction survives use.',
  },
  {
    id: 'purification-salt', name: 'Purification Salt', category: 'medicine', description: 'Prepare carefully measured disinfecting salt for one water supply.',
    inputs: { 'clean-water-salt': 1, clay: 1, charcoal: 1 }, outputs: [{ itemId: 'clean-water-salt', quantity: 2 }], skill: 'clean-water', station: 'workshop', intelligence: 5, energy: 8, time: 1,
    story: 'The batch is divided into labeled packets. The amount is small enough that no one will ever call it ordinary.',
  },
  {
    id: 'spear', name: 'Sharpened Spear', category: 'weapon', description: 'Balance a straight shaft around a usable scrap-metal point.',
    inputs: { lumber: 2, 'scrap-metal': 1, cordage: 1 }, outputs: [{ itemId: 'sharpened-spear', quantity: 1 }], skill: 'makeshift-tools', energy: 9, time: 1,
    story: 'The edge is not elegant, but the balance feels honest. It is a tool first, a weapon only when everything else has failed.',
  },
  {
    id: 'bow', name: 'Hunting Bow', category: 'weapon', description: 'Shape a working bow from dry wood, cord, and carefully fitted ends.',
    inputs: { lumber: 3, cordage: 3, cloth: 1, 'repair-kit': 1 }, outputs: [{ itemId: 'hunting-bow', quantity: 1 }], skill: 'precision-work', station: 'workshop', intelligence: 6, energy: 16, time: 2,
    story: 'The limbs bend evenly. A bad sound would mean splitting, but the draw holds and the first arrow flies straight enough to learn from.',
  },
  {
    id: 'arrows', name: 'Field Arrows', category: 'weapon', description: 'Straighten shafts, fit points, and bind the fletching with recovery in mind.',
    inputs: { lumber: 1, 'scrap-metal': 1, cordage: 1, cloth: 1 }, outputs: [{ itemId: 'arrows', quantity: 4 }], skill: 'makeshift-tools', energy: 7, time: 1,
    story: 'Four arrows are marked and counted. In a quiet weapon, ammunition becomes work that has to be respected.',
  },
  {
    id: 'reinforced-pack', name: 'Reinforced Field Pack', category: 'tool', description: 'Reframe an old pack for balanced carry and weather resistance.',
    inputs: { cloth: 3, cordage: 3, lumber: 1 }, outputs: [{ itemId: 'reinforced-pack', quantity: 1 }], skill: 'makeshift-tools', station: 'workshop', energy: 10, time: 1,
    story: 'The load sits on the frame instead of the shoulders. Long routes become less punishing before you add another thing to carry.',
  },
  {
    id: 'signal-lamp', name: 'Directional Signal Lamp', category: 'tool', description: 'Shield a small light so it can be seen by one route without revealing every route.',
    inputs: { batteries: 2, 'scrap-metal': 2, 'multi-tool': 1 }, outputs: [{ itemId: 'signal-lamp', quantity: 1 }], skill: 'field-engineer', station: 'workshop', intelligence: 5, energy: 9, time: 1,
    story: 'The beam is narrow, warm, and intentional. A useful light is one that says something to the right person.',
  },
  {
    id: 'radio-repeater', name: 'Portable Radio Repeater', category: 'tool', description: 'Extend weak radio traffic across ridges and broken relay zones.',
    inputs: { radio: 1, batteries: 3, 'scrap-metal': 4, multimeter: 1 }, outputs: [{ itemId: 'radio-repeater', quantity: 1 }], skill: 'precision-work', station: 'workshop', intelligence: 8, energy: 22, time: 3,
    story: 'The relay wakes in fragments, then holds a signal through the ridge. A voice arrives from farther away than yesterday.',
  },
  {
    id: 'river-trap', name: 'Reusable River Trap', category: 'tool', description: 'Weave a safe, inspectable trap for food and regular maintenance.',
    inputs: { cordage: 3, lumber: 2, cloth: 1 }, outputs: [{ itemId: 'fishing-trap', quantity: 1 }], skill: 'field-forager', energy: 8, time: 1,
    story: 'The trap opens, closes, and empties by design. Food is not worth taking from a place that cannot be checked again.',
  },
  {
    id: 'seed-tray', name: 'Reusable Seed Tray', category: 'tool', description: 'Prepare a labeled sprouting tray for controlled early growth.',
    inputs: { lumber: 2, clay: 1, cloth: 1 }, outputs: [{ itemId: 'seed-tray', quantity: 1 }], skill: 'field-forager', energy: 7, time: 1,
    story: 'Rows and labels transform a handful of seed into a future that can be measured without guessing.',
  },
  {
    id: 'rain-collector', name: 'Rain Collector', category: 'shelter', description: 'Build a sealed collection line and screened rain barrel.',
    inputs: { 'rain-barrel': 1, cloth: 2, 'scrap-metal': 2, cordage: 2 }, outputs: [], upgrade: 'rain-collector', skill: 'rain-catchment', energy: 18, time: 2,
    story: 'The gutter finally sends clean runoff into the barrel. Water no longer has to be carried every day from the river.',
  },
  {
    id: 'build-rain-barrel', name: 'Rain Barrel Assembly', category: 'shelter', description: 'Prepare a sealed barrel with a screen and outlet fitting.',
    inputs: { lumber: 2, 'scrap-metal': 3, cloth: 1 }, outputs: [{ itemId: 'rain-barrel', quantity: 1 }], skill: 'rain-catchment', station: 'workshop', strength: 4, energy: 13, time: 2,
    story: 'The barrel is sealed, raised, and safe to access. It turns rainfall from weather into infrastructure.',
  },
  {
    id: 'basic-barricade', name: 'Defensible Barricade', category: 'shelter', description: 'Build a brace that can be opened from inside without trapping the shelter.',
    inputs: { lumber: 5, 'scrap-metal': 3, cordage: 2 }, outputs: [{ itemId: 'barricade-kit', quantity: 1 }], upgrade: 'barricade', skill: 'sound-shelter', strength: 4, energy: 16, time: 2,
    story: 'The brace holds but still releases in one deliberate motion. Safety without an exit is only another trap.',
  },
  {
    id: 'workbench', name: 'Shelter Workbench', category: 'shelter', description: 'Create a stable, organized place for repairs and fabrication.',
    inputs: { lumber: 6, 'scrap-metal': 4, 'repair-kit': 1, 'multi-tool': 1 }, outputs: [{ itemId: 'workbench-kit', quantity: 1 }], upgrade: 'workshop', skill: 'workshop-bench', strength: 5, intelligence: 4, energy: 20, time: 3,
    story: 'Every tool now has a place. That alone changes work from a search into a process.',
  },
  {
    id: 'greenhouse', name: 'Four-Season Greenhouse', category: 'shelter', description: 'Frame a protected crop space with water storage and seed rows.',
    inputs: { 'greenhouse-frame': 1, 'rain-barrel': 1, 'seed-packet': 2, 'scrap-metal': 2 }, outputs: [], upgrade: 'greenhouse', skill: 'growing-rooms', station: 'workshop', intelligence: 6, energy: 24, time: 3,
    story: 'The first pane holds. By dusk, seed rows are protected from wind, ash, and the weather that can no longer be predicted by an app.',
  },
  {
    id: 'greenhouse-frame', name: 'Greenhouse Frame Kit', category: 'shelter', description: 'Cut and brace a modular frame for a future greenhouse.',
    inputs: { lumber: 6, 'scrap-metal': 5, cordage: 3, cloth: 4 }, outputs: [{ itemId: 'greenhouse-frame', quantity: 1 }], skill: 'growing-rooms', station: 'workshop', strength: 6, energy: 20, time: 3,
    story: 'Every brace is measured twice and carried once. The frame will wait until seed, water, and light agree to meet.',
  },
  {
    id: 'low-smoke-stove', name: 'Low-Smoke Stove', category: 'shelter', description: 'Build a controlled stove that uses less fuel and reveals less light.',
    inputs: { 'scrap-metal': 5, clay: 3, 'repair-kit': 1 }, outputs: [{ itemId: 'smokeless-stove', quantity: 1 }], upgrade: 'smokeless-stove', skill: 'field-engineer', station: 'workshop', intelligence: 5, energy: 18, time: 2,
    story: 'The chimney draws clean and the fuel burns slowly. Warmth no longer has to be a signal for every road.',
  },
  {
    id: 'watchtower', name: 'Shelter Watchtower', category: 'shelter', description: 'Build an elevated platform with safe access and fall protection.',
    inputs: { 'watchtower-kit': 1, lumber: 8, 'scrap-metal': 4 }, outputs: [], upgrade: 'watchtower', skill: 'fortification', strength: 7, station: 'workshop', energy: 30, time: 3,
    story: 'The ladder shakes once, then stops. From the top, the shelter becomes visible as a place with edges and a future.',
  },
  {
    id: 'watchtower-kit', name: 'Watchtower Kit', category: 'shelter', description: 'Prepare repeatable rails, platforms, and ladders for a watchtower.',
    inputs: { lumber: 8, 'scrap-metal': 5, cordage: 4 }, outputs: [{ itemId: 'watchtower-kit', quantity: 1 }], skill: 'fortification', station: 'workshop', strength: 7, energy: 28, time: 3,
    story: 'Every ladder point and rail is pre-cut. The dangerous part of construction becomes the part that follows a plan.',
  },
  {
    id: 'clinic', name: 'Field Clinic Station', category: 'shelter', description: 'Create a clean diagnosis and treatment area with organized supplies.',
    inputs: { 'workbench-kit': 1, cloth: 6, 'field-dressing': 3, 'clean-water': 3, 'toxin-strips': 1 }, outputs: [], upgrade: 'clinic', skill: 'field-clinic', station: 'workshop', intelligence: 7, energy: 22, time: 3,
    story: 'The room becomes quiet, labeled, and easy to clean. It is not a hospital, but it is a place where medicine can be practiced honestly.',
  },
]

export function recipeItemCount(inventory: InventoryItem[], id: string) {
  return inventory.find((item) => item.id === id)?.quantity ?? 0
}

export function missingInputs(recipe: CraftRecipe, inventory: InventoryItem[]) {
  return Object.entries(recipe.inputs).flatMap(([itemId, quantity]) => {
    const missing = quantity - recipeItemCount(inventory, itemId)
    return missing > 0 ? [`${missing} ${createItem(itemId).name}`] : []
  })
}

export function recipeLockReason(recipe: CraftRecipe, game: GameplayState, attributes: Record<AttributeName, number>, unlockedSkills: string[]) {
  if (recipe.skill && !unlockedSkills.includes(recipe.skill)) return 'Requires a skill'
  if (recipe.station && !game.shelter.upgrades.includes(recipe.station)) return `Requires ${recipe.station}`
  if (recipe.intelligence && attributes.intelligence < recipe.intelligence) return `Requires Intelligence ${recipe.intelligence}`
  if (recipe.strength && attributes.strength < recipe.strength) return `Requires Strength ${recipe.strength}`
  if (recipe.upgrade && game.shelter.upgrades.includes(recipe.upgrade)) return 'Already built'
  return null
}

export function canCraft(recipe: CraftRecipe, game: GameplayState, attributes: Record<AttributeName, number>, unlockedSkills: string[]) {
  return !recipeLockReason(recipe, game, attributes, unlockedSkills) && missingInputs(recipe, game.inventory).length === 0 && game.energy >= recipe.energy
}

export function applyRecipe(game: GameplayState, recipe: CraftRecipe) {
  let inventory = game.inventory.map((entry) => ({ ...entry }))
  const reusableTools = new Set(['multi-tool', 'multimeter', 'repair-kit'])
  Object.entries(recipe.inputs).forEach(([itemId, amount]) => {
    if (reusableTools.has(itemId)) return
    inventory = inventory.map((entry) => entry.id === itemId ? { ...entry, quantity: entry.quantity - amount } : entry).filter((entry) => entry.quantity > 0)
  })
  recipe.outputs.forEach((output) => {
    inventory = addInventory(inventory, Array.from({ length: output.quantity }, () => output.itemId))
  })
  return {
    ...game,
    energy: Math.max(0, game.energy - recipe.energy),
    inventory,
    craftedRecipeIds: [...new Set([...(game.craftedRecipeIds ?? []), recipe.id])],
    shelter: {
      ...game.shelter,
      upgrades: recipe.upgrade ? [...new Set([...game.shelter.upgrades, recipe.upgrade])] : game.shelter.upgrades,
    },
  }
}
