import { useState, useEffect } from 'react'
import { type CryptoEntry, calcStats } from './types'
import { CryptoTable } from './components/CryptoTable'
import { SummaryCards } from './components/SummaryCards'
import { AddCryptoModal } from './components/AddCryptoModal'
import './index.css'

const STORAGE_KEY = 'cryptocount_entries'

function loadEntries(): CryptoEntry[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

function loadTheme(): 'dark' | 'light' {
  return (localStorage.getItem('theme') as 'dark' | 'light') ?? 'dark'
}

export default function App() {
  const [entries, setEntries] = useState<CryptoEntry[]>(loadEntries)
  const [showModal, setShowModal] = useState(false)
  const [editEntry, setEditEntry] = useState<CryptoEntry | null>(null)
  const [theme, setTheme] = useState<'dark' | 'light'>(loadTheme)

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(entries))
  }, [entries])

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
    localStorage.setItem('theme', theme)
  }, [theme])

  const totalInvested = entries.reduce((sum, e) => sum + calcStats(e).invested, 0)
  const totalFuture = entries.reduce((sum, e) => sum + calcStats(e).futureValue, 0)
  const totalGainLoss = totalFuture - totalInvested
  const totalGainLossPercent = totalInvested > 0 ? (totalGainLoss / totalInvested) * 100 : 0

  function handleAdd(entry: CryptoEntry) {
    setEntries(prev => [...prev, entry])
    setShowModal(false)
  }

  function handleEdit(entry: CryptoEntry) {
    setEditEntry(entry)
    setShowModal(true)
  }

  function handleSaveEdit(updated: CryptoEntry) {
    setEntries(prev => prev.map(e => (e.id === updated.id ? updated : e)))
    setShowModal(false)
    setEditEntry(null)
  }

  function handleDelete(id: string) {
    setEntries(prev => prev.filter(e => e.id !== id))
  }

  function handleUpdate(updated: CryptoEntry) {
    setEntries(prev => prev.map(e => (e.id === updated.id ? updated : e)))
  }

  function handleCloseModal() {
    setShowModal(false)
    setEditEntry(null)
  }

  return (
    <div className="min-h-screen bg-[var(--bg-base)] text-[var(--text-primary)]">
      <div className="max-w-6xl mx-auto px-4 py-8">
        <header className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold tracking-tight text-[var(--text-primary)]">
                CryptoCount
              </h1>
              <p className="text-[var(--text-muted)] mt-1 text-sm">
                Simulez vos gains et pertes sur vos investissements crypto
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setTheme(t => t === 'dark' ? 'light' : 'dark')}
                className="p-2 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-overlay)] transition-colors cursor-pointer"
                title={theme === 'dark' ? 'Mode clair' : 'Mode sombre'}
              >
                {theme === 'dark' ? (
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="12" cy="12" r="5"/>
                    <line x1="12" y1="1" x2="12" y2="3"/>
                    <line x1="12" y1="21" x2="12" y2="23"/>
                    <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/>
                    <line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/>
                    <line x1="1" y1="12" x2="3" y2="12"/>
                    <line x1="21" y1="12" x2="23" y2="12"/>
                    <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/>
                    <line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/>
                  </svg>
                ) : (
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>
                  </svg>
                )}
              </button>
              <button
                onClick={() => { setEditEntry(null); setShowModal(true) }}
                className="flex items-center gap-2 bg-violet-600 hover:bg-violet-500 text-white px-4 py-2 rounded-lg font-medium text-sm transition-colors cursor-pointer"
              >
                <span className="text-lg leading-none">+</span>
                Ajouter une crypto
              </button>
            </div>
          </div>
        </header>

        {entries.length > 0 && (
          <SummaryCards
            totalInvested={totalInvested}
            totalFuture={totalFuture}
            totalGainLoss={totalGainLoss}
            totalGainLossPercent={totalGainLossPercent}
          />
        )}

        <CryptoTable
          entries={entries}
          onEdit={handleEdit}
          onDelete={handleDelete}
          onUpdate={handleUpdate}
        />

        {entries.length === 0 && (
          <div className="text-center py-20 text-[var(--text-subtle)]">
            <div className="text-5xl mb-4">₿</div>
            <p className="text-lg font-medium text-[var(--text-muted)]">Aucune crypto ajoutée</p>
            <p className="text-sm mt-1">Cliquez sur "Ajouter une crypto" pour commencer</p>
          </div>
        )}
      </div>

      {showModal && (
        <AddCryptoModal
          entry={editEntry}
          onSubmit={editEntry ? handleSaveEdit : handleAdd}
          onClose={handleCloseModal}
        />
      )}
    </div>
  )
}
