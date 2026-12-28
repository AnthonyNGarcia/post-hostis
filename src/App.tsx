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
              <p className="eyebrow">Before the world ended</p>
              <h1>Who were you?</h1>
              <p className="story-copy">
                The world once knew you by your work. Before the roads failed and the towers went dark,
                you made a life in the old civilization. Choose the skill that shaped you.
              </p>
              <div className="choice-grid">
                {prologue.backgroundOptions.map((option) => (
                  <button key={option.id} type="button" className="choice-card" onClick={() => chooseOption('backgroundId', option)}>
                    <strong>{option.name}</strong>
                    <span>{option.description}</span>
                    <small>Choose trait</small>
                  </button>
                ))}
              </div>
            </div>
          )}

          {prologue.step === 1 && (
            <div className="story-panel">
              <p className="eyebrow">The break</p>
              <h1>What broke civilization?</h1>
              <p className="story-copy">Many failures arrived together. One disaster became the greatest wound.</p>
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
              <p className="eyebrow">When the sirens came</p>
              <h1>Where were you?</h1>
              <p className="story-copy">Your starting place will shape the supplies, threats, and people around you.</p>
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
              <p className="eyebrow">One useful thing</p>
              <h1>What was already in your hands?</h1>
              <p className="story-copy">In all the confusion, you somehow kept hold of one item.</p>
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
              <h1>Someone is calling for help.</h1>
              <p className="story-copy">
                Their voice is familiar. A coworker, trapped beneath fallen debris. Before you help,
                they whisper that they cannot remember your name.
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
              <p className="identity-question">What name or pronouns should they call you?</p>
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
                “{prologue.playerName}... is that you?” The words arrive weakly through the dust.
                The debris shifts above them, but the rocks pinning their legs are easy to move.
              </p>
              <p className="story-copy">
                They try to stand, confused and unsteady. You remember only passing conversations,
                an old desk nearby, and the fact that you once worked in the same place.
              </p>
              <button type="button" className="primary-continue" onClick={() => updatePrologue({ complete: true })}>Remove the debris</button>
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

export default App
