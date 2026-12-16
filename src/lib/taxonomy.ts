/** Shared option lists, used by both the CMS schema and the site. */

export const EVENT_FORMATS = [
  { label: 'Conversation', value: 'conversation' },
  { label: 'Collaboration', value: 'collaboration' },
  { label: 'Signature Event', value: 'signature-event' },
  { label: 'Living Room Special', value: 'living-room-special' },
] as const

export type EventFormat = (typeof EVENT_FORMATS)[number]['value']

export const STORY_CATEGORIES = [
  { label: 'Member Stories', value: 'member-stories' },
  { label: 'Conversations', value: 'conversations' },
  { label: 'Insights', value: 'insights' },
  { label: 'Community News', value: 'community-news' },
] as const

export type StoryCategory = (typeof STORY_CATEGORIES)[number]['value']

export const labelFor = (
  options: readonly { label: string; value: string }[],
  value: string | null | undefined,
) => options.find((option) => option.value === value)?.label ?? ''

/** Contact form enquiry types (spec s6.9) */
export const ENQUIRY_TYPES = [
  { label: 'General', value: 'general' },
  { label: 'Partnership & sponsorship', value: 'partnership' },
  { label: 'Press & media', value: 'press' },
  { label: 'Speaking', value: 'speaking' },
] as const
