/**
 * "People. Possibilities. Elevated." → ["People. Possibilities.", "Elevated."]: the last
 * sentence is set apart (in plum) by the heroes and statements. A single sentence
 * comes back unsplit.
 */
export function splitHeadline(text: string): [string, string | null] {
  const sentences = text.trim().match(/[^.!?]+[.!?]+|[^.!?]+$/g)?.map((part) => part.trim()) ?? []
  if (sentences.length < 2) return [text.trim(), null]
  return [sentences.slice(0, -1).join(' '), sentences[sentences.length - 1]]
}
