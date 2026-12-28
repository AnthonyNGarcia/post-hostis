import { useRef, useState, useEffect, type ReactNode } from 'react'
import './GameApp.css'
import { attributions } from './game/attributions'
import {
  attributeDefinitions,
  addExperience,
  createPlayerProgress,
  derivePlayerStats,
  effectiveAttributes,
  formatBonuses,
  inventoryWeight,
  restEnergy,
  traitDefinitions,
} from './game/character'
import {
  backgrounds,
  calamities,
  carriedItems,
  randomOptions,
  startingLocations,
} from './game/prologueData'
import { playSfx } from './game/audio'
import {
  activeCompanions,
  companionTasks,
  createAcquaintanceCompanion,
  createCompanionFromTemplate,
  normalizeCompanion,
  partyAttributes,
  partyCapacity,
  randomAcquaintance,
  randomCompanionName,
  resolveCompanionTask,
} from './game/companions'
import {
  applyRecipe,
  canCraft,
  craftingRecipes,
  missingInputs,
  recipeItemCount,
  recipeLockReason,
  type CraftRecipe,
} from './game/crafting'
import {
  canUnlockSkill,
  explorationEnergyDiscount,
  healingMultiplier,
  skillBranches,
  skillDefinitions,
} from './game/skills'
import {
  applyNightlyShelterState,
  availableCompanionJobs,
  contributionOptions,
  contributionText,
  createShelter,
  shelterChoicesFor,
} from './game/settlements'
import { allExploreEvents, totalScenarioCount } from './game/scenarioLibrary'
import {
  deleteSave,
  loadLatestSaveId,
  loadSaves,
  loadSettings,
  saveGame,
  saveSettings,
} from './game/storage'
import { addInventory, createItem, itemCatalog } from './game/items'
import {
  backgroundReflection,
  calamityNarratives,
  itemNarratives,
  locationNarratives,
  prologueEscalation,
  relationshipLeadIn,
  rescueNarrative,
  restStories,
} from './game/narrative'
import {
  canUseChoice,
  choiceLockReason,
  eventArtPaths,
  eventText,
  outcomeText,
  resolveChoice,
  selectExploreEvent,
  visibleChoices,
  type EventChoice,
  type EventOutcome,
  type ExploreEvent,
} from './game/events'
import type {
  AttributeName,
  Companion,
  CompanionTask,
  GameSave,
  GameSettings,
  GameplayState,
  InventoryItem,
  PrologueState,
} from './game/types'

type Panel = 'settings' | 'load' | 'attributions' | null
type Modal = 'chest' | 'skills' | 'party' | 'craft' | 'settlement' | 'contribute' | null

type EventResult = {
  event: ExploreEvent
  choice: EventChoice
  outcome: EventOutcome
}

type RestSession = {
  story: (typeof restStories)[number]
  after: string | null
  energy: number
  companionName: string
}

const menuArt = '/assets/art/pripyat.jpg'
const soundtrack = {
  menu: '/assets/audio/dark-walk.mp3',
  shelter: '/assets/audio/cryptic-sorrow.mp3',
  explore: '/assets/audio/darkening-developments.mp3',
  danger: '/assets/audio/darkest-child.mp3',
}

function createPrologue(): PrologueState {
  const relation = randomAcquaintance()
  return {
    step: 0,
    backgroundOptions: randomOptions(backgrounds),
    calamityOptions: randomOptions(calamities),
    locationOptions: randomOptions(startingLocations),
    itemOptions: randomOptions(carriedItems),
    backgroundId: null,
    calamityId: null,
    locationId: null,
    itemId: null,
    playerName: '',
    gender: null,
    coworkerName: '',
    acquaintanceRelationId: relation.id,
    acquaintanceRelation: relation.label,
    acquaintanceHistory: relation.history,
    complete: false,
  }
}

function normalizeInventory(inventory: InventoryItem[] | undefined) {
  return (inventory ?? []).map((item) => {
    const catalog = itemCatalog[item.id]
    return catalog ? { ...catalog, ...item, bonuses: item.bonuses ?? catalog.bonuses } : item
  })
}

function normalizeSave(save: GameSave): GameSave {
  const fallback = createPrologue()
  const saved = save.prologue ?? fallback
  const relation = randomAcquaintance()
  const prologue: PrologueState = {
    ...fallback,
    ...saved,
    acquaintanceRelationId: saved.acquaintanceRelationId ?? relation.id,
    acquaintanceRelation: saved.acquaintanceRelation ?? relation.label,
    acquaintanceHistory: saved.acquaintanceHistory ?? relation.history,
  }
  if (!save.game) return { ...save, prologue }
  const inventory = normalizeInventory(save.game.inventory)
  const player = derivePlayerStats(save.game.player ?? createPlayerProgress(prologue.backgroundId, inventory), inventory)
  const shelter = save.game.shelter ?? createShelter((prologue.shelterId as Parameters<typeof createShelter>[0]) ?? 'apartments', prologue.shelterName)
  const legacyParty = save.game.party ?? []
  const legacyExtras = legacyParty.filter((name) => name !== save.name && name !== prologue.playerName && name !== prologue.coworkerName)
  const migratedCompanions = save.game.companions?.map(normalizeCompanion) ?? [
    createAcquaintanceCompanion(prologue),
    ...legacyExtras.map((name, index) => {
      const template = index === 0 && prologue.locationId === 'friend-house' ? createCompanionFromTemplate('friend') : index === 0 && prologue.locationId === 'hotel' ? createCompanionFromTemplate('nightclerk') : null
      return template ? { ...template, name, inParty: false } : normalizeCompanion({
        id: `legacy-${index}`,
        name,
        relationship: 'Refugee companion',
        description: 'A survivor who reached the shelter with the first party.',
        backgroundId: null,
        attributes: { charisma: 3, intelligence: 3, strength: 3, endurance: 3, perception: 3 },
        maxHealth: 79,
        health: 79,
        maxEnergy: 65,
        energy: 65,
        trust: 24,
        morale: 50,
        inventory: [],
        inParty: false,
        task: 'idle',
        traitId: null,
        skills: [],
      })
    }),
  ]
  return {
    ...save,
    prologue,
    game: {
      ...save.game,
      energy: Math.min(save.game.energy, player.maxEnergy),
      inventory,
      companions: migratedCompanions,
      shelter,
      chainDepth: save.game.chainDepth ?? 0,
      seenEventIds: save.game.seenEventIds ?? [],
      craftedRecipeIds: save.game.craftedRecipeIds ?? [],
      player,
    },
  }
}

function clamp(value: number, minimum: number, maximum: number) {
  return Math.max(minimum, Math.min(maximum, value))
}

function advanceClock(game: GameplayState): GameplayState {
  if (game.time === 'Morning') return { ...game, time: 'Afternoon' }
  if (game.time === 'Afternoon') return { ...game, time: 'Evening' }
  if (game.time === 'Evening') return { ...game, time: 'Night' }
  return { ...game, time: 'Morning', day: game.day + 1 }
}

function shelterArt(id: string | undefined) {
  if (id === 'road-camp') return '/assets/art/abandoned-car.jpg'
  if (id === 'river-settlement') return '/assets/art/church.jpg'
  return '/assets/art/factory.jpg'
}

function getOption(pool: { id: string; name: string; description: string }[], id: string | null) {
  return pool.find((option) => option.id === id)
}

function explorationContext(save: GameSave, event: ExploreEvent) {
  const trait = save.prologue.backgroundId ? traitDefinitions[save.prologue.backgroundId]?.name.toLowerCase() : null
  const item = save.prologue.itemId ? itemCatalog[save.prologue.itemId]?.name : null
  const calm = save.prologue.calamityId === 'ai-takeover'
    ? 'AI takeover'
    : save.prologue.calamityId
      ? (getOption(calamities, save.prologue.calamityId)?.name.toLowerCase() ?? null)
      : null
  const kindLines: Record<ExploreEvent['kind'], string> = {
    quiet: 'The road gives no warning and no answer. In a world this loud with absence, a quiet place can be either shelter or a delay.',
    danger: 'Something in the scene is already wrong. Your pace slows, and every distance between shelter and the return path becomes measurable.',
    discovery: 'The useful thing is not obvious at first. It waits behind dust, habit, and the assumption that everything valuable has already been taken.',
    person: 'A stranger changes the mathematics of survival. One extra voice can offer labor, danger, knowledge, or a future neither side expected.',
    mystery: 'The explanation is incomplete, and that incompleteness is part of the danger. Curiosity has to earn every step it takes.',
    good: 'For once, the world offers something without immediately asking for blood. The difficulty is deciding how much to trust that mercy.',
  }
  return [
    `You leave ${save.game?.location ?? 'shelter'} with ${item ? `your ${item.toLowerCase()}` : 'what little you carry'}, looking for anything the ${calm ?? 'collapse'} has not finished destroying. Your old life as ${trait ?? 'a survivor'} shapes what you notice first.`,
    kindLines[event.kind],
  ]
}

function outcomeReturn(save: GameSave, outcome: EventOutcome) {
  const coworker = save.prologue.coworkerName || 'your companion'
  if (outcome.items?.length) return `When you return, ${coworker} sees the cargo before the exhaustion. Nobody celebrates until the door is shut, the items are checked, and the road behind you stays empty.`
  if ((outcome.food ?? 0) > 0) return `The shelter smells different when the new food arrives. ${coworker} counts it twice, not because the ration is large, but because the act of counting gives the next meal a name.`
  if ((outcome.health ?? 0) < 0) return `${coworker} reads the injury in your posture before you explain it. The day has cost something, and the shelter must decide whether the discovery was worth what returns with it.`
  return `By the time you reach shelter, the light has moved and the story has changed shape. ${coworker} listens without asking for an easy ending, then helps you record what the next traveler should know.`
}

function StoryScreen({
  art,
  speaker,
  chapter,
  children,
  onContinue,
  action = 'Continue',
}: {
  art: string
  speaker: string
  chapter?: string
  children: ReactNode
  onContinue: () => void
  action?: string
}) {
  const sceneArtPath = art.endsWith('.svg') ? '/assets/art/pathway.jpg' : art
  return (
    <section className="story-scene">
      <div className="scene-art" style={{ backgroundImage: `url('${sceneArtPath}')` }} />
      <div className="scene-shade" />
      <div className="scene-dialogue">
        {chapter && <p className="eyebrow">{chapter}</p>}
        <p className="scene-speaker">{speaker}</p>
        <div className="scene-copy">{children}</div>
        <button type="button" className="scene-continue" onClick={onContinue}>{action}<span>→</span></button>
      </div>
    </section>
  )
}

function ChoiceScreen({ art, chapter, title, text, children }: {
  art: string
  chapter: string
  title: string
  text: string
  children: ReactNode
}) {
  return (
    <section className="choice-scene">
      <div className="scene-art" style={{ backgroundImage: `url('${art}')` }} />
      <div className="choice-shade" />
      <div className="choice-stage">
        <header className="choice-intro">
          <p className="eyebrow">{chapter}</p>
          <h1>{title}</h1>
          <p>{text}</p>
        </header>
        <div className="choice-grid cinematic-choices">{children}</div>
      </div>
    </section>
  )
}

function explorationEnergyCost(depth: number, overweight: boolean, unlockedSkills: string[]) {
  return Math.max(10, 25 + Math.max(0, depth - 1) * 4 + (overweight ? 3 : 0) - explorationEnergyDiscount(unlockedSkills, depth))
}

function actualXpGain(base: number, intelligence: number) {
  return Math.round(base * (1 + Math.max(0, intelligence - 3) * 0.08))
}

function effectPreview(outcome: EventOutcome, baseEnergyCost: number, intelligence: number) {
  const effects = [`Energy ${-baseEnergyCost + (outcome.energy ?? 0)}`]
  if (outcome.food !== undefined) effects.push(`Food ${outcome.food > 0 ? '+' : ''}${outcome.food}`)
  if (outcome.money !== undefined) effects.push(`Money ${outcome.money > 0 ? '+' : ''}${outcome.money}`)
  if (outcome.health !== undefined) effects.push(`Health ${outcome.health > 0 ? '+' : ''}${outcome.health}`)
  if (outcome.items?.length) effects.push(`Items: ${outcome.items.map((id) => createItem(id).name).join(', ')}`)
  if (outcome.recruit) effects.push('Possible recruit')
  if (outcome.shelterSecurity) effects.push(`Shelter security +${outcome.shelterSecurity}`)
  if (outcome.shelterWater) effects.push(`Shelter water +${outcome.shelterWater}`)
  if (outcome.reputation) effects.push(`Reputation +${outcome.reputation}`)
  effects.push(`XP +${actualXpGain(outcome.xp ?? 12, intelligence)}`)
  return effects
}

export default function GameApp() {
  const [settings, setSettings] = useState<GameSettings>(loadSettings)
  const [panel, setPanel] = useState<Panel>(null)
  const [modal, setModal] = useState<Modal>(null)
  const [saves, setSaves] = useState<GameSave[]>(() => loadSaves().map(normalizeSave))
  const [activeSave, setActiveSave] = useState<GameSave | null>(null)
  const [activeEvent, setActiveEvent] = useState<ExploreEvent | null>(null)
  const [eventResult, setEventResult] = useState<EventResult | null>(null)
  const [pendingDepth, setPendingDepth] = useState(1)
  const [restSession, setRestSession] = useState<RestSession | null>(null)
  const [musicStarted, setMusicStarted] = useState(false)
  const [notice, setNotice] = useState<{ title: string; text: string } | null>(null)
  const [selectedCompanionId, setSelectedCompanionId] = useState('acquaintance')
  const music = useRef<HTMLAudioElement | null>(null)

  useEffect(() => saveSettings(settings), [settings])
  useEffect(() => {
    document.body.classList.toggle('pg-filter', settings.filterMode === 'pg')
  }, [settings.filterMode])

  useEffect(() => {
    if (!settings.sound && music.current) {
      music.current.pause()
      setMusicStarted(false)
    }
  }, [settings.sound])

  const desiredTrack = activeEvent && (activeEvent.tension ?? 2) >= 4
    ? soundtrack.danger
    : restSession || (activeSave?.game && !activeEvent)
      ? soundtrack.shelter
      : activeSave?.game
        ? soundtrack.explore
        : soundtrack.menu

  const playMusic = (force = false) => {
    if (!settings.sound && !force) return
    const track = desiredTrack
    if (!music.current) {
      music.current = new Audio(track)
      music.current.loop = true
      music.current.volume = 0.2
    } else if (!music.current.src.endsWith(track)) {
      music.current.pause()
      music.current.src = track
    }
    void music.current.play().then(() => setMusicStarted(true)).catch(() => setMusicStarted(false))
  }

  useEffect(() => () => {
    music.current?.pause()
  }, [])

  useEffect(() => {
    if (!music.current || !musicStarted) return
    music.current.pause()
    music.current.src = desiredTrack
    void music.current.play().catch(() => setMusicStarted(false))
  }, [desiredTrack, musicStarted])

  const refreshSaves = () => setSaves(loadSaves().map(normalizeSave))

  const updateSave = (save: GameSave) => {
    const next = normalizeSave({ ...save, updatedAt: new Date().toISOString() })
    saveGame(next)
    setActiveSave(next)
    refreshSaves()
  }

  const newGame = () => {
    const save: GameSave = {
      id: crypto.randomUUID(),
      name: 'Unnamed Survivor',
      updatedAt: new Date().toISOString(),
      world: { turn: 1, location: 'The Ruins' },
      prologue: createPrologue(),
    }
    updateSave(save)
    setActiveEvent(null)
    setEventResult(null)
    setPendingDepth(1)
    setNotice(null)
  }

  const continueGame = () => {
    const latestId = loadLatestSaveId()
    const save = saves.find((entry) => entry.id === latestId) ?? saves[0]
    if (save) setActiveSave(normalizeSave(save))
  }

  const advancePrologue = (changes: Partial<PrologueState> = {}, step?: number) => {
    if (!activeSave) return
    updateSave({
      ...activeSave,
      prologue: {
        ...activeSave.prologue,
        ...changes,
        step: step ?? activeSave.prologue.step + 1,
      },
    })
  }

  const chooseShelter = (id: string, name: string) => {
    advancePrologue({ shelterId: id, shelterName: name })
  }

  const finishIdentity = () => {
    if (!activeSave) return
    const name = activeSave.prologue.playerName.trim()
    if (!name || !activeSave.prologue.gender) return
    const coworkerName = activeSave.prologue.coworkerName || randomCompanionName(activeSave.prologue.gender, activeSave.prologue.playerName)
    updateSave({
      ...activeSave,
      name,
      prologue: { ...activeSave.prologue, coworkerName, step: 13 },
    })
  }

  const createStartingInventory = (prologue: PrologueState) => {
    const initial: InventoryItem[] = prologue.itemId ? [createItem(prologue.itemId)] : []
    const locationItems: Record<string, string[]> = {
      'grocery-store': ['ration-pack', 'clean-water', 'batteries'],
      'on-the-road': ['scrap-metal', 'clean-water'],
      home: ['clean-water', 'cloth', 'batteries'],
      work: ['flashlight', 'scrap-metal'],
      'friend-house': ['ration-pack', 'field-dressing', 'clean-water'],
      nightclub: ['clean-water', 'cloth'],
      hotel: ['ration-pack', 'clean-water', 'batteries'],
      hiking: ['clean-water', 'cloth', 'field-notebook'],
    }
    return addInventory(initial, locationItems[prologue.locationId ?? ''] ?? ['clean-water'])
  }

  const beginDayOne = () => {
    if (!activeSave) return
    const prologue = activeSave.prologue
    const inventory = createStartingInventory(prologue)
    const player = createPlayerProgress(prologue.backgroundId, inventory)
    const shelter = createShelter((prologue.shelterId as Parameters<typeof createShelter>[0]) ?? 'apartments', prologue.shelterName)
    const acquaintance = createAcquaintanceCompanion(prologue)
    const extras: Companion[] = []
    if (prologue.locationId === 'friend-house' || prologue.shelterId === 'friend-house') {
      const friend = createCompanionFromTemplate('friend')
      if (friend) extras.push(friend)
    }
    if (prologue.locationId === 'hotel') {
      const clerk = createCompanionFromTemplate('nightclerk')
      if (clerk) extras.push(clerk)
    }
    const companions = [acquaintance, ...extras]
    const game: GameplayState = {
      day: 1,
      time: 'Morning',
      location: shelter.name,
      energy: player.maxEnergy,
      money: prologue.backgroundId === 'investor' ? 18 : 6,
      food: 5 + shelter.food,
      inventory,
      companions,
      shelter,
      explored: 0,
      chainDepth: 0,
      seenEventIds: [],
      craftedRecipeIds: [],
      player,
    }
    updateSave({
      ...activeSave,
      world: { turn: 1, location: game.location },
      prologue: { ...prologue, complete: true },
      game,
    })
  }

  const startExploration = (continueChain = false) => {
    if (!activeSave?.game?.player || (!continueChain && activeSave.game.time === 'Night')) return
    const depth = continueChain ? (activeSave.game.chainDepth ?? 0) + 1 : 1
    const playerWeight = inventoryWeight(activeSave.game.inventory)
    const cost = explorationEnergyCost(depth, playerWeight > activeSave.game.player.carryCapacity, activeSave.game.player.unlockedSkills)
    if (activeSave.game.energy < cost) {
      playSfx('error', settings.sound)
      return
    }
    const event = selectExploreEvent({ ...activeSave, game: { ...activeSave.game, chainDepth: depth } }, settings.filterMode, allExploreEvents, depth)
    setPendingDepth(depth)
    setEventResult(null)
    setActiveEvent(event)
    playSfx((event.tension ?? 2) >= 4 ? 'danger' : 'event', settings.sound)
  }

  const retreatFromEvent = () => {
    if (!activeSave?.game) return
    updateSave({ ...activeSave, game: { ...activeSave.game, chainDepth: 0, energy: Math.max(0, activeSave.game.energy - 2) } })
    setActiveEvent(null)
    setEventResult(null)
  }

  const chooseEvent = (choice: EventChoice) => {
    if (!activeSave?.game?.player || !activeEvent) return
    const current = activeSave.game
    const player = current.player!
    const playerStats = effectiveAttributes(player, current.inventory)
    const attributes = partyAttributes(playerStats, current.companions ?? [])
    const itemIds = current.inventory.filter((item) => item.quantity > 0).map((item) => item.id)
    const unlockedSkills = player.unlockedSkills ?? []
    if (!canUseChoice(choice, attributes, unlockedSkills, itemIds)) {
      playSfx('error', settings.sound)
      return
    }
    const outcome = resolveChoice(choice, attributes, unlockedSkills, itemIds)
    const healing = outcome.health && outcome.health > 0 ? Math.round(outcome.health * healingMultiplier(unlockedSkills)) : outcome.health ?? 0
    const energyCost = explorationEnergyCost(pendingDepth, inventoryWeight(current.inventory) > player.carryCapacity, unlockedSkills)
    let inventory = current.inventory
    if (outcome.items?.length) inventory = addInventory(inventory, outcome.items)
    const nextPlayerBase = addExperience({ ...player, health: clamp(player.health + healing, 0, player.maxHealth) }, outcome.xp ?? 12, attributes.intelligence)
    const nextPlayer = {
      ...nextPlayerBase,
      skillPoints: nextPlayerBase.skillPoints + (outcome.skillPoints ?? 0),
    }
    let companions = [...(current.companions ?? [])]
    if (outcome.recruit) {
      const recruit = createCompanionFromTemplate(outcome.recruit)
      if (recruit && !companions.some((companion) => companion.id === recruit.id)) companions.push(recruit)
    }
    const shelter = {
      ...current.shelter,
      security: Math.max(0, current.shelter.security + (outcome.shelterSecurity ?? 0)),
      water: Math.max(0, current.shelter.water + (outcome.shelterWater ?? 0)),
      standing: Math.max(0, current.shelter.standing + (outcome.reputation ?? 0)),
    }
    const nextGame: GameplayState = advanceClock({
      ...current,
      energy: clamp(current.energy - energyCost + (outcome.energy ?? 0), 0, nextPlayer.maxEnergy),
      food: Math.max(0, current.food + (outcome.food ?? 0)),
      money: Math.max(0, current.money + (outcome.money ?? 0)),
      inventory,
      companions,
      shelter,
      explored: current.explored + 1,
      chainDepth: pendingDepth,
      seenEventIds: [...(current.seenEventIds ?? []), activeEvent.id],
      player: nextPlayer,
    })
    updateSave({
      ...activeSave,
      world: { turn: current.explored + 1, location: current.location },
      game: nextGame,
    })
    setEventResult({ event: activeEvent, choice, outcome })
    playSfx(outcome.health && outcome.health < 0 ? 'danger' : 'reward', settings.sound)
  }

  const startRest = () => {
    if (!activeSave?.game) return
    const story = restStories[Math.floor(Math.random() * restStories.length)]
    const companions = activeSave.game.companions ?? []
    const companionName = companions.length > 0
      ? companions[Math.floor(Math.random() * companions.length)].name
      : activeSave.prologue.coworkerName
    setRestSession({ story, after: null, energy: 0, companionName })
  }

  const finishRest = (option: (typeof restStories)[number]['options'][number]) => {
    if (!activeSave?.game?.player || !restSession) return
    const game = activeSave.game
    const attributes = effectiveAttributes(game.player!, game.inventory)
    const player = addExperience(game.player!, option.xp, attributes.intelligence)
    const recovered = Math.min(option.energy, restEnergy({ ...player, attributes: effectiveAttributes(player, game.inventory) }, option.energy))
    updateSave({
      ...activeSave,
      game: { ...advanceClock(game), energy: clamp(game.energy + recovered, 0, player.maxEnergy), player },
    })
    setRestSession({ ...restSession, after: option.after, energy: recovered })
  }

  const sleep = () => {
    if (!activeSave?.game?.player) return
    const game = activeSave.game
    const companions = game.companions ?? []
    const foodCost = 1 + companions.length
    const taskReports = companions.map((companion) => resolveCompanionTask(companion, game.shelter))
    let inventory = game.inventory
    let food = game.food
    let shelter = game.shelter
    const nextCompanions = companions.map((companion) => {
      const report = taskReports.find((entry) => entry.companionId === companion.id)
      if (!report) return companion
      if (report.itemIds.length) inventory = addInventory(inventory, report.itemIds)
      food += report.food
      shelter = {
        ...shelter,
        security: Math.max(0, shelter.security + report.security),
        water: Math.max(0, shelter.water + report.water),
      }
      return {
        ...companion,
        energy: clamp(companion.energy + report.energy, 0, companion.maxEnergy),
        health: clamp(companion.health + report.health, 0, companion.maxHealth),
        trust: clamp(companion.trust + report.trust, 0, 100),
      }
    })
    shelter = applyNightlyShelterState(shelter)
    const hunger = Math.max(0, foodCost - food)
    const sourcePlayer = game.player!
    const player = {
      ...sourcePlayer,
      health: clamp(sourcePlayer.health + 10 - hunger * 8, 0, sourcePlayer.maxHealth),
    }
    const reportText = taskReports.map((report) => report.text).join(' ')
    updateSave({
      ...activeSave,
      game: {
        ...game,
        day: game.day + 1,
        time: 'Morning',
        food: Math.max(0, food - foodCost),
        energy: player.maxEnergy,
        player,
        companions: nextCompanions,
        inventory,
        shelter: { ...shelter, lastDailyReport: [reportText, shelter.lastDailyReport].filter(Boolean).join(' ') },
        chainDepth: 0,
      },
    })
    setRestSession(null)
    playSfx('sleep', settings.sound)
  }

  const equipItem = (id: string) => {
    if (!activeSave?.game?.player) return
    const inventory = activeSave.game.inventory.map((item) => item.id === id ? { ...item, equipped: !item.equipped } : item)
    const player = derivePlayerStats(activeSave.game.player, inventory)
    updateSave({ ...activeSave, game: { ...activeSave.game, inventory, player, energy: Math.min(activeSave.game.energy, player.maxEnergy) } })
  }

  const consumeItem = (item: InventoryItem) => {
    if (!activeSave?.game?.player || !item.consumable) return
    const game = activeSave.game
    const inventory = game.inventory.map((entry) => entry.id === item.id ? { ...entry, quantity: entry.quantity - 1 } : entry).filter((entry) => entry.quantity > 0)
    const sourcePlayer = game.player!
    const player = { ...sourcePlayer }
    const nextGame = { ...game, inventory, player }
    if (item.category === 'medicine') player.health = clamp(player.health + Math.round(18 * healingMultiplier(player.unlockedSkills)), 0, player.maxHealth)
    else if (item.category === 'food') nextGame.energy = clamp(game.energy + 18, 0, player.maxEnergy)
    updateSave({ ...activeSave, game: nextGame })
    setNotice({ title: item.name, text: item.category === 'medicine' ? 'Health restored.' : 'Energy restored.' })
    playSfx('reward', settings.sound)
  }

  const toggleCompanionParty = (companionId: string) => {
    if (!activeSave?.game?.player) return
    const game = activeSave.game
    const companion = game.companions.find((entry) => entry.id === companionId)
    if (!companion) return
    const attrs = effectiveAttributes(game.player!, game.inventory)
    const capacity = partyCapacity(attrs.charisma)
    const activeCount = 1 + activeCompanions(game.companions).length
    if (!companion.inParty && activeCount >= capacity) {
      setNotice({ title: 'Party full', text: `This party can hold ${capacity} people including you. Raise Charisma or leave someone at the shelter.` })
      playSfx('error', settings.sound)
      return
    }
    const companions = game.companions.map((entry) => entry.id === companionId ? { ...entry, inParty: !entry.inParty, task: !entry.inParty ? entry.task : 'idle' } : entry)
    updateSave({ ...activeSave, game: { ...game, companions } })
    playSfx('click', settings.sound)
  }

  const assignCompanionTask = (companionId: string, task: CompanionTask) => {
    if (!activeSave?.game) return
    const game = activeSave.game
    const companion = game.companions.find((entry) => entry.id === companionId)
    const definition = companionTasks.find((entry) => entry.id === task)
    if (!companion || !definition || companion.inParty) return
    if (definition.requiresUpgrade && !game.shelter.upgrades.includes(definition.requiresUpgrade)) {
      setNotice({ title: 'Task unavailable', text: `Build ${definition.requiresUpgrade.replaceAll('-', ' ')} first.` })
      return
    }
    if (definition.requiresItem && !companion.inventory.some((item) => item.id === definition.requiresItem && item.equipped)) {
      setNotice({ title: 'Equipment required', text: `${companion.name} needs ${createItem(definition.requiresItem).name}.` })
      return
    }
    updateSave({ ...activeSave, game: { ...game, companions: game.companions.map((entry) => entry.id === companionId ? { ...entry, task } : entry) } })
    playSfx('click', settings.sound)
  }

  const transferItemToCompanion = (itemId: string, companionId: string) => {
    if (!activeSave?.game) return
    const source = activeSave.game.inventory.find((item) => item.id === itemId && item.quantity > 0)
    if (!source) return
    const companion = activeSave.game.companions.find((entry) => entry.id === companionId)
    if (!companion) return
    const transferred = { ...source, quantity: 1, equipped: false }
    const inventory = activeSave.game.inventory.map((entry) => entry.id === itemId ? { ...entry, quantity: entry.quantity - 1, equipped: entry.quantity > 1 ? entry.equipped : false } : entry).filter((entry) => entry.quantity > 0)
    const companions = activeSave.game.companions.map((entry) => entry.id === companionId ? { ...entry, inventory: addInventory(entry.inventory, [itemId]) } : entry)
    companions.forEach((entry) => {
      if (entry.id === companionId) entry.inventory = entry.inventory.map((item) => item.id === itemId && item.quantity === 1 ? { ...transferred, quantity: 1 } : item)
    })
    updateSave({ ...activeSave, game: { ...activeSave.game, inventory, companions } })
    setNotice({ title: 'Item assigned', text: `${source.name} moved to ${companion.name}.` })
  }

  const returnCompanionItem = (itemId: string, companionId: string) => {
    if (!activeSave?.game) return
    const companion = activeSave.game.companions.find((entry) => entry.id === companionId)
    const source = companion?.inventory.find((item) => item.id === itemId && item.quantity > 0)
    if (!source || !companion) return
    const inventory = addInventory(activeSave.game.inventory, [itemId])
    const companions = activeSave.game.companions.map((entry) => entry.id === companionId ? { ...entry, inventory: entry.inventory.map((item) => item.id === itemId ? { ...item, quantity: item.quantity - 1, equipped: false } : item).filter((item) => item.quantity > 0) } : entry)
    updateSave({ ...activeSave, game: { ...activeSave.game, inventory, companions } })
    setNotice({ title: 'Item returned', text: `${source.name} returned to the shared chest.` })
  }

  const equipCompanionItem = (itemId: string, companionId: string) => {
    if (!activeSave?.game) return
    const companions = activeSave.game.companions.map((companion) => companion.id === companionId ? { ...companion, inventory: companion.inventory.map((item) => item.id === itemId ? { ...item, equipped: !item.equipped } : item) } : companion)
    updateSave({ ...activeSave, game: { ...activeSave.game, companions } })
    playSfx('click', settings.sound)
  }

  const unlockSkill = (skillId: string) => {
    if (!activeSave?.game?.player) return
    const player = activeSave.game.player
    const skill = skillDefinitions.find((entry) => entry.id === skillId)
    if (!skill) return
    const attributes = effectiveAttributes(player, activeSave.game.inventory)
    if (!canUnlockSkill(skill, player.unlockedSkills, attributes, player.skillPoints)) {
      playSfx('error', settings.sound)
      return
    }
    const nextPlayer = { ...player, skillPoints: player.skillPoints - skill.cost, unlockedSkills: [...player.unlockedSkills, skill.id] }
    updateSave({ ...activeSave, game: { ...activeSave.game, player: nextPlayer } })
    setNotice({ title: `Unlocked: ${skill.name}`, text: skill.unlocks })
    playSfx('reward', settings.sound)
  }

  const craft = (recipe: CraftRecipe) => {
    if (!activeSave?.game?.player) return
    const game = activeSave.game
    const player = game.player!
    const attributes = effectiveAttributes(player, game.inventory)
    if (!canCraft(recipe, game, attributes, player.unlockedSkills)) {
      setNotice({ title: 'Cannot craft yet', text: recipeLockReason(recipe, game, attributes, player.unlockedSkills) ?? (missingInputs(recipe, game.inventory).join(', ') || `Requires ${recipe.energy} energy.`) })
      playSfx('error', settings.sound)
      return
    }
    let nextGame = applyRecipe(game, recipe)
    for (let index = 0; index < recipe.time; index += 1) nextGame = advanceClock(nextGame)
    nextGame.player = addExperience(player, 12 + recipe.time * 4, effectiveAttributes(player, nextGame.inventory).intelligence)
    updateSave({ ...activeSave, game: nextGame })
    setNotice({ title: recipe.name, text: recipe.story })
    playSfx('craft', settings.sound)
  }

  const contribute = (option: (typeof contributionOptions)[number]) => {
    if (!activeSave?.game?.player || activeSave.game.shelter.type !== 'river-settlement') return
    const game = activeSave.game
    const player = game.player!
    const charisma = effectiveAttributes(player, game.inventory).charisma
    if (option.requirement && charisma < option.requirement.charisma) {
      setNotice({ title: 'Charisma required', text: `This contribution needs Charisma ${option.requirement.charisma}.` })
      return
    }
    if (game.energy < Math.abs(option.energy) || game.food + option.food < 0) {
      setNotice({ title: 'Not enough resources', text: 'You cannot complete this contribution with the current energy or food.' })
      return
    }
    if (option.material && recipeItemCount(game.inventory, option.material) < 2) {
      setNotice({ title: 'Material missing', text: `This work requires 2 ${createItem(option.material).name}.` })
      return
    }
    let inventory = game.inventory
    if (option.material) inventory = inventory.map((item) => item.id === option.material ? { ...item, quantity: item.quantity - 2 } : item).filter((item) => item.quantity > 0)
    const nextPlayer = addExperience(player!, option.xp, effectiveAttributes(player!, inventory).intelligence)
    const nextGame: GameplayState = {
      ...advanceClock(game),
      energy: clamp(game.energy + option.energy, 0, nextPlayer.maxEnergy),
      food: Math.max(0, game.food + option.food),
      inventory,
      player: nextPlayer,
      shelter: {
        ...game.shelter,
        contributionDue: false,
        standing: game.shelter.standing + option.standing,
        security: game.shelter.security + (option.security ?? 0),
        water: game.shelter.water + (option.water ?? 0),
      },
    }
    updateSave({ ...activeSave, game: nextGame })
    setNotice({ title: option.title, text: contributionText(option, settings) })
    playSfx('reward', settings.sound)
  }

  const setSound = (enabled: boolean) => {
    setSettings({ ...settings, sound: enabled })
    if (enabled) playMusic(true)
    else {
      music.current?.pause()
      setMusicStarted(false)
    }
  }

  const toggleMusic = () => {
    if (musicStarted) setSound(false)
    else setSound(true)
  }

  const setFullscreen = (enabled: boolean) => {
    setSettings({ ...settings, fullscreen: enabled })
    if (enabled) void document.documentElement.requestFullscreen?.().catch(() => undefined)
    else if (document.fullscreenElement) void document.exitFullscreen?.()
  }

  const renderSettings = () => (
    <>
      <p className="eyebrow">System</p>
      <h2>Settings</h2>
      <label className="setting-row">
        <span><strong>Fullscreen</strong><small>Use the entire display</small></span>
        <input type="checkbox" checked={settings.fullscreen} onChange={(event) => setFullscreen(event.target.checked)} />
      </label>
      <label className="setting-row">
        <span><strong>Music and sound</strong><small>Contextual offline music plus original interface effects</small></span>
        <input type="checkbox" checked={settings.sound} onChange={(event) => setSound(event.target.checked)} />
      </label>
      <fieldset className="filter-setting">
        <legend>Content filter</legend>
        <label><input type="radio" name="filter" checked={settings.filterMode === 'pg'} onChange={() => setSettings({ ...settings, filterMode: 'pg' })} /> PG</label>
        <label><input type="radio" name="filter" checked={settings.filterMode === 'immersive'} onChange={() => setSettings({ ...settings, filterMode: 'immersive' })} /> Immersive</label>
        <p>{settings.filterMode === 'pg' ? 'Danger remains tense, with severe detail softened.' : 'Scenes use direct physical detail and sharper consequences.'}</p>
      </fieldset>
    </>
  )

  const renderPanel = () => {
    if (!panel) return null
    return (
      <div className="overlay" onMouseDown={(event) => event.target === event.currentTarget && setPanel(null)}>
        <section className="dialog" role="dialog" aria-modal="true">
          <button type="button" className="close-button" aria-label="Close" onClick={() => setPanel(null)}>×</button>
          {panel === 'settings' && renderSettings()}
          {panel === 'load' && (
            <>
              <p className="eyebrow">Session saves</p>
              <h2>Load Game</h2>
              <div className="save-list">
                {saves.map((save) => (
                  <article className="save-row" key={save.id}>
                    <button type="button" onClick={() => { setActiveSave(normalizeSave(save)); setPanel(null) }}>
                      <strong>{save.name}</strong>
                      <span>{save.game ? `Day ${save.game.day} · ${save.game.location}` : `Prologue · Step ${save.prologue.step + 1}`}</span>
                      <small>{new Date(save.updatedAt).toLocaleString()}</small>
                    </button>
                    <button type="button" className="delete-button" onClick={() => { deleteSave(save.id); refreshSaves() }}>Delete</button>
                  </article>
                ))}
              </div>
            </>
          )}
          {panel === 'attributions' && (
            <>
              <p className="eyebrow">Licenses & creators</p>
              <h2>Attributions</h2>
              <p className="dialog-intro">Bundled assets are stored locally for offline play and tracked through Git LFS. Licenses appear with exact source and modification records.</p>
              <div className="attribution-list">
                {attributions.map((entry) => (
                  <article key={`${entry.title}-${entry.creator}`}>
                    <h3>{entry.title}</h3>
                    <p>By {entry.creator}</p>
                    <p><a href={entry.source} target="_blank" rel="noreferrer">Source</a> · {entry.license}</p>
                    <small>{entry.modifications}</small>
                  </article>
                ))}
              </div>
            </>
          )}
        </section>
      </div>
    )
  }

  if (!activeSave) {
    return (
      <main className="menu-shell" onPointerDown={() => playMusic()}>
        <div className="menu-art" style={{ backgroundImage: `url('${menuArt}')` }} />
        <div className="menu-grade" />
        <section className="menu-card">
          <p className="eyebrow">A single-player survival chronicle</p>
          <h1>POST <span>HOSTIS</span></h1>
          <p className="subtitle">The modern world ended. Survival began.</p>
          <nav className="menu-actions" aria-label="Main menu">
            <button type="button" className="primary" onClick={newGame}>New Game <span>→</span></button>
            <button type="button" disabled={saves.length === 0} onClick={continueGame}>Continue</button>
            <button type="button" disabled={saves.length === 0} onClick={() => setPanel('load')}>Load Game</button>
            <button type="button" onClick={() => setPanel('settings')}>Settings</button>
            <button type="button" onClick={() => setPanel('attributions')}>Attributions</button>
          </nav>
          <button type="button" className="music-control" onClick={toggleMusic}>
            {musicStarted ? '♫ Soundtrack playing' : settings.sound ? '♫ Start soundtrack' : '♪ Enable music'}
          </button>
          <small className="build-note">{totalScenarioCount} authored and generated exploration scenarios · offline build</small>
        </section>
        {renderPanel()}
      </main>
    )
  }

  const prologue = activeSave.prologue
  const background = getOption(backgrounds, prologue.backgroundId)
  const calamity = getOption(calamities, prologue.calamityId)
  const location = getOption(startingLocations, prologue.locationId)
  const carriedItem = getOption(carriedItems, prologue.itemId)
  const escalation = prologueEscalation(prologue.locationId, prologue.calamityId)

  const renderPrologue = () => {
    const goBack = () => {
      if (prologue.step === 0) setActiveSave(null)
      else advancePrologue({}, prologue.step - 1)
    }

    return (
      <main className="novel-shell" onPointerDown={() => playMusic()}>
        <header className="novel-header">
          <button type="button" onClick={goBack}>← {prologue.step === 0 ? 'Main menu' : 'Back'}</button>
          <span>POST HOSTIS</span>
          <button type="button" onClick={() => updateSave(activeSave)}>Save</button>
        </header>

        {prologue.step === 0 && (
          <StoryScreen art={menuArt} chapter="The final ordinary week" speaker="THE WORLD" onContinue={() => advancePrologue()}>
            <p>For months, the signs were everywhere. Empty shelves. Silent factories. Fuel limits printed in smaller type than the emergency number. Soldiers standing on streets that had never needed soldiers.</p>
            <p>People still went to work. They complained, paid what they could, and waited for someone above them to announce that order had returned.</p>
          </StoryScreen>
        )}
        {prologue.step === 1 && (
          <StoryScreen art="/assets/art/parking.jpg" chapter="The day the promise failed" speaker="THE WORLD" onContinue={() => advancePrologue()}>
            <p>No single disaster ended civilization. It was the certainty that help was coming, followed by the silence when it did not.</p>
            <p>Economies failed. Disease spread. Old wars fired their last weapons. Specialists and the wealthy watched Earth from farther away. The world was not uninhabitable. It became unsafe, unorganized, and responsible for itself.</p>
          </StoryScreen>
        )}
        {prologue.step === 2 && (
          <ChoiceScreen art="/assets/art/workshop.jpg" chapter="Your old life" title="What did you do before the streets went quiet?" text="The title will not survive, but its training, habits, and attribute strengths will.">
            {prologue.backgroundOptions.map((option) => {
              const trait = traitDefinitions[option.id]
              return (
                <button type="button" className="cinematic-choice" key={option.id} onClick={() => advancePrologue({ backgroundId: option.id })}>
                  <span className="choice-index">Former profession</span>
                  <strong>{option.name}</strong>
                  <p>{option.description}</p>
                  <div className="attribute-tags">{Object.entries(trait?.bonuses ?? {}).map(([attribute, value]) => <span key={attribute}>+{value} {attribute}</span>)}</div>
                  <small>{trait?.perk}: {trait?.note}</small>
                </button>
              )
            })}
          </ChoiceScreen>
        )}
        {prologue.step === 3 && (
          <StoryScreen art="/assets/art/abandoned-car.jpg" chapter="The skill that remained" speaker={background?.name.toUpperCase() ?? 'YOU'} onContinue={() => advancePrologue()}>
            <p>{backgroundReflection(prologue.backgroundId)}</p>
            <p>Then emergency numbers stopped answering. Every distant failure became local at once, and the life you trained for became an unfinished memory.</p>
          </StoryScreen>
        )}
        {prologue.step === 4 && (
          <ChoiceScreen art="/assets/art/pripyat.jpg" chapter="The deepest wound" title="Which calamity broke the last promise of return?" text="Many things went wrong. One failure determined the speed, violence, scarcity, and shape of what came after.">
            {prologue.calamityOptions.map((option) => (
              <button type="button" className="cinematic-choice" key={option.id} onClick={() => advancePrologue({ calamityId: option.id })}>
                <span className="choice-index">Defining catastrophe</span>
                <strong>{option.name}</strong>
                <p>{option.description}</p>
                <small>The event pool, hazards, and deeper routes will reflect this choice.</small>
              </button>
            ))}
          </ChoiceScreen>
        )}
        {prologue.step === 5 && (
          <StoryScreen art={calamity?.id === 'ai-takeover' ? '/assets/art/workshop.jpg' : '/assets/art/factory.jpg'} chapter="After the break" speaker={calamity?.name.toUpperCase() ?? 'THE CALAMITY'} onContinue={() => advancePrologue()}>
            <p>{calamityNarratives[prologue.calamityId ?? '']}</p>
            <p>{calamity?.id === 'ai-takeover' ? 'AI systems became visible in gates, traffic lights, factories, clinics, and emergency screens. The takeover was not one machine becoming evil; it was thousands of automated rules continuing without a human allowed to define safety.' : 'Smaller failures continued beneath it: ruined crops, abandoned weapons, angry crowds, roaming animals, sickness, and nuclear scars scattered far from the cities that made them.'}</p>
          </StoryScreen>
        )}
        {prologue.step === 6 && (
          <ChoiceScreen art="/assets/art/abandoned-car.jpg" chapter="The moment it became real" title="Where were you when everything broke loose?" text="Your starting place will shape initial supplies, contacts, first-night shelter options, and the people who become available.">
            {prologue.locationOptions.map((option) => (
              <button type="button" className="cinematic-choice" key={option.id} onClick={() => advancePrologue({ locationId: option.id })}>
                <span className="choice-index">Starting position</span>
                <strong>{option.name}</strong>
                <p>{option.description}</p>
                <small>Starting inventory and companion contacts vary by location.</small>
              </button>
            ))}
          </ChoiceScreen>
        )}
        {prologue.step === 7 && (
          <StoryScreen art="/assets/art/parking.jpg" chapter="First hours" speaker={location?.name.toUpperCase() ?? 'THE LAST PLACE'} onContinue={() => advancePrologue()}>
            <p>{locationNarratives[prologue.locationId ?? '']}</p>
            <p>By the time you understood the scale, the roads already belonged to people who did not know your name. Standing still had become a different kind of danger.</p>
          </StoryScreen>
        )}
        {prologue.step === 8 && (
          <ChoiceScreen art="/assets/art/workshop.jpg" chapter="One useful thing" title="What did you manage to keep with you?" text="In the first panic, there was room for only one personal object. It may become a tool, a trade, or a memory.">
            {prologue.itemOptions.map((option) => {
              const item = createItem(option.id)
              return (
                <button type="button" className="cinematic-choice" key={option.id} onClick={() => advancePrologue({ itemId: option.id })}>
                  <span className={`rarity rarity-${item.rarity}`}>{item.rarity}</span>
                  <strong>{option.name}</strong>
                  <p>{option.description}</p>
                  <small>{formatBonuses(item) || (item.consumable ? 'Consumable · immediate survival value' : `Trade value ${item.value ?? 0}`)}</small>
                </button>
              )
            })}
          </ChoiceScreen>
        )}
        {prologue.step === 9 && (
          <StoryScreen art="/assets/art/pathway.jpg" chapter="The object that remained" speaker={carriedItem?.name.toUpperCase() ?? 'ONE OBJECT'} onContinue={() => advancePrologue()}>
            <p>{itemNarratives[prologue.itemId ?? '']}</p>
            <p>It seems small until a beam blocks the road, a stranger demands proof of intent, or the dark lasts longer than courage does.</p>
          </StoryScreen>
        )}
        {prologue.step === 10 && (
          <StoryScreen art="/assets/art/pripyat.jpg" chapter="The breakout" speaker="THE FIRST HOUR" onContinue={() => advancePrologue()}>
            <p>{escalation[0]}</p>
            <p>{escalation[1]}</p>
          </StoryScreen>
        )}
        {prologue.step === 11 && (
          <StoryScreen art="/assets/art/ruins-dawn.svg" chapter="The route to someone familiar" speaker="THE HOURS AFTER" onContinue={() => advancePrologue()}>
            <p>{escalation[2]}</p>
            <p>{escalation[3]}</p>
            <p>{relationshipLeadIn(prologue.acquaintanceRelation, prologue.acquaintanceHistory, 'The person calling you')}</p>
          </StoryScreen>
        )}
        {prologue.step === 12 && (
          <section className="story-scene identity-scene">
            <div className="scene-art" style={{ backgroundImage: "url('/assets/art/pripyat.jpg')" }} />
            <div className="scene-shade" />
            <div className="scene-dialogue identity-dialogue">
              <p className="eyebrow">A familiar voice · {prologue.acquaintanceRelation}</p>
              <p className="scene-speaker">UNKNOWN ACQUAINTANCE</p>
              <div className="scene-copy">
                <p>Dust separates you from the person calling. They are not sure they recognize you, only the rhythm of your voice and an older shared memory.</p>
                <blockquote>“If that is really you, say your name.”</blockquote>
              </div>
              <div className="identity-form">
                <label>Your name<input value={prologue.playerName} maxLength={24} placeholder="Enter your name" onChange={(event) => advancePrologue({ playerName: event.target.value }, 12)} /></label>
                <fieldset><legend>Gender</legend><button type="button" className={prologue.gender === 'male' ? 'selected' : ''} onClick={() => advancePrologue({ gender: 'male' }, 12)}>Male</button><button type="button" className={prologue.gender === 'female' ? 'selected' : ''} onClick={() => advancePrologue({ gender: 'female' }, 12)}>Female</button></fieldset>
                <button type="button" className="scene-continue" disabled={!prologue.playerName.trim() || !prologue.gender} onClick={finishIdentity}>“It is {prologue.playerName.trim() || 'me'}.”<span>→</span></button>
              </div>
            </div>
          </section>
        )}
        {prologue.step === 13 && (
          <StoryScreen art="/assets/art/workshop.jpg" chapter="The rescue" speaker={prologue.coworkerName} onContinue={() => advancePrologue()} action="Lift the debris">
            <p>“{prologue.playerName}?” The voice reaches you from beneath the wreckage. For a moment, you remember an old route, an unfinished conversation, and someone who mattered without being close.</p>
            {rescueNarrative(prologue.locationId, prologue.calamityId, prologue.itemId, prologue.backgroundId).map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
          </StoryScreen>
        )}
        {prologue.step === 14 && (
          <ChoiceScreen art="/assets/art/pripyat.jpg" chapter="Before nightfall" title="Where will you both spend the night?" text={`${prologue.coworkerName}, ${prologue.acquaintanceRelation}, can walk. Neither of you can remain in the open. This choice establishes your first shelter’s real rules, resources, jobs, and people.`}>
            {shelterChoicesFor(prologue).map((shelter) => (
              <button type="button" className="cinematic-choice" key={shelter.id} onClick={() => chooseShelter(shelter.id, shelter.name)}>
                <span className="choice-index">First shelter</span>
                <strong>{shelter.title}</strong>
                <p>{shelter.description}</p>
                <small>{shelter.startingBonuses}</small>
              </button>
            ))}
          </ChoiceScreen>
        )}
        {prologue.step === 15 && (
          <StoryScreen art={shelterArt(prologue.shelterId)} chapter="The first night" speaker={`${prologue.playerName} & ${prologue.coworkerName}`} onContinue={beginDayOne} action="Begin Day 1">
            <p>You claim a corner of {prologue.shelterName ?? 'the ruins'}, barricade one entrance, and spend the final hours checking for water, smoke, and footsteps.</p>
            <p>Morning arrives without rescue crews and without a safe old routine. It arrives as a day with enough air in it to explore, build, assign work, and choose what becomes permanent.</p>
          </StoryScreen>
        )}
      </main>
    )
  }

  if (!activeSave.game?.player) return renderPrologue()

  const game = activeSave.game!
  const player = game.player!
  const playerAttributes = effectiveAttributes(player, game.inventory)
  const attributes = partyAttributes(playerAttributes, game.companions ?? [])
  const activeMembers = activeCompanions(game.companions ?? [])
  const capacity = partyCapacity(playerAttributes.charisma)
  const weight = inventoryWeight(game.inventory)
  const locationArt = shelterArt(prologue.shelterId)
  const nextDepth = (game.chainDepth ?? 0) + 1
  const overweight = weight > player.carryCapacity
  const nextExploreCost = explorationEnergyCost(nextDepth, overweight, player.unlockedSkills)
  const partyMemberCount = 1 + (game.companions?.length ?? 0)
  const returnToShelter = () => {
    updateSave({ ...activeSave, game: { ...game, chainDepth: 0 } })
    setEventResult(null)
    setActiveEvent(null)
  }

  const renderRestDialog = () => restSession && (
    <div className="overlay">
      <section className="dialog rest-dialog" role="dialog" aria-modal="true">
        <button type="button" className="close-button" aria-label="Close rest conversation" onClick={() => setRestSession(null)}>×</button>
        <p className="eyebrow">Rest · {game.time}</p>
        <h2>{restSession.companionName}</h2>
        <p className="story-copy">{restSession.story.text.replaceAll('your coworker', restSession.companionName).replaceAll('Coworker', restSession.companionName)}</p>
        {!restSession.after ? (
          <div className="rest-options">
            {restSession.story.options.map((option) => (
              <button type="button" key={option.id} onClick={() => { finishRest(option); playSfx('rest', settings.sound) }}>
                <strong>{option.label}</strong>
                <small>Energy +{Math.min(option.energy, restEnergy({ ...player, attributes: playerAttributes }, option.energy))} · XP +{actualXpGain(option.xp, playerAttributes.intelligence)} · advances time</small>
              </button>
            ))}
          </div>
        ) : (
          <div className="rest-result"><p>{restSession.after}</p><strong>Energy +{restSession.energy}</strong><button type="button" onClick={() => setRestSession(null)}>Continue</button></div>
        )}
      </section>
    </div>
  )

  const renderChestModal = () => modal === 'chest' && (
    <div className="overlay" onMouseDown={(event) => event.target === event.currentTarget && setModal(null)}>
      <section className="dialog chest-dialog" role="dialog" aria-modal="true">
        <button type="button" className="close-button" onClick={() => setModal(null)}>×</button>
        <p className="eyebrow">Shared inventory · player equipment</p>
        <h2>Chest</h2>
        <div className="capacity-bar"><span>Weight {weight.toFixed(1)} / {player.carryCapacity}</span><div><i style={{ width: `${Math.min(100, weight / player.carryCapacity * 100)}%` }} /></div></div>
        <section className="character-summary">
          <header><div><strong>{player.traitName ?? 'Survivor'}</strong><span>Level {player.level} · {player.xp}/{player.xpToNext} XP · {player.skillPoints} skill point{player.skillPoints === 1 ? '' : 's'}</span></div><span>{Math.round(player.health)} health</span></header>
          <div className="attribute-cards">
            {(Object.keys(playerAttributes) as AttributeName[]).map((key) => <button type="button" className="tooltip-target" data-tooltip={attributeDefinitions[key].detail} key={key}><span>{attributeDefinitions[key].name}</span><strong>{playerAttributes[key]}</strong><small>{attributeDefinitions[key].summary}</small></button>)}
          </div>
        </section>
        <label className="assign-target">Assign items to
          <select value={selectedCompanionId} onChange={(event) => setSelectedCompanionId(event.target.value)}>
            {game.companions.map((companion) => <option value={companion.id} key={companion.id}>{companion.name}</option>)}
          </select>
        </label>
        <div className="inventory-list">
          {game.inventory.map((item) => (
            <article key={item.id} className={`inventory-item rarity-${item.rarity ?? 'common'}`}>
              <div><span className="inventory-category">{item.category}</span><h3>{item.name} {item.quantity > 1 && `×${item.quantity}`}</h3><p>{item.description}</p><small>{formatBonuses(item) || `Value ${item.value ?? 0} · ${item.weight ?? 0.2} weight`}</small></div>
              <div className="item-actions">
                {item.bonuses && Object.keys(item.bonuses).length > 0 && <button type="button" onClick={() => equipItem(item.id)}>{item.equipped ? 'Unequip' : 'Equip'}</button>}
                {item.consumable && <button type="button" onClick={() => consumeItem(item)}>Use</button>}
                {game.companions.length > 0 && <button type="button" disabled={!selectedCompanionId} onClick={() => transferItemToCompanion(item.id, selectedCompanionId)}>Give</button>}
              </div>
            </article>
          ))}
        </div>
        <button type="button" className="dialog-footer-action" onClick={() => setModal('party')}>Manage companion inventory and jobs →</button>
      </section>
    </div>
  )

  const renderPartyModal = () => modal === 'party' && (
    <div className="overlay" onMouseDown={(event) => event.target === event.currentTarget && setModal(null)}>
      <section className="dialog party-dialog" role="dialog" aria-modal="true">
        <button type="button" className="close-button" onClick={() => setModal(null)}>×</button>
        <p className="eyebrow">Party & shelter work</p>
        <h2>{activeMembers.length + 1}/{capacity} traveling</h2>
        <p className="dialog-intro">Each traveling companion contributes half of every base attribute, rounded down to a minimum of 1. Base party size is 2 total; every 5 Charisma adds 1.</p>
        <div className="companion-list">
          {game.companions.map((companion) => {
            const jobs = availableCompanionJobs(game.shelter.id)
            return (
              <article className={`companion-card ${companion.inParty ? 'traveling' : ''}`} key={companion.id}>
                <header><div><span>{companion.relationship}</span><h3>{companion.name}</h3></div><button type="button" disabled={!companion.inParty && activeMembers.length + 1 >= capacity} onClick={() => toggleCompanionParty(companion.id)}>{companion.inParty ? 'Leave at shelter' : 'Bring with you'}</button></header>
                <p>{companion.description}</p>
                <div className="companion-meters"><span>Health {companion.health}/{companion.maxHealth}</span><span>Energy {companion.energy}/{companion.maxEnergy}</span><span>Trust {companion.trust}/100</span><span>Morale {companion.morale}/100</span></div>
                <div className="companion-stats">{(Object.keys(companion.attributes) as AttributeName[]).map((key) => <span key={key} className="tooltip-target" data-tooltip={`Base ${key}. If traveling, contributes ${Math.max(1, Math.floor(companion.attributes[key] / 2))} to that party check.`}><small>{key.slice(0, 3)}</small><strong>{companion.attributes[key]}</strong><em>+{Math.max(1, Math.floor(companion.attributes[key] / 2))}</em></span>)}</div>
                <label className="task-select">Shelter task
                  <select disabled={companion.inParty} value={companion.task} onChange={(event) => assignCompanionTask(companion.id, event.target.value as CompanionTask)}>
                    {companionTasks.filter((task) => task.id === 'idle' || jobs.includes(task.id)).map((task) => <option key={task.id} value={task.id} disabled={Boolean(task.requiresUpgrade && !game.shelter.upgrades.includes(task.requiresUpgrade)) || Boolean(task.requiresItem && !companion.inventory.some((item) => item.id === task.requiresItem && item.equipped))}>{task.name}{task.requiresUpgrade && !game.shelter.upgrades.includes(task.requiresUpgrade) ? ` — build ${task.requiresUpgrade.replaceAll('-', ' ')}` : task.requiresItem && !companion.inventory.some((item) => item.id === task.requiresItem && item.equipped) ? ` — equip ${createItem(task.requiresItem).name}` : ''}</option>)}
                  </select>
                </label>
                <small>{companionTasks.find((task) => task.id === companion.task)?.description}</small>
                {companion.inParty && <p className="party-contribution">Traveling: contributes half of each base stat to checks.</p>}
                <div className="companion-inventory">
                  <h4>Personal inventory</h4>
                  {companion.inventory.length === 0 && <p>Nothing equipped.</p>}
                  {companion.inventory.map((item) => (
                    <div key={item.id}><span>{item.name}{item.quantity > 1 ? ` ×${item.quantity}` : ''}<small>{formatBonuses(item)}</small></span><div>{item.bonuses && <button type="button" onClick={() => equipCompanionItem(item.id, companion.id)}>{item.equipped ? 'Unequip' : 'Equip'}</button>}<button type="button" onClick={() => returnCompanionItem(item.id, companion.id)}>Return</button></div></div>
                  ))}
                </div>
              </article>
            )
          })}
        </div>
      </section>
    </div>
  )

  const renderSkillsModal = () => modal === 'skills' && (
    <div className="overlay" onMouseDown={(event) => event.target === event.currentTarget && setModal(null)}>
      <section className="dialog skills-dialog" role="dialog" aria-modal="true">
        <button type="button" className="close-button" onClick={() => setModal(null)}>×</button>
        <p className="eyebrow">Skill progression</p>
        <h2>Skill Tree</h2>
        <p className="dialog-intro">Level-ups grant 1 skill point. Skills unlock recipes, jobs, event branches, experience advantages, and shelter projects.</p>
        <div className="skill-point-banner">Available points: <strong>{player.skillPoints}</strong></div>
        <div className="skill-branches">
          {(Object.keys(skillBranches) as (keyof typeof skillBranches)[]).map((branch) => (
            <section className="skill-branch" key={branch} style={{ '--branch-color': skillBranches[branch].color } as React.CSSProperties}>
              <header><h3>{skillBranches[branch].name}</h3><p>{skillBranches[branch].summary}</p></header>
              <div className="skill-tiers">{[1, 2, 3, 4].map((tier) => <div className="skill-tier" key={tier}>{skillDefinitions.filter((skill) => skill.branch === branch && skill.tier === tier).map((skill) => {
                const unlocked = player.unlockedSkills.includes(skill.id)
                const usable = canUnlockSkill(skill, player.unlockedSkills, playerAttributes, player.skillPoints)
                const reason = skill.prerequisite && !player.unlockedSkills.includes(skill.prerequisite) ? `Requires ${skillDefinitions.find((entry) => entry.id === skill.prerequisite)?.name}` : skill.requirement && playerAttributes[skill.requirement.attribute] < skill.requirement.minimum ? `Requires ${skill.requirement.attribute} ${skill.requirement.minimum}` : player.skillPoints < skill.cost ? `Requires ${skill.cost} point` : ''
                return <button type="button" className={unlocked ? 'unlocked' : usable ? 'available' : 'locked'} key={skill.id} disabled={unlocked || !usable} onClick={() => unlockSkill(skill.id)}><span>Tier {skill.tier} · {skill.cost} point{skill.cost > 1 ? 's' : ''}</span><strong>{skill.name}</strong><p>{skill.description}</p><small>{skill.unlocks}</small>{!unlocked && reason && <em>{reason}</em>}</button>
              })}</div>)}</div>
            </section>
          ))}
        </div>
      </section>
    </div>
  )

  const renderCraftModal = () => modal === 'craft' && (
    <div className="overlay" onMouseDown={(event) => event.target === event.currentTarget && setModal(null)}>
      <section className="dialog crafting-dialog" role="dialog" aria-modal="true">
        <button type="button" className="close-button" onClick={() => setModal(null)}>×</button>
        <p className="eyebrow">Crafting bench</p>
        <h2>Make something durable</h2>
        <p className="dialog-intro">Recipes consume listed materials, energy, and time. A recipe can unlock shelter upgrades, companion jobs, and new exploration branches.</p>
        <div className="crafting-grid">
          {craftingRecipes.map((recipe) => {
            const lock = recipeLockReason(recipe, game, playerAttributes, player.unlockedSkills)
            const missing = missingInputs(recipe, game.inventory)
            const usable = canCraft(recipe, game, playerAttributes, player.unlockedSkills)
            return (
              <article className={`recipe-card ${usable ? 'available' : ''}`} key={recipe.id}>
                <span>{recipe.category} · {recipe.time} period{recipe.time === 1 ? '' : 's'}</span><h3>{recipe.name}</h3><p>{recipe.description}</p>
                <div className="recipe-inputs">
                  <strong>Needs</strong>
                  {Object.entries(recipe.inputs).map(([id, quantity]) => (
                    <span key={id} className={recipeItemCount(game.inventory, id) < quantity ? 'missing' : ''}>
                      {quantity} {createItem(id).name} <em>{recipeItemCount(game.inventory, id)}</em>
                    </span>
                  ))}
                </div>
                <div className="recipe-outputs"><strong>Creates</strong>{recipe.outputs.map((output) => <span key={output.itemId}>{output.quantity} {createItem(output.itemId).name}</span>)}{recipe.upgrade && <span>Upgrade: {recipe.upgrade.replaceAll('-', ' ')}</span>}</div>
                <small>−{recipe.energy} energy{recipe.skill ? ` · skill: ${recipe.skill.replaceAll('-', ' ')}` : ''}</small>
                {lock && <p className="recipe-lock">{lock}</p>}
                {!lock && missing.length > 0 && <p className="recipe-lock">Missing: {missing.join(', ')}</p>}
                <button type="button" disabled={!usable} onClick={() => craft(recipe)}>Craft</button>
              </article>
            )
          })}
        </div>
      </section>
    </div>
  )

  const renderShelterModal = () => modal === 'settlement' && (
    <div className="overlay" onMouseDown={(event) => event.target === event.currentTarget && setModal(null)}>

      <section className="dialog shelter-dialog" role="dialog" aria-modal="true">
        <button type="button" className="close-button" onClick={() => setModal(null)}>×</button>
        <p className="eyebrow">Shelter record</p><h2>{game.shelter.name}</h2>
        <p className="dialog-intro">{game.shelter.description}</p>
        <div className="shelter-stats"><span>Security <strong>{game.shelter.security}</strong></span><span>Comfort <strong>{game.shelter.comfort}</strong></span><span>Water <strong>{game.shelter.water}</strong></span><span>Standing <strong>{game.shelter.standing}</strong></span></div>
        <h3>People already here</h3><div className="resident-list">{game.shelter.residents.map((resident) => <p key={resident}>{resident}</p>)}</div>
        <h3>Rules</h3><ul className="rule-list">{game.shelter.rules.map((rule) => <li key={rule}>{rule}</li>)}</ul>
        <h3>Built systems</h3><div className="upgrade-list">{game.shelter.upgrades.length ? game.shelter.upgrades.map((upgrade) => <span key={upgrade}>{upgrade.replaceAll('-', ' ')}</span>) : <p>No permanent systems yet. Crafting and shelter projects will create jobs and exploration options.</p>}</div>
        {game.shelter.type === 'river-settlement' && <button type="button" className="contribution-open" onClick={() => setModal('contribute')} disabled={!game.shelter.contributionDue}>{game.shelter.contributionDue ? 'Choose today’s contribution →' : 'Today’s contribution complete'}</button>}
      </section>
    </div>
  )

  const renderContributionModal = () => modal === 'contribute' && (
    <div className="overlay" onMouseDown={(event) => event.target === event.currentTarget && setModal(null)}>
      <section className="dialog contribution-dialog" role="dialog" aria-modal="true">
        <button type="button" className="close-button" onClick={() => setModal(null)}>×</button>
        <p className="eyebrow">River Settlement · public contribution</p><h2>Work becomes standing</h2>
        <p className="dialog-intro">The river community is not a shelter you simply occupy. One visible contribution is expected each day. Missing it reduces standing; completing it unlocks trust, supplies, and future recruitment routes.</p>
        {!game.shelter.contributionDue && <p className="completed-note">Today’s contribution is already recorded.</p>}
        <div className="contribution-options">{contributionOptions.map((option) => {
          const blocked = !game.shelter.contributionDue || game.energy < Math.abs(option.energy) || game.food + option.food < 0 || Boolean(option.material && recipeItemCount(game.inventory, option.material) < 2) || Boolean(option.requirement && playerAttributes.charisma < option.requirement.charisma)
          return <button type="button" key={option.id} disabled={blocked} onClick={() => { contribute(option); setModal(null) }}><strong>{option.title}</strong><span>{option.description}</span><small>Energy {option.energy} · Food {option.food > 0 ? '+' : ''}{option.food} · Standing +{option.standing} · XP +{actualXpGain(option.xp, playerAttributes.intelligence)}{option.material ? ` · 2 ${createItem(option.material).name}` : ''}</small>{option.requirement && <em>Charisma {playerAttributes.charisma}/{option.requirement.charisma}</em>}</button>
        })}</div>
      </section>
    </div>
  )

  return (
    <main className="game-shell" onPointerDown={() => playMusic()}>
      <aside className="status-rail">
        <div className="day-block tooltip-target" data-tooltip="Time advances after work, exploration, crafting, rest, or contribution. Sleep advances to the next morning.">
          <p className="eyebrow">Day {game.day}</p>
          <strong>{game.time}</strong>
          <small>{activeMembers.length + 1}/{capacity} traveling</small>
        </div>
        <section className="status-section tooltip-target" data-tooltip="Your current shelter. Its rules, residents, security, comfort, water, and jobs affect each day.">
          <span>Location</span><strong>{game.location}</strong>
        </section>
        <section className="meter-section">
          <div className="meter-label tooltip-target" data-tooltip="At 0 health, the run becomes critically dangerous. Endurance and gear raise maximum health and reduce incoming harm."><span>Health</span><strong>{player.health}/{player.maxHealth}</strong></div>
          <div className="meter"><i style={{ width: `${player.health / player.maxHealth * 100}%` }} /></div>
          <div className="meter-label tooltip-target" data-tooltip="Energy limits exploration, crafting, and work. Exploration costs 25 base, farther chains cost more, and Endurance increases maximum energy."><span>Energy</span><strong>{game.energy}/{player.maxEnergy}</strong></div>
          <div className="meter energy"><i style={{ width: `${game.energy / player.maxEnergy * 100}%` }} /></div>
        </section>
        <section className="resource-grid">
          <div className="tooltip-target" data-tooltip="Food is consumed when the party sleeps. The group eats 1 food per actual group member, including shelter companions."><span>Food</span><strong>{game.food}</strong></div>
          <div className="tooltip-target" data-tooltip="Money is the broad trade value of coin, notes, promises, and local barter credit."><span>Money</span><strong>{game.money}</strong></div>
          <div className="tooltip-target" data-tooltip={`XP: ${player.xp}/${player.xpToNext}. Intelligence increases XP gain. Each level grants 1 skill point.`}><span>Level</span><strong>{player.level}</strong></div>
        </section>
        <section className="shelter-strip tooltip-target" data-tooltip="Shelter values describe security, comfort, water stores, and reputation with any resident community.">
          <span>Security {game.shelter.security}</span><span>Water {game.shelter.water}</span><span>Standing {game.shelter.standing}</span>
        </section>
        <section className="attribute-strip">
          {(Object.keys(attributes) as AttributeName[]).map((key) => (
            <div key={key} className="tooltip-target" data-tooltip={`${attributeDefinitions[key].detail} Traveling companions contribute half of each base stat, rounded down (minimum 1).`}>
              <span>{key.slice(0, 3)}</span><strong>{attributes[key]}</strong>
            </div>
          ))}
        </section>
        <div className="rail-actions">
          <button type="button" data-tooltip="Inspect shared inventory, player equipment, item effects, carry weight, and supplies." onClick={() => setModal('chest')}><span>▣</span> Chest</button>
          <button type="button" data-tooltip="Choose who travels, who stays, what equipment they carry, and their repeating shelter task." onClick={() => setModal('party')}><span>♟</span> Party</button>
          <button type="button" data-tooltip="Craft tools, medicine, gear, infrastructure, and upgrades using materials, skills, energy, and time." onClick={() => setModal('craft')}><span>⚒</span> Craft</button>
          <button type="button" data-tooltip="Spend level skill points on lasting survival, medical, crafting, diplomacy, and construction abilities." onClick={() => setModal('skills')}><span>⌘</span> Skills</button>
          <button type="button" data-tooltip="Inspect shelter residents, rules, upgrades, jobs, and settlement standing." onClick={() => setModal('settlement')}><span>⌂</span> Shelter</button>
          <button type="button" onClick={() => setPanel('settings')}><span>⚙</span> Settings</button>
          <button type="button" onClick={() => setActiveSave(null)}>Main menu</button>
        </div>
        <div className="rail-music"><button type="button" onClick={toggleMusic}>{musicStarted ? '♫' : '♪'}</button><span>{musicStarted ? 'Music playing' : settings.sound ? 'Start music' : 'Music off'}</span></div>
      </aside>

      <section className="game-world">
        <div className="scene-art" style={{ backgroundImage: `url('${locationArt}')` }} />
        <div className="world-shade" />
        <div className="world-copy">
          <p className="eyebrow">{game.time} · Day {game.day}</p>
          <h1>{game.location}</h1>
          <p>
            {activeMembers.length > 0 ? `${activeSave.name} and ${activeMembers.map((member) => member.name).join(', ')} have` : `${activeSave.name} has`} made a fragile place among the remains. {game.companions.length - activeMembers.length > 0 && `${game.companions.length - activeMembers.length} companion${game.companions.length - activeMembers.length === 1 ? ' remains' : 's remain'} at shelter on assigned work. `}
            There is enough time today for a deliberate risk, a quieter conversation, or work that makes tomorrow less fragile.
          </p>
          {game.shelter.type === 'river-settlement' && <p className="settlement-note">River rules are active: public weapons stay covered, water is shared, and {game.shelter.contributionDue ? 'one daily contribution is still owed' : 'today’s contribution has been recorded'}.</p>}
          {game.shelter.lastDailyReport && <p className="daily-report">Last night: {game.shelter.lastDailyReport}</p>}
          {overweight && <p className="warning">Over capacity: {weight.toFixed(1)} / {player.carryCapacity}. Exploring costs +3 energy until weight is reduced.</p>}
          {game.food < partyMemberCount && <p className="warning">The group has {game.food} food for {partyMemberCount} people. Sleep will reduce player and companion health unless more food is found.</p>}
          <div className="world-actions">
            <button type="button" disabled={game.energy < nextExploreCost || game.time === 'Night'} onClick={() => startExploration()}><strong>Explore</strong><span>−{nextExploreCost} base energy · depth 1</span></button>
            <button type="button" onClick={startRest}><strong>Rest</strong><span>Recover energy and speak with the group</span></button>
            <button type="button" onClick={() => setModal('craft')}><strong>Craft</strong><span>Turn materials into lasting options</span></button>
            <button type="button" onClick={() => setModal('party')}><strong>Party</strong><span>{activeMembers.length + 1}/{capacity} traveling · assign jobs</span></button>
            {game.shelter.type === 'river-settlement' && game.shelter.contributionDue && <button type="button" className="contribution-action" onClick={() => setModal('contribute')}><strong>Contribute</strong><span>Meet the settlement’s daily rule</span></button>}
            {(game.time === 'Evening' || game.time === 'Night') && <button type="button" className="sleep-action" onClick={sleep}><strong>Sleep</strong><span>Begin tomorrow · −{partyMemberCount} food</span></button>}
          </div>
        </div>
      </section>

      {activeEvent && !eventResult && (() => {
        const itemIds = game.inventory.map((item) => item.id)
        const skills = player.unlockedSkills
        const choices = visibleChoices(activeEvent, attributes, skills, itemIds)
        const baseCost = explorationEnergyCost(pendingDepth, overweight, skills)
        return (
          <section className="event-screen" aria-label={activeEvent.title}>
            <div className="event-backdrop" style={{ backgroundImage: `url('${eventArtPaths[activeEvent.art]}')` }} />
            <div className="event-shade" />
            <div className="event-content">
              <p className="eyebrow">Explore depth {pendingDepth} · {activeEvent.location} · {activeEvent.kind}</p>
              <h2>{activeEvent.title}</h2>
              <div className="event-story">
                {explorationContext(activeSave, activeEvent).map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
                <p>{eventText(activeEvent, settings.filterMode)}</p>
              </div>
              <div className="scene-intent">
                <span>Base travel cost: −{baseCost} energy</span>
                <span>Time after outcome: advances</span>
                <span>Returning early discards farther opportunities</span>
              </div>
              <div className="event-choice-list">
                {choices.map((choice) => {
                  const usable = canUseChoice(choice, attributes, skills, itemIds)
                  const requirement = choice.requirement
                  const lock = choiceLockReason(choice, attributes, skills, itemIds)
                  const preview = effectPreview(choice.outcome, baseCost, attributes.intelligence)
                  return (
                    <button type="button" key={choice.id} disabled={!usable} onClick={() => chooseEvent(choice)}>
                      <span><strong>{choice.label}</strong><small>{choice.hint}</small><small className="choice-effect">{preview.join(' · ')}</small></span>
                      {requirement && <em>{requirement.attribute} {attributes[requirement.attribute]}/{requirement.minimum}</em>}
                      {lock && <i className="lock-note">{lock}</i>}
                      {choice.exceptional && <b>Exceptional</b>}
                    </button>
                  )
                })}
              </div>
              <button type="button" className="event-retreat" onClick={retreatFromEvent}>Retreat without acting · −2 energy</button>
            </div>
          </section>
        )
      })()}

      {eventResult && (
        <section className="event-screen resolution-screen">
          <div className="event-backdrop" style={{ backgroundImage: `url('${eventArtPaths[eventResult.event.art]}')` }} />
          <div className="event-shade" />
          <div className="event-content">
            <p className="eyebrow">Depth {pendingDepth} resolved · {eventResult.choice.label}</p>
            <h2>{eventResult.outcome.title}</h2>
            <div className="event-story">
              <p>{outcomeText(eventResult.outcome, settings.filterMode)}</p>
              <p>{outcomeReturn(activeSave, eventResult.outcome)}</p>
            </div>
            <div className="outcome-summary">
              {effectPreview(eventResult.outcome, explorationEnergyCost(pendingDepth, overweight, player.unlockedSkills), attributes.intelligence).map((effect) => <span key={effect}>{effect}</span>)}
            </div>
            <div className="resolution-actions">
              <button type="button" className="return-button" onClick={returnToShelter}>Return to {game.location}</button>
              {pendingDepth < 5 && game.energy >= explorationEnergyCost(pendingDepth + 1, overweight, player.unlockedSkills) && (
                <button type="button" className="continue-button" onClick={() => startExploration(true)}>Continue exploring · depth {pendingDepth + 1} · −{explorationEnergyCost(pendingDepth + 1, overweight, player.unlockedSkills)} energy</button>
              )}
              {(game.energy < explorationEnergyCost(pendingDepth + 1, overweight, player.unlockedSkills)) && <span className="continue-blocked">Continue unavailable: not enough energy.</span>}
            </div>
          </div>
        </section>
      )}

      {renderRestDialog()}
      {renderChestModal()}
      {renderPartyModal()}
      {renderCraftModal()}
      {renderSkillsModal()}
      {renderShelterModal()}
      {renderContributionModal()}
      {notice && <section className="notice-toast" role="status"><button type="button" onClick={() => setNotice(null)}>×</button><strong>{notice.title}</strong><p>{notice.text}</p></section>}
      {renderPanel()}
    </main>
  )
}
