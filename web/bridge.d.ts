declare module 'refund-engine' {
  type Case = import('./model').Snapshot
  const api: {
    reviewCase(data: Case): import('./model').Review
    linkCredits(data: Case, keep: string, other: string): Case
    correctEvent(data: Case, id: string, patch: { paise: number }): Case
    removeSource(data: Case, id: string): Case
  }
  export default api
}

declare module 'buyer-cases' {
  const cases: Record<'A' | 'B' | 'C', import('./model').Snapshot>
  export default cases
}
