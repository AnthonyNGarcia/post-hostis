import { useEffect, useState } from 'react'
import './App.css'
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
import type { ChoiceOption, GameSave, GameSettings, Gender, PrologueState } from './game/types'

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
    complete: false,
  }
}

function App() {
  const [settings, setSettings] = useState<GameSettings>(loadSettings)
  const [panel, setPanel] = useState<Panel>(null)
  const [saves, setSaves] = useState<GameSave[]>(loadSaves)
  const [activeSave, setActiveSave] = useState<GameSave | null>(null)

  useEffect(() => {
    saveSettings(settings)
    document.body.classList.toggle('pg-filter', settings.filterMode === 'pg')
  }, [settings])

  useEffect(() => {
    if (settings.fullscreen && !document.fullscreenElement) {
      void document.documentElement.requestFullscreen?.().catch(() => undefined)
    } else if (!document.fullscreenElement && !settings.fullscreen) {
      return
    } else if (!settings.fullscreen && document.fullscreenElement) {
      void document.exitFullscreen?.().catch(() => undefined)
    }
  }, [settings.fullscreen])

  const refreshSaves = () => setSaves(loadSaves())

  const ensurePrologue = (save: GameSave) => {
    if (save.prologue) return save
    return { ...save, prologue: createPrologue() }
  }

  const createGame = () => {
    const now = new Date()
    const save: GameSave = {
      id: crypto.randomUUID(),
      name: 'Unnamed Survivor',
      updatedAt: now.toISOString(),
      world: { turn: 1, location: 'The Outskirts' },
      prologue: createPrologue(),
    }
    saveGame(save)
    refreshSaves()
    setActiveSave(save)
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

  const removeSave = (id: string) => {
    deleteSave(id)
    refreshSaves()
  }

  const updatePrologue = (changes: Partial<PrologueState>, advance = false) => {
    if (!activeSave) return
    const next = {
      ...activeSave,
      updatedAt: new Date().toISOString(),
      prologue: {
        ...activeSave.prologue,
        ...changes,
        step: advance ? activeSave.prologue.step + 1 : activeSave.prologue.step,
      },
    }
    updateSave(next)
  }

  if (activeSave) {
    const prologue = activeSave.prologue
    const background = findOption(backgrounds, prologue.backgroundId)
    const calamity = findOption(calamities, prologue.calamityId)
    const location = findOption(startingLocations, prologue.locationId)
    const item = findOption(carriedItems, prologue.itemId)

    const chooseOption = (
      field: 'backgroundId' | 'calamityId' | 'locationId' | 'itemId',
      option: ChoiceOption,
    ) => updatePrologue({ [field]: option.id }, true)

    const goBack = () => {
      if (prologue.step > 0) updatePrologue({ step: prologue.step - 1 })
      else setActiveSave(null)
    }

    const completeIdentity = (gender: Gender) => {
      const name = prologue.playerName.trim()
      if (!name) return
      const coworkerName = prologue.coworkerName || randomCoworkerName(gender)
      updateSave({
        ...activeSave,
        name,
        updatedAt: new Date().toISOString(),
        prologue: { ...prologue, gender, coworkerName, step: 5 },
      })
    }

    return (
      <main className="novel-shell">
        <header className="novel-header">
          <button className="text-button" type="button" onClick={goBack}>← {prologue.step === 0 ? 'Main menu' : 'Back'}</button>
          <span>POST HOSTIS</span>
          <button className="text-button" type="button" onClick={() => {
            updateSave({ ...activeSave, updatedAt: new Date().toISOString() })
          }}>Save</button>
        </header>

        <section className="novel-stage">
          {prologue.step === 0 && (
            <div className="story-panel">
              <p className="eyebrow">Four years ago</p>
              <h1>Before the world ended</h1>
              <p className="story-copy">
                There was a morning when you left home believing the future was arranged in advance:
                alarms, shifts, wages, and a place in the machinery of ordinary life. Even in your worst
                moments, civilization remained so large that it felt permanent.
              </p>
              <p className="story-copy">
                Remember what you did in that old world. The skill you chose will remain in your hands
                now, when every familiar certainty has begun to rust.
              </p>
              <div className="choice-grid">
                {prologue.backgroundOptions.map((option) => (
                  <button key={option.id} type="button" className="choice-card" onClick={() => chooseOption('backgroundId', option)}>
                    <strong>{option.name}</strong>
                    <span>{option.description}</span>
                    <small>Carry this past</small>
                  </button>
                ))}
              </div>
            </div>
          )}

          {prologue.step === 1 && (
            <div className="story-panel">
              <p className="eyebrow">The break</p>
              <h1>The old world did not fall at once.</h1>
              <p className="story-copy">
                As a {background?.name.toLowerCase() ?? 'survivor'}, you saw the first signs in ways others missed.
                Then every warning became a headline, every headline became a rumor, and every rumor became survival.
              </p>
              <p className="story-copy">
                In the end, one wound tore deepest. Choose the catastrophe that defined the pace of everything afterward.
              </p>
              <div className="choice-grid">
                {prologue.calamityOptions.map((option) => (
                  <button key={option.id} type="button" className="choice-card" onClick={() => chooseOption('calamityId', option)}>
                    <strong>{option.name}</strong>
                    <span>{option.description}</span>
                    <small>Define the downfall</small>
                  </button>
                ))}
              </div>
            </div>
          )}

          {prologue.step === 2 && (
            <div className="story-panel">
              <p className="eyebrow">The day everything changed</p>
              <h1>When it came, where were you?</h1>
              <p className="story-copy">
                {calamity ? calamityNarratives[calamity.id] : 'The disaster spread beyond every wall and border.'}
              </p>
              <p className="story-copy">
                The question is not only where you survived. It is what you could see, reach, and carry
                when the modern world stopped answering.
              </p>
              <div className="choice-grid">
                {prologue.locationOptions.map((option) => (
                  <button key={option.id} type="button" className="choice-card" onClick={() => chooseOption('locationId', option)}>
                    <strong>{option.name}</strong>
                    <span>{option.description}</span>
                    <small>Begin here</small>
                  </button>
                ))}
              </div>
            </div>
          )}

          {prologue.step === 3 && (
            <div className="story-panel">
              <p className="eyebrow">The beginning of survival</p>
              <h1>One thing came with you.</h1>
              <p className="story-copy">
                {location ? locationNarratives[location.id] : 'You stood in the ruins and listened to the last sounds of the old world.'}
              </p>
              <p className="story-copy">
                In the chaos, you could carry only what you could keep hold of. Choose the object
                that remained between you and the uncertain road ahead.
              </p>
              <div className="choice-grid">
                {prologue.itemOptions.map((option) => (
                  <button key={option.id} type="button" className="choice-card" onClick={() => chooseOption('itemId', option)}>
                    <strong>{option.name}</strong>
                    <span>{option.description}</span>
                    <small>Carry this item</small>
                  </button>
                ))}
              </div>
            </div>
          )}

          {prologue.step === 4 && (
            <div className="identity-panel">
              <p className="eyebrow">A voice in the ruins</p>
              <h1>Someone still knows your name.</h1>
              <p className="story-copy">
                After the {calamity?.name.toLowerCase() ?? 'collapse'}, you kept moving from
                {location ? ` ${location.name.toLowerCase()}` : ' place to place'} with
                {item ? ` the ${item.name.toLowerCase()}` : ' only what you could carry'}.
                {item ? ` ${itemNarratives[item.id] ?? ''}` : ''}
              </p>
              <p className="story-copy">
                Then a voice calls through the dust. It belongs to a coworker you knew imperfectly,
                but the familiarity is enough to stop you. The voice is too weak to climb, and you
                understand that the person trapped below needs your help immediately.
              </p>
              <label className="name-field">
                <span>What is your name?</span>
                <input
                  value={prologue.playerName}
                  maxLength={24}
                  placeholder="Enter a name"
                  onChange={(event) => updatePrologue({ playerName: event.target.value })}
                />
              </label>
              <div className="gender-grid">
                <button type="button" className={prologue.gender === 'male' ? 'selected' : ''} onClick={() => updateSave({ ...activeSave, prologue: { ...prologue, gender: 'male' } })}>Male</button>
                <button type="button" className={prologue.gender === 'female' ? 'selected' : ''} onClick={() => updateSave({ ...activeSave, prologue: { ...prologue, gender: 'female' } })}>Female</button>
              </div>
              <button
                type="button"
                className="primary-continue"
                disabled={!prologue.playerName.trim() || !prologue.gender}
                onClick={() => completeIdentity(prologue.gender as Gender)}
              >Continue</button>
            </div>
          )}

          {prologue.step === 5 && !prologue.complete && (
            <div className="identity-panel rescue-panel">
              <p className="eyebrow">The first stranger is not a stranger</p>
              <h1>{prologue.coworkerName}</h1>
              <p className="speaker">{prologue.coworkerName}</p>
              <p className="story-copy">
                “{prologue.playerName}... is that you?” The voice reaches you from beneath the wreckage,
                thin but unmistakably your coworker’s. You remember their desk, a few unfinished conversations,
                and the face you could never place during meetings.
              </p>
              <p className="story-copy">
                {getRescueNarrative(prologue.locationId, prologue.calamityId, prologue.itemId, prologue.backgroundId)}
              </p>
              <button type="button" className="primary-continue" onClick={() => updatePrologue({ complete: true })}>Lift the debris</button>
            </div>
          )}

          {prologue.complete && (
            <div className="prologue-complete">
              <p className="eyebrow">Prologue complete</p>
              <h1>The game begins</h1>
              <p>{prologue.playerName} and {prologue.coworkerName} begin the next chapter together.</p>
              <button type="button" onClick={() => setActiveSave(null)}>Return to menu</button>
            </div>
          )}
        </section>
      </main>
    )
  }

  return (
    <main className="menu-shell">
      <div className="ruin-silhouette" aria-hidden="true" />
      <section className="menu-card" aria-label="Post Hostis main menu">
        <p className="eyebrow">A single-player survival chronicle</p>
        <h1>POST <span>HOSTIS</span></h1>
        <p className="subtitle">The modern world ended. Survival began.</p>

        <nav className="menu-actions" aria-label="Game actions">
          <button className="primary" type="button" onClick={createGame}>New Game</button>
          <button type="button" onClick={continueGame} disabled={saves.length === 0}>Continue</button>
          <button type="button" onClick={() => setPanel('load')} disabled={saves.length === 0}>Load Game</button>
          <button type="button" onClick={() => setPanel('settings')}>Settings</button>
          <button type="button" onClick={() => setPanel('attributions')}>Attributions</button>
        </nav>
      </section>

      {panel && (
        <div className="overlay" role="presentation" onMouseDown={(event) => {
          if (event.target === event.currentTarget) setPanel(null)
        }}>
          <section className="dialog" role="dialog" aria-modal="true">
            <button className="close-button" type="button" aria-label="Close" onClick={() => setPanel(null)}>×</button>

            {panel === 'settings' && (
              <>
                <p className="eyebrow">System</p>
                <h2>Settings</h2>
                <label className="setting-row">
                  <span><strong>Fullscreen</strong><small>Use the entire display</small></span>
                  <input type="checkbox" checked={settings.fullscreen} onChange={(event) => setSettings({ ...settings, fullscreen: event.target.checked })} />
                </label>
                <label className="setting-row">
                  <span><strong>Sound</strong><small>Music and effects</small></span>
                  <input type="checkbox" checked={settings.sound} onChange={(event) => setSettings({ ...settings, sound: event.target.checked })} />
                </label>
                <fieldset className="filter-setting">
                  <legend>Content filter</legend>
                  <label><input type="radio" name="filter" checked={settings.filterMode === 'pg'} onChange={() => setSettings({ ...settings, filterMode: 'pg' })} /> PG</label>
                  <label><input type="radio" name="filter" checked={settings.filterMode === 'immersive'} onChange={() => setSettings({ ...settings, filterMode: 'immersive' })} /> Immersive</label>
                </fieldset>
              </>
            )}

            {panel === 'load' && (
              <>
                <p className="eyebrow">Session saves</p>
                <h2>Load Game</h2>
                <div className="save-list">
                  {saves.map((save) => (
                    <article className="save-row" key={save.id}>
                      <button type="button" onClick={() => setActiveSave(ensurePrologue(save))}>
                        <strong>{save.name}</strong>
                        <small>{save.world.location} · Turn {save.world.turn}</small>
                        <small>{new Date(save.updatedAt).toLocaleString()}</small>
                      </button>
                      <button className="delete-button" type="button" aria-label={`Delete ${save.name}`} onClick={() => removeSave(save.id)}>Delete</button>
                    </article>
                  ))}
                </div>
              </>
            )}

            {panel === 'attributions' && (
              <>
                <p className="eyebrow">Licenses & creators</p>
                <h2>Attributions</h2>
                {attributions.length === 0 ? (
                  <p className="empty-state">No third-party assets are bundled yet. Add licensed assets to the registry before release.</p>
                ) : (
                  <div className="attribution-list">
                    {attributions.map((item) => (
                      <article key={`${item.title}-${item.creator}`}>
                        <h3>{item.title}</h3>
                        <p>By {item.creator}</p>
                        <p><a href={item.source} target="_blank" rel="noreferrer">Source</a> · {item.license}</p>
                        <small>{item.modifications}</small>
                      </article>
                    ))}
                  </div>
                )}
              </>
            )}
          </section>
        </div>
      )}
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

export default App
