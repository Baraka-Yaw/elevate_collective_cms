/*
 * Option lists for the membership application (spec s8), shared by the form, the
 * schema and collections/Applications.ts. Kept apart from the Zod schema so the
 * Apply page can render without loading the validator.
 */

export const AGE_RANGES = ['18–24', '25–34', '35–44', '45+'] as const

export const HEARD_FROM = [
  { label: 'Instagram', value: 'instagram' },
  { label: 'TikTok', value: 'tiktok' },
  { label: 'LinkedIn', value: 'linkedin' },
  { label: 'WhatsApp', value: 'whatsapp' },
  { label: 'A member', value: 'member' },
  { label: 'Event', value: 'event' },
  { label: 'Other', value: 'other' },
] as const

export const INTERESTS = [
  { label: 'Conversations', value: 'conversations' },
  { label: 'Collaborations', value: 'collaborations' },
  { label: 'Opportunities', value: 'opportunities' },
  { label: 'Events', value: 'events' },
  { label: 'Learning', value: 'learning' },
] as const

/** Suggestions for the City field; any city can be typed. */
export const CITY_SUGGESTIONS = ['Accra', 'Kumasi', 'Tema', 'Takoradi', 'Cape Coast', 'Tamale', 'Ho', 'Koforidua', 'Sunyani']
