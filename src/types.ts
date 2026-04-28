export interface CryptoEntry {
  id: string
  name: string
  symbol: string
  tokens: number
  avgBuyPrice: number
  futurePrice: number
}

export interface CryptoStats {
  invested: number
  futureValue: number
  gainLoss: number
  gainLossPercent: number
}

export function calcStats(entry: CryptoEntry): CryptoStats {
  const invested = entry.tokens * entry.avgBuyPrice
  const futureValue = entry.tokens * entry.futurePrice
  const gainLoss = futureValue - invested
  const gainLossPercent = invested > 0 ? (gainLoss / invested) * 100 : 0
  return { invested, futureValue, gainLoss, gainLossPercent }
}
