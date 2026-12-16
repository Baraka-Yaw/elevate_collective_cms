import type { Field, GlobalConfig, Tab, UploadField } from 'payload'

import { anyone, isEditor } from '@/access/roles'
import { seoField } from '@/fields/seo'
import { revalidateGlobal } from '@/hooks/revalidate'

/** One admin tab per page block, stored under the block's name. */
export const block = (name: string, label: string, fields: Field[], description?: string): Tab => ({
  name,
  label,
  description,
  fields,
})

/** Shown under every photo field: editing a photo's file changes it on every page using it */
export const PHOTO_HINT =
  'To use a new photo here only, choose "Create New". The pencil edits the shared photo everywhere it is used.'

export const image = (name: string, description: string, required = false): UploadField => ({
  name,
  type: 'upload',
  relationTo: 'media',
  required,
  admin: { description: `${description} ${PHOTO_HINT}` },
})

export const text = (
  name: string,
  opts: { required?: boolean; label?: string; description?: string } = {},
): Field => ({
  name,
  type: 'text',
  required: opts.required,
  label: opts.label,
  admin: opts.description ? { description: opts.description } : undefined,
})

export const textarea = (
  name: string,
  opts: { required?: boolean; maxLength?: number; description?: string } = {},
): Field => ({
  name,
  type: 'textarea',
  required: opts.required,
  maxLength: opts.maxLength,
  admin: opts.description ? { description: opts.description } : undefined,
})

/** Hero headlines are optional; an empty one still gives the page a hidden title for screen readers and search */
export const HEADLINE_HINT = 'Optional. Leave empty to show the photo without a headline.'

/** Copy rule (spec s13): 1 headline + at most 2 sentences, about 40 words */
export const SUPPORTING_MAX = 280

const PAGE_PATHS: Record<string, string> = {
  homePage: '/',
  aboutPage: '/about',
  membershipPage: '/membership',
  experiencesPage: '/experiences',
  communityPage: '/community',
  eventsPage: '/events',
  storiesPage: '/stories',
}

/** A page global: public read, editors write, refreshes the site on save. */
export function pageGlobal(
  slug: string,
  label: string,
  tabs: Tab[],
  description?: string,
): GlobalConfig {
  return {
    slug,
    label,
    admin: {
      group: 'Pages',
      ...(description ? { description } : {}),
      // "Preview" opens the live page
      preview: () => `${process.env.NEXT_PUBLIC_SITE_URL ?? ''}${PAGE_PATHS[slug] ?? '/'}`,
    },
    access: { read: anyone, update: isEditor },
    hooks: { afterChange: [revalidateGlobal] },
    // Every page gets an SEO tab: title, description, share image (spec s12)
    fields: [{ type: 'tabs', tabs: [...tabs, { label: 'SEO', fields: [seoField] }] }],
  }
}

/** True when the hero shows a promo banner or video (the Hero choice, or the banner switch) */
const promoActive = (_: unknown, siblingData: Record<string, unknown> | undefined) =>
  siblingData?.heroMode ? siblingData.heroMode !== 'standard' : Boolean(siblingData?.showPromoBanner)

/**
 * The promo banner controls for a page hero. Pages without a video get an on/off
 * switch: on, the page opens with the hero photo as a banner instead of the usual
 * hero. Home (withVideo) gets one choice instead: the usual hero, the banner, or
 * the video; never both.
 */
export const promoBannerFields = (photoField: string, { withVideo = false } = {}): Field[] => [
  ...(withVideo
    ? ([
        {
          name: 'heroMode',
          type: 'select',
          label: 'Hero',
          defaultValue: 'standard',
          options: [
            { label: 'Usual hero (headline and buttons; banner and video off)', value: 'standard' },
            { label: `Promo banner (the ${photoField} image)`, value: 'banner' },
            { label: 'Promo video (the Video below, with the Poster while it loads)', value: 'video' },
          ],
          admin: {
            description:
              'Choose what goes live at the top of the page. Promo video needs a Video uploaded below; without one, the banner image shows instead.',
          },
        },
        // The old on/off switch, kept so earlier saves aren't lost; the Hero choice replaces it
        { name: 'showPromoBanner', type: 'checkbox', admin: { hidden: true } },
      ] satisfies Field[])
    : ([
        {
          name: 'showPromoBanner',
          type: 'checkbox',
          label: 'Show the promo banner',
          defaultValue: false,
          admin: {
            description: `On: the page opens with the ${photoField} image (below) as a full-width banner, and the usual hero is hidden. Off: the usual hero.`,
          },
        },
      ] satisfies Field[])),
  {
    name: 'promoLink',
    type: 'text',
    label: 'Banner link',
    admin: {
      description:
        'Optional. Where a click on the banner goes, e.g. /events/signature-evening or https://… Leave empty for no link.',
      condition: promoActive,
    },
  },
  {
    type: 'row',
    admin: { condition: promoActive },
    fields: [
      {
        name: 'promoWidth',
        type: 'select',
        label: 'Banner width',
        defaultValue: 'framed',
        options: [
          { label: 'In a frame (with margins)', value: 'framed' },
          { label: 'Full width (edge to edge)', value: 'full' },
        ],
        admin: { width: '33%' },
      },
      {
        name: 'promoHeight',
        type: 'select',
        label: 'Banner height',
        defaultValue: 'natural',
        options: [
          { label: 'Fit the whole image (no cropping)', value: 'natural' },
          { label: 'Short (half the screen)', value: 'short' },
          { label: 'Medium (two-thirds of the screen)', value: 'medium' },
          { label: 'Tall (fills the screen)', value: 'tall' },
        ],
        admin: {
          width: '33%',
          description:
            'Short, Medium and Tall fill the space and crop the image around its focal point (set it in Media by clicking the image).',
        },
      },
      {
        name: 'promoShowButtons',
        type: 'checkbox',
        label: 'Show the buttons under the banner',
        defaultValue: true,
        admin: { width: '33%' },
      },
    ],
  },
]
