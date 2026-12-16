// Scores in the ledger, detail and pump strips: three decimals, as the contract rounds them.
export const score3 = (x: number) => x.toFixed(3)

// Devanagari text gets lang="hi" so it picks up the Devanagari face.
export const langOf = (s: string) => (/[ऀ-ॿ]/.test(s) ? 'hi' : 'en')
