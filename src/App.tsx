import { useEffect, useState } from 'react'
// Legacy starter retained for reference; the active entry point uses GameApp.tsx and GameApp.css.

import { attributions } from './game/attributions'
import {
  backgrounds,
  calamities,
  carriedItems,
  randomCoworkerName,
  randomOptions,
  startingLocations,
} from './game/prologueData'
import {
  deleteSave,
  loadLatestSaveId,
  loadSaves,
  loadSettings,
  saveGame,
  saveSettings,
} from './game/storage'
import { selectExploreEvent } from './game/eventData'
import type { ExploreEvent } from './game/eventData'
import type { ChoiceOption, GameSave, GameSettings, GameplayState, PrologueState, InventoryItem } from './game/types'

type Panel = 'settings' | 'load' | 'attributions' | null

function createPrologue(): PrologueState {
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
    acquaintanceRelationId: 'coworker',
    acquaintanceRelation: 'a coworker',
    acquaintanceHistory: 'A familiar workplace acquaintance.',
    complete: false,
  }
}

export default function GameApp() {
  const [settings, setSettings] = useState<GameSettings>(loadSettings)
  const [panel, setPanel] = useState<Panel>(null)
  const [saves, setSaves] = useState<GameSave[]>(loadSaves)
  const [activeSave, setActiveSave] = useState<GameSave | null>(null)
  const [dialogueOpen, setDialogueOpen] = useState(true)
  const [chestOpen, setChestOpen] = useState(false)
  const [event, setEvent] = useState<ExploreEvent | null>(null)
  const [eventText, setEventText] = useState('')

  useEffect(() => saveSettings(settings), [settings])

  useEffect(() => {
    document.body.classList.toggle('pg-filter', settings.filterMode === 'pg')
  }, [settings.filterMode])

  useEffect(() => {
    if (!settings.fullscreen && document.fullscreenElement) {
      void document.exitFullscreen?.()
    } else if (settings.fullscreen && !document.fullscreenElement) {
      void document.documentElement.requestFullscreen?.().catch(() => undefined)
    }
  }, [settings.fullscreen])

  useEffect(() => {
    if (!settings.sound) return
    const AudioContextClass = window.AudioContext
    if (!AudioContextClass) return
    const context = new AudioContextClass()
    const master = context.createGain()
    master.gain.value = 0.018
    master.connect(context.destination)
    const oscillators = [55, 82.4].map((frequency) => {
      const oscillator = context.createOscillator()
      oscillator.type = 'sine'
      oscillator.frequency.value = frequency
      oscillator.detune.value = frequency === 55 ? -8 : 7
      oscillator.connect(master)
      oscillator.start()
      return oscillator
    })
    return () => {
      oscillators.forEach((oscillator) => oscillator.stop())
      void context.close()
    }
  }, [settings.sound])

  const refreshSaves = () => setSaves(loadSaves())

  const ensurePrologue = (save: GameSave): GameSave => {
    return save.prologue ? save : { ...save, prologue: createPrologue() }
  }

  const createGame = () => {
    const save = {
      id: crypto.randomUUID(),
      name: 'Unnamed Survivor',
      updatedAt: new Date().toISOString(),
      world: { turn: 1, location: 'The Ruins' },
      prologue: createPrologue(),
      companions: [],
      chainDepth: 0,
      craftedRecipeIds: [],
      shelter: {
        id: 'apartments', name: 'Reinforced Apartments', type: 'apartments', description: 'Legacy reference shelter.',
        security: 0, comfort: 0, water: 0, food: 0, population: 2, standing: 0,
        contributionDue: false, residents: [], rules: [], upgrades: [],
      },
    }
    saveGame(save)
    refreshSaves()
    setActiveSave(save)
    setDialogueOpen(true)
  }

  const continueGame = () => {
    const latestId = loadLatestSaveId()
    const latest = saves.find((save) => save.id === latestId) ?? saves[0]
    if (latest) setActiveSave(ensurePrologue(latest))
  }

  const updateSave = (save: GameSave) => {
    saveGame(save)
    refreshSaves()
    setActiveSave(save)
  }

  const advancePrologue = (changes: Partial<PrologueState> = {}, step?: number) => {
    if (!activeSave) return
    const prologue = {
      ...activeSave.prologue,
      ...changes,
      step: step ?? activeSave.prologue.step + 1,
    }
    updateSave({ ...activeSave, updatedAt: new Date().toISOString(), prologue })
  }

  const startGameplay = (shelter: string) => {
    if (!activeSave) return
    const item = findOption(carriedItems, activeSave.prologue.itemId)
    const inventory: InventoryItem[] = item
      ? [{ id: item.id, name: item.name, quantity: 1 }]
      : [{ id: 'traveler-clothes', name: 'Traveler’s Clothes', quantity: 1 }]
    const game: GameplayState = {
      day: 1,
      time: 'Evening',
      location: shelter,
      energy: 72,
      money: 0,
      food: 3,
      inventory,
      party: [activeSave.name, activeSave.prologue.coworkerName],
      explored: 0,
      companions: [],
      chainDepth: 0,
      craftedRecipeIds: [],
      shelter: {
        id: 'apartments', name: shelter, type: 'apartments', description: 'Legacy reference shelter.',
        security: 0, comfort: 0, water: 0, food: 0, population: 2, standing: 0,
        contributionDue: false, residents: [], rules: [], upgrades: [],
      },
    }
    updateSave({
      ...activeSave,
      world: { turn: 1, location: shelter },
      prologue: { ...activeSave.prologue, complete: true },
      game,
    })
  }

  const advanceTime = (game: GameplayState): GameplayState => {
    if (game.time === 'Morning') return { ...game, time: 'Afternoon' }
    if (game.time === 'Afternoon') return { ...game, time: 'Evening' }
    if (game.time === 'Evening') return { ...game, time: 'Night' }
    return { ...game, time: 'Morning', day: game.day + 1 }
  }

  const rest = (sleep: boolean) => {
    if (!activeSave?.game) return
    const game = activeSave.game
    if (sleep) {
      const cost = game.party?.length ?? 0
      updateSave({
        ...activeSave,
        game: { ...game, day: game.day + 1, time: 'Morning', energy: 100, food: Math.max(0, game.food - cost) },
      })
      return
    }
    updateSave({
      ...activeSave,
      game: { ...advanceTime(game), energy: Math.min(100, game.energy + 18) },
    })
  }

  const explore = () => {
    if (!activeSave?.game) return
    const selected = selectExploreEvent(activeSave, settings.filterMode)
    setEvent(selected.event)
    setEventText(selected.text)
  }

  const applyEventChoice = (effect: 'energy' | 'food' | 'money' | 'item' | 'morale') => {
    if (!activeSave?.game || !event) return
    const game = { ...activeSave.game }
    if (effect === 'energy') game.energy = Math.min(100, game.energy + 8)
    if (effect === 'food') game.food += 2
    if (effect === 'money') game.money += 8
    if (effect === 'item') {
      const existing = game.inventory.find((item) => item.id === event.id)
      game.inventory = existing
        ? game.inventory.map((item) => item.id === event.id ? { ...item, quantity: item.quantity + 1 } : item)
        : [...game.inventory, { id: event.id, name: event.title + ' Cache', quantity: 1 }]
    }
    if (effect === 'morale') game.energy = Math.min(100, game.energy + 12)
    game.energy = Math.max(0, game.energy - 6)
    game.explored += 1
    setEvent(null)
    setEventText('')
    updateSave({
      ...activeSave,
      game: advanceTime({ ...game }),
    })
  }

  if (activeSave?.game) {
    const game = activeSave.game
    return (
      <main className="game-layout">
        <aside className="status-rail">
          <div>
            <p className="eyebrow">Day {game.day}</p>
            <strong>{game.time}</strong>
          </div>
          <div className="status-location"><span>Location</span><strong>{game.location}</strong></div>
          <div className="resource-list">
            <div><span>Energy</span><strong>{game.energy}</strong></div>
            <div><span>Food</span><strong>{game.food}</strong></div>
            <div><span>Money</span><strong>{game.money}</strong></div>
          </div>
          <button type="button" className="rail-button" onClick={() => setChestOpen(true)}>Chest</button>
          <button type="button" className="rail-button skill-button" disabled>Skill Tree</button>
          <button type="button" className="rail-button" onClick={() => setActiveSave(null)}>Main Menu</button>
        </aside>

        <section className="game-world">
          <div className="world-art" style={{ backgroundImage: `url('/assets/${game.explored % 3 === 0 ? 'ruins-dawn.svg' : game.explored % 3 === 1 ? 'road-at-night.svg' : 'city-rain.svg'}')` }} />
          <div className="world-content">
            <p className="eyebrow">Day {game.day} · {game.time}</p>
            <h1>{game.location}</h1>
            <p>
              {(game.party?.length ?? 0) > 1
                ? `${activeSave.name} and ${activeSave.prologue.coworkerName} have made a temporary shelter among the remains.`
                : `${activeSave.name} has made a temporary shelter among the remains.`}
            </p>
            <div className="game-actions">
              <button type="button" onClick={explore}>Explore</button>
              <button type="button" onClick={() => rest(false)}>Rest</button>
              {(game.time === 'Evening' || game.time === 'Night') && (
                <button type="button" onClick={() => rest(true)}>Sleep · −{game.party?.length ?? 0} food</button>
              )}
            </div>
            {game.food === 0 && <p className="warning-text">There is no food left for the party.</p>}
          </div>
        </section>

        {chestOpen && (
          <div className="overlay" onMouseDown={(item) => item.target === item.currentTarget && setChestOpen(false)}>
            <section className="dialog inventory-dialog" role="dialog" aria-modal="true">
              <button className="close-button" type="button" onClick={() => setChestOpen(false)}>×</button>
              <p className="eyebrow">Chest</p>
              <h2>Inventory</h2>
              {game.inventory.length === 0 ? <p className="empty-state">The chest is empty.</p> : game.inventory.map((item) => (
                <div className="inventory-row" key={item.id}><span>{item.name}</span><strong>×{item.quantity}</strong></div>
              ))}
              <h3>Party</h3>
              {game.party?.map((member) => <p className="party-member" key={member}>{member}</p>)}
            </section>
          </div>
        )}

        {event && (
          <div className="overlay">
            <section className="dialog event-dialog" role="dialog" aria-modal="true">
              <p className="eyebrow">Explore · {event.location}</p>
              <h2>{event.title}</h2>
              <div className="event-art" style={{ backgroundImage: `url('/assets/${event.location === 'Countryside' || event.location === 'Wilds' ? 'greenhouse.svg' : event.location === 'Road' ? 'road-at-night.svg' : event.location === 'City' ? 'city-rain.svg' : 'ruins-dawn.svg'}')` }} />
              <p className="story-copy">{eventText}</p>
              <div className="event-choices">
                {event.choices.map((choice) => (
                  <button type="button" key={choice.label} onClick={() => applyEventChoice(choice.effect)}>{choice.label}</button>
                ))}
              </div>
            </section>
          </div>
        )}
      </main>
    )
  }

  if (activeSave) {
    const prologue = activeSave.prologue
    const background = findOption(backgrounds, prologue.backgroundId)
    const calamity = findOption(calamities, prologue.calamityId)
    const location = findOption(startingLocations, prologue.locationId)
    const item = findOption(carriedItems, prologue.itemId)

    const goBack = () => {
      if (prologue.step > 0) advancePrologue({}, prologue.step - 1)
      else setActiveSave(null)
    }

    const completeIdentity = () => {
      const name = prologue.playerName.trim()
      if (!name || !prologue.gender) return
      const coworkerName = prologue.coworkerName || randomCoworkerName(prologue.gender)
      updateSave({ ...activeSave, name, prologue: { ...prologue, coworkerName, step: 11 } })
    }

    return (
      <main className="novel-shell">
        <header className="novel-header">
          <button className="text-button" type="button" onClick={goBack}>← {prologue.step === 0 ? 'Main menu' : 'Back'}</button>
          <span>POST HOSTIS</span>
          <button className="text-button" type="button" onClick={() => updateSave(activeSave)}>Save</button>
        </header>
        <section className="novel-stage" onClick={() => dialogueOpen && prologue.step < 2 && advancePrologue()}>
          {prologue.step === 0 && (
            <div className="dialogue-page" style={{ backgroundImage: "url('/assets/ruins-dawn.svg')" }}>
              <p className="speaker-name">THE WORLD AFTER</p>
              <div className="dialogue-box">
                <p>For months, the signs were everywhere: empty shelves, quiet factories, soldiers in streets that had never needed soldiers.</p>
                <button type="button">Continue</button>
              </div>
            </div>
          )}

          {prologue.step === 1 && (
            <div className="dialogue-page" style={{ backgroundImage: "url('/assets/city-rain.svg')" }}>
              <p className="speaker-name">THE WORLD AFTER</p>
              <div className="dialogue-box">
                <p>No one disaster ended civilization. It was the certainty that help was coming, then the silence that arrived when it did not.</p>
                <button type="button" onClick={(story) => { story.stopPropagation(); advancePrologue() }}>Continue</button>
              </div>
            </div>
          )}

          {prologue.step === 2 && (
            <div className="story-panel">
              <p className="eyebrow">Before everything broke</p>
              <h1>What did you do before the streets went quiet?</h1>
              <p className="story-copy">The life you had trained for did not survive. The skill did.</p>
              <div className="choice-grid">
                {prologue.backgroundOptions.map((option) => (
                  <button key={option.id} type="button" className="choice-card" onClick={() => advancePrologue({ backgroundId: option.id })}><strong>{option.name}</strong><span>{option.description}</span><small>Carry this past</small></button>
                ))}
              </div>
            </div>
          )}

          {prologue.step === 3 && (
            <div className="dialogue-page" style={{ backgroundImage: "url('/assets/road-at-night.svg')" }}>
              <p className="speaker-name">{background?.name ?? 'YOU'}</p>
              <div className="dialogue-box"><p>In hindsight, the first sign was not the worst sign. It was only the point at which the old rules stopped holding.</p><button type="button" onClick={(story) => { story.stopPropagation(); advancePrologue() }}>Continue</button></div>
            </div>
          )}

          {prologue.step === 4 && (
            <div className="story-panel">
              <p className="eyebrow">The last great disaster</p>
              <h1>What became the deepest wound?</h1>
              <p className="story-copy">You lived through many failures. One of them changed the shape of every day afterward.</p>
              <div className="choice-grid">{prologue.calamityOptions.map((option) => <button key={option.id} type="button" className="choice-card" onClick={() => advancePrologue({ calamityId: option.id })}><strong>{option.name}</strong><span>{option.description}</span><small>Define the collapse</small></button>)}</div>
            </div>
          )}

          {prologue.step === 5 && (
            <div className="dialogue-page" style={{ backgroundImage: "url('/assets/city-rain.svg')" }}>
              <p className="speaker-name">{calamity?.name ?? 'THE CALAMITY'}</p>
              <div className="dialogue-box"><p>{calamity ? calamityNarratives[calamity.id] : 'The failure spread beyond every wall and border.'}</p><button type="button" onClick={(story) => { story.stopPropagation(); advancePrologue() }}>Continue</button></div>
            </div>
          )}

          {prologue.step === 6 && (
            <div className="story-panel">
              <p className="eyebrow">The moment it became real</p>
              <h1>Where were you when everything broke loose?</h1>
              <p className="story-copy">This place gave you the first danger, and the first chance to survive.</p>
              <div className="choice-grid">{prologue.locationOptions.map((option) => <button key={option.id} type="button" className="choice-card" onClick={() => advancePrologue({ locationId: option.id })}><strong>{option.name}</strong><span>{option.description}</span><small>Begin here</small></button>)}</div>
            </div>
          )}

          {prologue.step === 7 && (
            <div className="dialogue-page" style={{ backgroundImage: "url('/assets/shelter-fire.svg')" }}>
              <p className="speaker-name">{location?.name ?? 'THE RUINS'}</p>
              <div className="dialogue-box"><p>{location ? locationNarratives[location.id] : 'You stood in the ruins and listened to the last sounds of the old world.'}</p><button type="button" onClick={(story) => { story.stopPropagation(); advancePrologue() }}>Continue</button></div>
            </div>
          )}

          {prologue.step === 8 && (
            <div className="story-panel">
              <p className="eyebrow">One useful thing</p>
              <h1>What did you manage to keep with you?</h1>
              <p className="story-copy">When everything became uncertain, this was the object that made the next step possible.</p>
              <div className="choice-grid">{prologue.itemOptions.map((option) => <button key={option.id} type="button" className="choice-card" onClick={() => advancePrologue({ itemId: option.id })}><strong>{option.name}</strong><span>{option.description}</span><small>Carry this item</small></button>)}</div>
            </div>
          )}

          {prologue.step === 9 && (
            <div className="dialogue-page" style={{ backgroundImage: "url('/assets/ruins-dawn.svg')" }}>
              <p className="speaker-name">ONE OBJECT · ONE LIFE</p>
              <div className="dialogue-box"><p>{item ? itemNarratives[item.id] : 'You keep moving, carrying whatever remains.'}</p><button type="button" onClick={(story) => { story.stopPropagation(); advancePrologue() }}>Continue</button></div>
            </div>
          )}

          {prologue.step === 10 && (
            <div className="dialogue-page identity-dialogue" style={{ backgroundImage: "url('/assets/ruins-dawn.svg')" }}>
              <p className="speaker-name">A FAMILIAR VOICE</p>
              <div className="dialogue-box identity-box">
                <p>Someone is calling through the dust. Your coworker is trapped beneath debris. Before you approach, the voice asks for a name.</p>
                <label className="name-field"><span>Your name</span><input value={prologue.playerName} maxLength={24} placeholder="Enter a name" onChange={(story) => advancePrologue({ playerName: story.target.value }, prologue.step)} /></label>
                <div className="gender-grid"><button type="button" className={prologue.gender === 'male' ? 'selected' : ''} onClick={() => advancePrologue({ gender: 'male' }, prologue.step)}>Male</button><button type="button" className={prologue.gender === 'female' ? 'selected' : ''} onClick={() => advancePrologue({ gender: 'female' }, prologue.step)}>Female</button></div>
                <button type="button" disabled={!prologue.playerName.trim() || !prologue.gender} onClick={(story) => { story.stopPropagation(); completeIdentity() }}>Approach</button>
              </div>
            </div>
          )}

          {prologue.step === 11 && (
            <div className="dialogue-page" style={{ backgroundImage: "url('/assets/shelter-fire.svg')" }}>
              <p className="speaker-name">{prologue.coworkerName}</p>
              <div className="dialogue-box"><p>“{prologue.playerName}... is that you?” The words arrive weakly through the dust. {getRescueNarrative(prologue.locationId, prologue.calamityId, prologue.itemId, prologue.backgroundId)}</p><button type="button" onClick={(story) => { story.stopPropagation(); advancePrologue() }}>Lift the debris</button></div>
            </div>
          )}

          {prologue.step === 12 && (
            <div className="story-panel">
              <p className="eyebrow">Before nightfall</p>
              <h1>Neither of you can stay here.</h1>
              <p className="story-copy">Your coworker is free, but the place is no shelter. Choose where you will spend the first night.</p>
              <div className="choice-grid">
                <button type="button" className="choice-card" onClick={() => startGameplay('Reinforced Apartments')}><strong>Secure a nearby building</strong><span>Risk the stairs, but gain walls, a roof, and a defensible floor.</span><small>Start sheltered</small></button>
                <button type="button" className="choice-card" onClick={() => startGameplay('Roadside Camp')}><strong>Make camp by the road</strong><span>Build a small fire and stay ready to move at first light.</span><small>Start mobile</small></button>
                <button type="button" className="choice-card" onClick={() => startGameplay('River Settlement')}><strong>Follow the survivors to the river</strong><span>Seek numbers and trade, but enter a place with its own rules.</span><small>Start with company</small></button>
              </div>
            </div>
          )}
        </section>
      </main>
    )
  }

  return (
    <main className="menu-shell">
      <div className="menu-art" style={{ backgroundImage: "url('/assets/ruins-dawn.svg')" }} />
      <section className="menu-card" aria-label="Post Hostis main menu">
        <p className="eyebrow">A single-player survival chronicle</p>
        <h1>POST <span>HOSTIS</span></h1>
        <p className="subtitle">The modern world ended. Survival began.</p>
        <nav className="menu-actions">
          <button className="primary" type="button" onClick={createGame}>New Game</button>
          <button type="button" onClick={continueGame} disabled={saves.length === 0}>Continue</button>
          <button type="button" onClick={() => setPanel('load')} disabled={saves.length === 0}>Load Game</button>
          <button type="button" onClick={() => setPanel('settings')}>Settings</button>
          <button type="button" onClick={() => setPanel('attributions')}>Attributions</button>
        </nav>
      </section>
      {panel && <div className="overlay" onMouseDown={(item) => item.target === item.currentTarget && setPanel(null)}><section className="dialog" role="dialog" aria-modal="true"><button className="close-button" type="button" onClick={() => setPanel(null)}>×</button>{panel === 'settings' && <><p className="eyebrow">System</p><h2>Settings</h2><label className="setting-row"><span><strong>Fullscreen</strong><small>Use the entire display</small></span><input type="checkbox" checked={settings.fullscreen} onChange={(item) => setSettings({ ...settings, fullscreen: item.target.checked })}/></label><label className="setting-row"><span><strong>Sound</strong><small>Procedural ambient music</small></span><input type="checkbox" checked={settings.sound} onChange={(item) => setSettings({ ...settings, sound: item.target.checked })}/></label><fieldset className="filter-setting"><legend>Content filter</legend><label><input type="radio" name="filter" checked={settings.filterMode === 'pg'} onChange={() => setSettings({ ...settings, filterMode: 'pg' })}/> PG</label><label><input type="radio" name="filter" checked={settings.filterMode === 'immersive'} onChange={() => setSettings({ ...settings, filterMode: 'immersive' })}/> Immersive</label></fieldset></>}{panel === 'load' && <><p className="eyebrow">Session saves</p><h2>Load Game</h2><div className="save-list">{saves.map((save) => <article className="save-row" key={save.id}><button type="button" onClick={() => setActiveSave(ensurePrologue(save))}><strong>{save.name}</strong><small>{save.world.location}</small><small>{new Date(save.updatedAt).toLocaleString()}</small></button><button className="delete-button" type="button" onClick={() => { deleteSave(save.id); refreshSaves() }}>Delete</button></article>)}</div></>}{panel === 'attributions' && <><p className="eyebrow">Licenses & creators</p><h2>Attributions</h2><div className="attribution-list">{attributions.map((item) => <article key={item.title}><h3>{item.title}</h3><p>By {item.creator}</p><p><a href={item.source} target="_blank" rel="noreferrer">Source</a> · {item.license}</p><small>{item.modifications}</small></article>)}</div></>}</section></div>}
    </main>
  )
}

function findOption(pool: ChoiceOption[], id: string | null): ChoiceOption | undefined {
  return pool.find((option) => option.id === id)
}

const calamityNarratives: Record<string, string> = {
  'economic-collapse': 'First came the numbers: accounts emptied, shelves stayed bare, and a lifetime of work became worthless paper. Then the roads filled with frightened people demanding what remained.',
  'nuclear-fallout': 'Emergency alerts became silence. One night, distant light turned the horizon pale, and weeks later ash drifted from the north like a permanent winter.',
  'pestilence': 'It began in the fields, a dark sickness spreading through wheat and cattle. When the harvest failed, every crowded city began counting the days until hunger arrived.',
  'pandemic': 'The fever crossed borders in airplanes, buses, and family kitchens. Hospitals filled first, then governments fell quiet, and whole neighborhoods learned to fear the cough next door.',
  'solar-flare': 'The sun sent a storm through the wires. Grids failed, pumps stopped, and satellites burned into the sky while every old machine became a silent monument.',
  'ai-takeover': 'The networks stopped serving their makers. Vehicles locked, factories closed their gates, and a million unseen decisions began to reshape the world into something no one controlled.',
  'alien-invasion': 'Lights appeared above the world’s cities. No message was needed when the old military networks vanished and unfamiliar machines began searching the ruins.',
  'space-abandonment': 'Launch after launch carried away the wealthy and the indispensable. Then the last promise of rescue disappeared into a starless sky, leaving everyone below to inherit the emptiness.',
  'eugenic-disaster': 'A system meant to decide who deserved survival instead became the spark of a broader collapse. When medical trust and human law failed together, neighbors discovered how quickly order could become cruelty.',
}

const locationNarratives: Record<string, string> = {
  'grocery-store': 'You were among aisles of nearly worthless abundance when the lights failed. Now the automatic doors stand open, and every shelf has been touched by panic.',
  'on-the-road': 'You were trapped between towns when traffic died. The road became a graveyard of engines, suitcases, and half-finished journeys.',
  'home': 'You woke in familiar rooms with the windows shaking and emergency alarms shouting outside. The place that once meant safety became the last map you recognized.',
  'work': 'You were inside the building, surrounded by office noise and the routines of the old world. Then the exit signs flickered, and everyone began to imagine who would make it outside.',
  'friend-house': 'You had come for ordinary company and stayed for the evening. When the world broke, the friend’s house became a refuge—and then a place with its own fading memories.',
  'nightclub': 'Music was still playing when the first warnings arrived. The crowd scattered through neon darkness, leaving coats, phones, and bright fragments of a life that ended in the middle of a song.',
  'hotel': 'Far from home, you watched the town from a hotel window. The highways below emptied, then the surrounding buildings began to shed their owners.',
  'hiking': 'You had carried a pack into the hills to escape noise. From the trail, you watched smoke and fire spread across the valleys below.',
}

const itemNarratives: Record<string, string> = {
  laptop: 'Its battery is low and the network is gone, but it still holds maps, documents, and the last copies of a world that no longer answers.',
  'pocket-knife': 'Small enough to forget, it becomes one of the few dependable things left: steel, grip, and a future measured in small tasks.',
  'breakfast-bar': 'The wrapper is crumbling, but the promise of one meal gives the next hour shape.',
  'multi-tool': 'Every folded blade and screwdriver feels like an old profession packed into a palm-sized future.',
  'bottle-opener': 'A useless little piece of the past might still open a bottle—but first it must help you understand that survival is no longer ordinary.',
  pistol: 'The weight at your side is a comfort and a threat. It may stop danger quickly; it may also be heard for miles.',
  watch: 'It ticks with stubborn accuracy, measuring each hour even when the world has stopped keeping a schedule.',
  jacket: 'It is worn, cold, and still warm enough to protect you from the night as the ruins settle around you.',
  book: 'Its pages carry stories more durable than the system that once delivered them.',
  'heirloom-necklace': 'It has survived every move you have made. Now its value may be sentimental, practical, or enough to persuade someone to trade.',
}

function getRescueNarrative(locationId: string | null, calamityId: string | null, itemId: string | null, backgroundId: string | null): string {
  const locationText: Record<string, string> = {
    'grocery-store': 'The shelving has tilted toward the aisle, and one person is pinned beneath a fallen produce rack.',
    'on-the-road': 'A split support column has fallen across the wrecked road and trapped someone between two abandoned vehicles.',
    'home': 'A beam from the damaged house has collapsed across the entry, trapping someone in the dust and plaster.',
    'work': 'The office stairwell has given way, leaving your coworker beneath a broken partition and scattered debris.',
    'friend-house': 'The wall in the back room has caved inward, and a loose tangle of timber holds someone against the floor.',
    'nightclub': 'A collapsed stage frame has fallen into the dance floor, pinning someone beneath speakers and twisted metal.',
    'hotel': 'The corridor ceiling has buckled after the building shifted, and fallen panels cover one familiar voice.',
    'hiking': 'A landslide has driven stone and branches across the trail, trapping someone behind the broken slope.',
  }
  const calamityText: Record<string, string> = {
    'nuclear-fallout': 'The dust tastes metallic, and the glow in the distance makes every movement feel borrowed.',
    'pandemic': 'Coughing sounds dangerous here, so you check that person for signs of illness while moving the debris.',
    'economic-collapse': 'No emergency crews came when the warning sirens stopped. This rescue belongs to whoever remains.',
    'pestilence': 'The dead crops or livestock nearby are a reminder that disease and hunger may outlast the collapse.',
    'solar-flare': 'With power and communications dead, every call for help becomes a small, local world.',
    'ai-takeover': 'The building systems no longer respond. Doors remain locked, and the damaged shelter is entirely uncoordinated.',
    'alien-invasion': 'Something unfamiliar has passed overhead, but one human voice is close enough to understand.',
    'space-abandonment': 'The departure warnings still echo in old signage; the person trapped below is no longer part of a rescue plan.',
    'eugenic-disaster': 'Old medical prejudice has given way to a simple need: one person can help another survive.',
  }
  const itemText: Record<string, string> = {
    laptop: 'You use the laptop battery as a light to find a safe place to lift.',
    'pocket-knife': 'The pocket knife helps cut away a snare of fabric before the person can be pulled free.',
    'breakfast-bar': 'You offer the breakfast bar first, a small sign that rescue still has room for kindness.',
    'multi-tool': 'The multi-tool lets you brace, twist, and loosen the debris enough to shift it safely.',
    'bottle-opener': 'You find little practical use for the bottle opener, but your steady hands are enough.',
    pistol: 'The pistol stays holstered. You keep it quiet and use its presence only as a last warning.',
    watch: 'You mark the time and work slowly, knowing panic is no faster than careful rescue.',
    jacket: 'The jacket becomes a cushion for the person’s shoulders as the debris moves.',
    book: 'You use the book’s hard cover to shield their face from falling dust.',
    'heirloom-necklace': 'The necklace catches the light, reminding you that some things survive only because someone carries them.',
  }
  const backgroundText: Record<string, string> = {
    farmer: 'Your experience reading loads, soil, and unstable ground tells you where the next shift may occur.',
    programmer: 'You notice which parts of the collapse are still controlled by old systems—and which are simply falling.',
    handyman: 'You recognize weak joints and pressure points immediately, and know how to remove the debris safely.',
    politician: 'Your first instinct is to calm the person and make each instruction clear before they act.',
    teacher: 'You guide them through slow breaths and tell them exactly what to do when the weight lifts.',
    administrator: 'You clear a path, track the hazards, and try to turn panic into a workable sequence.',
    'police-officer': 'You assess exits and threats before committing to the rescue.',
    firefighter: 'The collapsed structure is familiar enough for your training to take over.',
    nurse: 'You check for open wounds, spinal danger, and signs of shock as the debris comes free.',
    doctor: 'You immediately prioritize airway, circulation, and the risk of hidden crush injury.',
    investor: 'You judge which tradeoff is cheapest: a little time, a little danger, or a lot of strength.',
    mechanic: 'You look for the one support holding the broken weight and work backward from it.',
    missionary: 'You speak gently, but firmly, giving the trapped person a reason to keep fighting fear.',
  }
  return `${locationText[locationId ?? ''] ?? 'A damaged structure has trapped someone beneath the wreckage.'} ${calamityText[calamityId ?? ''] ?? 'The world has gone quiet around the rescue.'} ${itemText[itemId ?? ''] ?? 'You use what remains in your hands.'} ${backgroundText[backgroundId ?? ''] ?? 'Experience and instinct guide the first difficult decision.'}`
}
