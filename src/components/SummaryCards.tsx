interface Props {
  totalInvested: number
  totalFuture: number
  totalGainLoss: number
  totalGainLossPercent: number
}

function fmt(value: number, currency = true): string {
  const abs = Math.abs(value)
  const prefix = currency ? (value < 0 ? '-$' : '$') : ''
  if (abs >= 1_000_000) return `${prefix}${(abs / 1_000_000).toFixed(2)}M`
  if (abs >= 1_000) return `${prefix}${(abs / 1_000).toFixed(2)}k`
  return `${prefix}${abs.toFixed(2)}`
}

export function SummaryCards({ totalInvested, totalFuture, totalGainLoss, totalGainLossPercent }: Props) {
  const isPositive = totalGainLoss >= 0

  return (
    <div className="grid grid-cols-2 gap-3 mb-6 sm:grid-cols-4">
      <Card
        label="Investi total"
        value={fmt(totalInvested)}
        sub="Capital de départ"
        color="text-slate-200"
        bg="bg-[#1a1d27]"
      />
      <Card
        label="Valeur future"
        value={fmt(totalFuture)}
        sub="Si objectif atteint"
        color="text-blue-300"
        bg="bg-[#1a1d27]"
      />
      <Card
        label={isPositive ? 'Gain potentiel' : 'Perte potentielle'}
        value={fmt(totalGainLoss)}
        sub={`${totalGainLoss >= 0 ? '+' : ''}${totalGainLossPercent.toFixed(1)}%`}
        color={isPositive ? 'text-emerald-400' : 'text-red-400'}
        bg="bg-[#1a1d27]"
      />
      <Card
        label="Multiplicateur"
        value={totalInvested > 0 ? `×${(totalFuture / totalInvested).toFixed(2)}` : '×—'}
        sub="Objectif / Investi"
        color={isPositive ? 'text-violet-300' : 'text-orange-300'}
        bg="bg-[#1a1d27]"
      />
    </div>
  )
}

function Card({ label, value, sub, color, bg }: {
  label: string
  value: string
  sub: string
  color: string
  bg: string
}) {
  return (
    <div className={`${bg} rounded-xl p-4 border border-white/5`}>
      <p className="text-xs text-slate-500 uppercase tracking-wider mb-1">{label}</p>
      <p className={`text-xl font-semibold ${color}`}>{value}</p>
      <p className="text-xs text-slate-500 mt-1">{sub}</p>
    </div>
  )
}
