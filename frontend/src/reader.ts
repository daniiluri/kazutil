export const SAMPLE = 'Мен мектептен үйге келдім.'
export const DEMO_WORDS = ['мектептен', 'үйге', 'келдім']
export type Language = 'en' | 'ru'
export type Pick = { start: number; end: number; selection: string; context: string }
export type Explanation = {
  source: 'demo' | 'ai'; translation: string; grammar: string;
  morphology: {part: string; meaning: string}[];
  vocabulary: {word: string; meaning: string}[];
  examples: {kazakh: string; translation: string}[]
}
export function pickText(text: string, start: number, end: number): Pick | null {
  if (start < 0 || end > text.length || start >= end) return null
  const raw = text.slice(start,end), selection = raw.trim()
  if (!selection) return null
  start += raw.indexOf(selection)
  end = start + selection.length
  const boundary = /[.!?…\n]/
  let left = start, right = end
  while (left > 0 && !boundary.test(text[left-1])) left--
  if (!boundary.test(text[right-1])) {
    while (right < text.length && !boundary.test(text[right])) right++
    if (right < text.length && text[right] !== '\n') right++
  }
  return {start,end,selection,context:text.slice(left,right).trim()}
}
function isRecord(value: unknown): value is Record<string,unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}
function pairs(value: unknown, first: string, second: string): boolean {
  return Array.isArray(value) && value.every(x => isRecord(x) && typeof x[first] === 'string' && typeof x[second] === 'string')
}
export function isExplanation(value: unknown): value is Explanation {
  return isRecord(value) && (value.source === 'demo' || value.source === 'ai') &&
    typeof value.translation === 'string' && typeof value.grammar === 'string' &&
    pairs(value.morphology, 'part','meaning') && pairs(value.vocabulary,'word','meaning') &&
    pairs(value.examples,'kazakh','translation')
}
