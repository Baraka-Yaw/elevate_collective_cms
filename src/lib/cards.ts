import type { EventCardData } from '@/components/cards/EventCard'
import type { StoryCardData } from '@/components/cards/StoryCard'
import type { Testimonial as TestimonialCard } from '@/components/content/Testimonials'
import type { Event, Story, Testimonial } from '@/payload-types'

import { readingTime } from './reading-time'

/** CMS records → card props. Shared by Home, Events, Stories and Experiences. */

export function toEventCard(event: Event): EventCardData {
  return {
    title: event.title,
    href: `/events/${event.slug}`,
    startDateTime: event.startDateTime,
    venueName: event.venueName,
    city: event.city,
    format: event.format,
    coverImage: event.coverImage,
  }
}

export function toStoryCard(story: Story): StoryCardData {
  return {
    title: story.title,
    href: `/stories/${story.slug}`,
    category: story.category,
    standfirst: story.standfirst,
    publishedAt: story.publishedAt,
    readingMinutes: readingTime(story.body as Parameters<typeof readingTime>[0]),
    coverImage: story.coverImage,
    authorName: typeof story.author === 'object' ? story.author?.name : null,
  }
}

export function toTestimonialCard(testimonial: Testimonial): TestimonialCard {
  return {
    id: testimonial.id,
    quote: testimonial.quote,
    name: testimonial.name,
    role: testimonial.role,
    city: testimonial.city,
    photo: testimonial.photo,
  }
}
