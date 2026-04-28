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

export default function App() {
  const [entries, setEntries] = useState<CryptoEntry[]>(loadEntries)
  const [showModal, setShowModal] = useState(false)
  const [editEntry, setEditEntry] = useState<CryptoEntry | null>(null)

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(entries))
  }, [entries])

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
    <div className="min-h-screen bg-[#0f1117] text-slate-200">
      <div className="max-w-6xl mx-auto px-4 py-8">
        <header className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-white tracking-tight">
                CryptoCount
              </h1>
              <p className="text-slate-400 mt-1 text-sm">
                Simulez vos gains et pertes sur vos investissements crypto
              </p>
            </div>
            <button
              onClick={() => { setEditEntry(null); setShowModal(true) }}
              className="flex items-center gap-2 bg-violet-600 hover:bg-violet-500 text-white px-4 py-2 rounded-lg font-medium text-sm transition-colors cursor-pointer"
            >
              <span className="text-lg leading-none">+</span>
              Ajouter une crypto
            </button>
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
          <div className="text-center py-20 text-slate-500">
            <div className="text-5xl mb-4">₿</div>
            <p className="text-lg font-medium text-slate-400">Aucune crypto ajoutée</p>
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
