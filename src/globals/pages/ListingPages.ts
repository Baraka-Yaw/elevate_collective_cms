import {
  HEADLINE_HINT,
  promoBannerFields,
  block,
  image,
  pageGlobal,
  text,
  textarea,
} from './fields'

/** Events listing ( /events ) — spec s6.5. Event content itself lives in the Events collection. */
export const EventsPage = pageGlobal(
  'eventsPage',
  'Events page',
  [
    block('hero', 'Hero', [
      ...promoBannerFields('hero'),
      text('headline', { description: HEADLINE_HINT }),
      image('image', 'Short hero photo.'),
    ]),
    block('emptyState', 'No upcoming events', [
      textarea('line', {
        required: true,
        description: 'Shown with a newsletter form when nothing is scheduled.',
      }),
    ]),
  ],
  'The website’s /events page: its hero, and the message shown when nothing is scheduled. To add or edit events themselves, go to Content › Events.',
)

/** Stories listing ( /stories ) — spec s6.6. Stories themselves live in the Stories collection. */
export const StoriesPage = pageGlobal(
  'storiesPage',
  'Stories page',
  [
    block('hero', 'Hero', [
      ...promoBannerFields('hero'),
      text('headline', { description: HEADLINE_HINT }),
      image('image', 'Short hero photo.'),
    ]),
  ],
  'The website’s /stories page hero. To write or edit stories themselves, go to Content › Stories.',
)
