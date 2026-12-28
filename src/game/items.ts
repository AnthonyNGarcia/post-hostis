import type { InventoryItem } from './types'

const item = (item: InventoryItem) => item

export const itemCatalog: Record<string, InventoryItem> = {
  laptop: item({ id: 'laptop', name: 'Old Laptop', quantity: 1, description: 'A battered notebook computer with a weak battery, repair guides, and cached regional maps.', category: 'knowledge', rarity: 'rare', value: 34, weight: 2.6, bonuses: { intelligence: 1 }, equipped: true }),
  'pocket-knife': item({ id: 'pocket-knife', name: 'Pocket Knife', quantity: 1, description: 'A reliable folding blade for cord, clothing, field dressing, and close defense.', category: 'tool', rarity: 'useful', value: 16, weight: 0.2, bonuses: { perception: 1 }, equipped: true }),
  'breakfast-bar': item({ id: 'breakfast-bar', name: 'Breakfast Bar', quantity: 1, description: 'An ordinary wrapped breakfast bar that has suddenly become a promise of one more hour.', category: 'food', rarity: 'common', value: 3, weight: 0.1, consumable: true }),
  'multi-tool': item({ id: 'multi-tool', name: 'Multi-Tool', quantity: 1, description: 'Pliers, drivers, blade, and file folded into one palm-sized repair kit.', category: 'tool', rarity: 'rare', value: 27, weight: 0.45, bonuses: { intelligence: 1, perception: 1 }, equipped: true }),
  'bottle-opener': item({ id: 'bottle-opener', name: 'Steel Bottle Opener', quantity: 1, description: 'Small and nearly useless—except as a familiar piece of the world that was.', category: 'tool', rarity: 'common', value: 1, weight: 0.08 }),
  pistol: item({ id: 'pistol', name: '9mm Pistol', quantity: 1, description: 'A sidearm with three rounds. It offers force, but its report carries far beyond the body.', category: 'weapon', rarity: 'rare', value: 48, weight: 1.1, bonuses: { perception: 1 }, equipped: true }),
  watch: item({ id: 'watch', name: 'Mechanical Watch', quantity: 1, description: 'A shock-resistant watch that keeps useful time without electronics or a signal.', category: 'gear', rarity: 'useful', value: 22, weight: 0.12, bonuses: { perception: 1 }, equipped: true }),
  jacket: item({ id: 'jacket', name: 'Weathered Jacket', quantity: 1, description: 'A roomy jacket with enough lining to resist wind and conceal a few supplies.', category: 'gear', rarity: 'useful', value: 20, weight: 1.4, bonuses: { endurance: 1 }, equipped: true }),
  book: item({ id: 'book', name: 'Well-Worn Handbook', quantity: 1, description: 'A bound home-repair and fieldcraft handbook. Intelligence helps turn pages into progress.', category: 'knowledge', rarity: 'useful', value: 18, weight: 0.7, bonuses: { intelligence: 1 } }),
  'heirloom-necklace': item({ id: 'heirloom-necklace', name: 'Heirloom Necklace', quantity: 1, description: 'A family keepsake with honest sentimental value and uncertain trade value.', category: 'valuable', rarity: 'exceptional', value: 65, weight: 0.08 }),
  'clean-water': item({ id: 'clean-water', name: 'Clean Water', quantity: 1, description: 'A sealed container of safe drinking water.', category: 'food', rarity: 'common', value: 4, weight: 1, consumable: true }),
  'ration-pack': item({ id: 'ration-pack', name: 'Civil Defense Ration', quantity: 1, description: 'Shelf-stable food, a salt packet, and water-purification instructions.', category: 'food', rarity: 'useful', value: 9, weight: 0.55, consumable: true }),
  'canned-food': item({ id: 'canned-food', name: 'Canned Food', quantity: 1, description: 'Two servings inside a dented tin. The label has survived better than its contents deserve.', category: 'food', rarity: 'common', value: 7, weight: 0.6, consumable: true }),
  'field-dressing': item({ id: 'field-dressing', name: 'Field Dressing', quantity: 1, description: 'A sealed bandage, clotting pad, and sterile wrap.', category: 'medicine', rarity: 'useful', value: 12, weight: 0.18, consumable: true }),
  antibiotics: item({ id: 'antibiotics', name: 'Antibiotics', quantity: 1, description: 'A partial course of antibiotics. Useful, dangerous if misused, and difficult to replace.', category: 'medicine', rarity: 'rare', value: 38, weight: 0.08, consumable: true }),
  'pain-relief': item({ id: 'pain-relief', name: 'Pain Relievers', quantity: 1, description: 'A small packet of tablets that can keep someone walking through a difficult day.', category: 'medicine', rarity: 'useful', value: 13, weight: 0.05, consumable: true }),
  'water-filter': item({ id: 'water-filter', name: 'Hollow-Fiber Water Filter', quantity: 1, description: 'A portable filter that removes biological contamination, but not every chemical poison.', category: 'tool', rarity: 'rare', value: 44, weight: 0.42 }),
  'toxin-strips': item({ id: 'toxin-strips', name: 'Toxin Test Strips', quantity: 1, description: 'A short run of color-change strips for contaminated water and suspect surfaces.', category: 'tool', rarity: 'rare', value: 31, weight: 0.04, consumable: true }),
  'gas-mask': item({ id: 'gas-mask', name: 'Industrial Respirator', quantity: 1, description: 'Protects the lungs from many airborne hazards while filters last.', category: 'gear', rarity: 'rare', value: 52, weight: 1.7, bonuses: { endurance: 1 }, equipped: false }),
  'reinforced-jacket': item({ id: 'reinforced-jacket', name: 'Reinforced Work Jacket', quantity: 1, description: 'Waxed fabric and hidden padding turn an everyday coat into practical protection.', category: 'gear', rarity: 'rare', value: 57, weight: 2.4, bonuses: { endurance: 1 }, equipped: false }),
  'explorer-pack': item({ id: 'explorer-pack', name: 'Field Pack', quantity: 1, description: 'A balanced expedition pack with a frame, pockets, and a rain cover.', category: 'gear', rarity: 'useful', value: 36, weight: 1.8, bonuses: { strength: 1 }, equipped: false }),
  flashlight: item({ id: 'flashlight', name: 'Hand-Crank Flashlight', quantity: 1, description: 'Weak light after a minute of cranking, and no batteries to fail.', category: 'tool', rarity: 'useful', value: 16, weight: 0.3, bonuses: { perception: 1 }, equipped: false }),
  radio: item({ id: 'radio', name: 'Shortwave Radio', quantity: 1, description: 'A battered receiver that sometimes finds voices where no map expects them.', category: 'tool', rarity: 'exceptional', value: 74, weight: 1.2, bonuses: { perception: 1 }, equipped: false }),
  batteries: item({ id: 'batteries', name: 'Recovered Batteries', quantity: 1, description: 'Three mismatched cells with uncertain remaining life.', category: 'material', rarity: 'common', value: 8, weight: 0.22, consumable: true }),
  'solar-charger': item({ id: 'solar-charger', name: 'Foldable Solar Charger', quantity: 1, description: 'Dusty solar cells and a regulator. Slow, weather-dependent power with no supply chain.', category: 'tool', rarity: 'exceptional', value: 68, weight: 1.1 }),
  multimeter: item({ id: 'multimeter', name: 'Multimeter', quantity: 1, description: 'An instrument for tracing, testing, and reviving electrical equipment.', category: 'tool', rarity: 'rare', value: 41, weight: 0.4, bonuses: { intelligence: 1 }, equipped: false }),
  crowbar: item({ id: 'crowbar', name: 'Crowbar', quantity: 1, description: 'Leverage for locks, wreckage, machinery—and fights that should not happen.', category: 'tool', rarity: 'useful', value: 24, weight: 2.8, bonuses: { strength: 1 }, equipped: false }),
  hatchet: item({ id: 'hatchet', name: 'Felling Hatchet', quantity: 1, description: 'A working edge for wood, shelter, and last-resort defense.', category: 'tool', rarity: 'useful', value: 27, weight: 1.7, bonuses: { strength: 1 }, equipped: false }),
  'repair-manual': item({ id: 'repair-manual', name: 'Diesel Repair Manual', quantity: 1, description: 'A grease-stained manual with diagrams for pumps, trucks, and generators.', category: 'knowledge', rarity: 'rare', value: 32, weight: 0.6, bonuses: { intelligence: 1 } }),
  'field-notebook': item({ id: 'field-notebook', name: 'Naturalist’s Notebook', quantity: 1, description: 'Hand sketches of edible plants, contaminated water, and weather signs.', category: 'knowledge', rarity: 'rare', value: 35, weight: 0.4, bonuses: { intelligence: 1, perception: 1 } }),
  'seed-packet': item({ id: 'seed-packet', name: 'Heirloom Seed Packet', quantity: 1, description: 'A mixed packet of viable beans, squash, and hardy greens—food that can become more food.', category: 'valuable', rarity: 'exceptional', value: 58, weight: 0.05 }),
  'combat-rig': item({ id: 'combat-rig', name: 'Salvaged Plate Carrier', quantity: 1, description: 'Heavy, uncomfortable protection with a few workable pouches.', category: 'gear', rarity: 'exceptional', value: 78, weight: 6.3, bonuses: { endurance: 2 }, equipped: false }),
  'scrap-metal': item({ id: 'scrap-metal', name: 'Salvage Metal', quantity: 1, description: 'Bolts, brackets, copper wire, and sheet metal suitable for crafting.', category: 'material', rarity: 'common', value: 3, weight: 1.8 }),
  lumber: item({ id: 'lumber', name: 'Salvaged Lumber', quantity: 1, description: 'Dry boards or branches cut to a useful length.', category: 'material', rarity: 'common', value: 2, weight: 2.5 }),
  cloth: item({ id: 'cloth', name: 'Clean Cloth', quantity: 1, description: 'Woven fabric for bandages, filters, repairs, and insulation.', category: 'material', rarity: 'common', value: 2, weight: 0.25 }),
  ammunition: item({ id: 'ammunition', name: '9mm Ammunition', quantity: 3, description: 'Loose rounds of uncertain storage history. Count each one before deciding to fire.', category: 'material', rarity: 'rare', value: 8, weight: 0.06 }),
  'silver-coins': item({ id: 'silver-coins', name: 'Silver Trade Coins', quantity: 1, description: 'Small recognizable metal tokens accepted by established traders.', category: 'valuable', rarity: 'rare', value: 30, weight: 0.16 }),
  'cassette-recorder': item({ id: 'cassette-recorder', name: 'Cassette Recorder', quantity: 1, description: 'A battery recorder holding voices, warnings, and songs from the final months.', category: 'knowledge', rarity: 'exceptional', value: 60, weight: 0.8 }),
}

export function createItem(id: string, quantity = 1): InventoryItem {
  const source = itemCatalog[id]
  if (!source) return { id, name: id.replaceAll('-', ' '), quantity, category: 'material', rarity: 'common', value: 1, weight: 0.2 }
  return { ...source, bonuses: source.bonuses ? { ...source.bonuses } : undefined, quantity }
}

export function addInventory(inventory: InventoryItem[], additions: string[]): InventoryItem[] {
  let next = [...inventory]
  additions.forEach((id) => {
    const existing = next.find((entry) => entry.id === id)
    if (existing) next = next.map((entry) => entry.id === id ? { ...entry, quantity: entry.quantity + 1 } : entry)
    else next.push(createItem(id))
  })
  return next
}
