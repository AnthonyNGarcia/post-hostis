import { useEffect, useState } from 'react'
import './App.css'
import { attributions } from './game/attributions'
import {
  deleteSave,
  loadLatestSaveId,
  loadSaves,
  loadSettings,
  saveGame,
  saveSettings,
} from './game/storage'
import type { GameSave, GameSettings } from './game/types'

type Panel = 'settings' | 'load' | 'attributions' | null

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
    } else if (!settings.fullscreen && document.fullscreenElement) {
      void document.exitFullscreen?.().catch(() => undefined)
    }
  }, [settings.fullscreen])

  const refreshSaves = () => setSaves(loadSaves())

  const createGame = () => {
    const now = new Date()
    const save: GameSave = {
      id: crypto.randomUUID(),
      name: `Expedition ${now.toLocaleTimeString()}`,
      updatedAt: now.toISOString(),
      world: { turn: 1, location: 'The Outskirts' },
    }
    saveGame(save)
    refreshSaves()
    setActiveSave(save)
  }

  const continueGame = () => {
    const latestId = loadLatestSaveId()
    const latest = saves.find((save) => save.id === latestId) ?? saves[0]
    if (latest) setActiveSave(latest)
  }

  const removeSave = (id: string) => {
    deleteSave(id)
    refreshSaves()
  }

  if (activeSave) {
    return (
      <main className="game-shell">
        <header className="game-header">
          <button className="text-button" type="button" onClick={() => setActiveSave(null)}>Main menu</button>
          <span>Turn {activeSave.world.turn}</span>
        </header>
        <section className="game-placeholder">
          <p className="eyebrow">Active save</p>
          <h1>{activeSave.world.location}</h1>
          <p>{activeSave.name}</p>
          <button type="button" onClick={() => saveGame({ ...activeSave, updatedAt: new Date().toISOString() })}>
            Save to session
          </button>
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
                      <button type="button" onClick={() => setActiveSave(save)}>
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
