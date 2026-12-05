export const MAX_POINTS_PER_QUESTION = 8
export const MIN_QUESTIONS_PER_CATEGORY = 2
export const FULL_SCORE_KEYWORD_RATIO = 0.5 // 50% kata kunci cocok sudah mendapat poin maksimal

export const CATEGORIES = [
  {
    key: 'interpretasi',
    label: 'Interpretasi',
    hint: 'Memahami makna dan gagasan pokok teks dengan kata-kata sendiri.',
  },
  {
    key: 'analisis',
    label: 'Analisis',
    hint: 'Menguraikan bagian, hubungan, dan struktur argumen dalam teks.',
  },
  {
    key: 'inferensi',
    label: 'Inferensi',
    hint: 'Menarik simpulan dari informasi tersirat dalam teks.',
  },
  {
    key: 'evaluasi',
    label: 'Evaluasi',
    hint: 'Menilai kualitas, kredibilitas, dan ketepatan isi teks.',
  },
  {
    key: 'refleksi',
    label: 'Refleksi',
    hint: 'Mengaitkan isi teks dengan pengalaman dan pandangan pribadi.',
  },
] as const

export type CategoryKey = (typeof CATEGORIES)[number]['key']

export const CATEGORY_KEYS = CATEGORIES.map((c) => c.key) as CategoryKey[]

export function categoryLabel(key: string) {
  return CATEGORIES.find((c) => c.key === key)?.label ?? key
}

function normalize(text: string) {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
}

/**
 * Menghasilkan kandidat kata dasar Bahasa Indonesia (mengatasi awalan, akhiran,
 * konfiks, partikel, dan peluluhan k/t/s/p) agar pencocokan bekerja dua arah.
 */
function getWordVariants(word: string): Set<string> {
  const variants = new Set<string>([word])
  if (word.length < 4) return variants

  // 1. Lepas partikel (-lah, -kah, -tah, -pun) & kata ganti milik (-ku, -mu, -nya)
  const step1 = new Set<string>([word])
  const afterParticle = word.replace(/(lah|kah|tah|pun)$/, '')
  if (afterParticle.length >= 4) step1.add(afterParticle)

  for (const w of Array.from(step1)) {
    const afterPossessive = w.replace(/(ku|mu|nya)$/, '')
    if (afterPossessive.length >= 3) step1.add(afterPossessive)
  }

  // 2. Lepas akhiran derivasional (-kan, -an, -i)
  const step2 = new Set<string>(step1)
  for (const w of step1) {
    variants.add(w)
    if (w.endsWith('kan') && w.length - 3 >= 3) step2.add(w.slice(0, -3))
    else if (w.endsWith('an') && w.length - 2 >= 3) step2.add(w.slice(0, -2))
    else if (w.endsWith('i') && w.length - 1 >= 4) step2.add(w.slice(0, -1))
  }

  // 3. Lepas awalan & pulihkan huruf luluh (meng->k, meny->s, men->t, mem->p)
  const addCandidate = (cand: string) => {
    if (cand.length >= 3) variants.add(cand)
  }

  for (const w of step2) {
    variants.add(w)

    if (w.startsWith('meny')) {
      addCandidate('s' + w.slice(4))
      addCandidate(w.slice(4))
    } else if (w.startsWith('meng')) {
      addCandidate(w.slice(4))
      addCandidate('k' + w.slice(4))
    } else if (w.startsWith('men')) {
      addCandidate(w.slice(3))
      addCandidate('t' + w.slice(3))
    } else if (w.startsWith('mem')) {
      addCandidate(w.slice(3))
      addCandidate('p' + w.slice(3))
    } else if (w.startsWith('me')) {
      addCandidate(w.slice(2))
    }

    if (w.startsWith('peny')) {
      addCandidate('s' + w.slice(4))
      addCandidate(w.slice(4))
    } else if (w.startsWith('peng')) {
      addCandidate(w.slice(4))
      addCandidate('k' + w.slice(4))
    } else if (w.startsWith('pen')) {
      addCandidate(w.slice(3))
      addCandidate('t' + w.slice(3))
    } else if (w.startsWith('pem')) {
      addCandidate(w.slice(3))
      addCandidate('p' + w.slice(3))
    } else if (w.startsWith('per')) {
      addCandidate(w.slice(3))
    } else if (w.startsWith('pe')) {
      addCandidate(w.slice(2))
    }

    if (w.startsWith('ber') || w.startsWith('ter')) {
      addCandidate(w.slice(3))
    } else if (w.startsWith('be') || w.startsWith('te')) {
      addCandidate(w.slice(2))
    }

    if (w.startsWith('di') || w.startsWith('ke') || w.startsWith('se')) {
      addCandidate(w.slice(2))
    }
  }

  return variants
}

function isWithinEditDistanceOne(a: string, b: string): boolean {
  if (a === b) return true
  if (Math.abs(a.length - b.length) > 1) return false

  let i = 0
  let j = 0
  let edits = 0

  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) {
      i++
      j++
    } else {
      edits++
      if (edits > 1) return false
      if (a.length > b.length) i++
      else if (b.length > a.length) j++
      else {
        i++
        j++
      }
    }
  }

  if (i < a.length || j < b.length) edits++
  return edits <= 1
}

function singleWordMatches(answerVariants: Set<string>, keywordWord: string): boolean {
  const kwVariants = getWordVariants(keywordWord)

  for (const kv of kwVariants) {
    if (answerVariants.has(kv)) return true
    if (kv.length >= 6) {
      for (const av of answerVariants) {
        if (av.length >= 6 && isWithinEditDistanceOne(av, kv)) return true
      }
    }
  }

  return false
}

function singlePhraseMatches(
  normalizedAnswer: string,
  tokenVariants: Set<string>[],
  phrase: string,
): boolean {
  const np = normalize(phrase)
  if (!np) return false

  const kwWords = np.split(' ')

  if (kwWords.length === 1) {
    return tokenVariants.some((av) => singleWordMatches(av, kwWords[0]))
  }

  if (` ${normalizedAnswer} `.includes(` ${np} `)) return true

  if (tokenVariants.length < kwWords.length) return false

  for (let start = 0; start <= tokenVariants.length - kwWords.length; start++) {
    if (!singleWordMatches(tokenVariants[start], kwWords[0])) continue

    let ansIdx = start + 1
    let kwIdx = 1
    let skipped = 0

    while (kwIdx < kwWords.length && ansIdx < tokenVariants.length) {
      if (singleWordMatches(tokenVariants[ansIdx], kwWords[kwIdx])) {
        kwIdx++
        ansIdx++
        skipped = 0
      } else if (skipped < 1) {
        skipped++
        ansIdx++
      } else {
        break
      }
    }

    if (kwIdx === kwWords.length) return true
  }

  return false
}

function keywordMatches(
  normalizedAnswer: string,
  tokenVariants: Set<string>[],
  keyword: string,
): boolean {
  const alternatives = keyword
    .split(/[|/]/)
    .map((alt) => alt.trim())
    .filter(Boolean)

  return alternatives.some((alt) =>
    singlePhraseMatches(normalizedAnswer, tokenVariants, alt),
  )
}

export function scoreAnswer(answerText: string, keywords: string[]) {
  const normalizedAnswer = normalize(answerText)
  const tokens = normalizedAnswer ? normalizedAnswer.split(' ') : []
  const tokenVariants = tokens.map((t) => getWordVariants(t))
  const unique = Array.from(new Set(keywords.map((k) => k.trim()).filter(Boolean)))
  const matched = unique.filter((k) =>
    keywordMatches(normalizedAnswer, tokenVariants, k),
  )

  const targetCount = unique.length * FULL_SCORE_KEYWORD_RATIO
  const rawPoints =
    targetCount > 0 ? (MAX_POINTS_PER_QUESTION * matched.length) / targetCount : 0
  const points = Math.min(MAX_POINTS_PER_QUESTION, Math.round(rawPoints * 100) / 100)

  return { matched, points }
}

export function toScore(totalPoints: number, maxPoints: number) {
  if (!maxPoints) return 0
  return Math.round((totalPoints / maxPoints) * 1000) / 10
}

export function parseKeywords(raw: string) {
  return Array.from(
    new Set(
      raw
        .split(/[,\n;]/)
        .map((k) => k.trim())
        .filter(Boolean),
    ),
  )
}