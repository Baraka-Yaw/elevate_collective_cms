import { plainText, type LexicalDocument } from './rich-text'

const WORDS_PER_MINUTE = 200

/** Minutes to read a Lexical rich-text body, at least 1. */
export function readingTime(body: LexicalDocument): number {
  const words = plainText(body).split(/\s+/).filter(Boolean).length
  return Math.max(1, Math.round(words / WORDS_PER_MINUTE))
}
