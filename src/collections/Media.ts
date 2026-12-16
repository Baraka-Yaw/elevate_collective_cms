import type { CollectionBeforeChangeHook, CollectionConfig } from 'payload'
import sharp from 'sharp'

import { anyone, isEditor } from '@/access/roles'
import { revalidateMedia, revalidateMediaDelete } from '@/hooks/revalidate'

/** A tiny blurred preview shown while the real image loads (spec s7 ResponsiveImage). */
const generateBlurDataURL: CollectionBeforeChangeHook = async ({ data, req }) => {
  const file = req.file
  if (!file?.data || !file.mimetype?.startsWith('image/') || file.mimetype === 'image/svg+xml') return data
  try {
    const preview = await sharp(file.data).resize(16).webp({ quality: 40 }).toBuffer()
    data.blurDataURL = `data:image/webp;base64,${preview.toString('base64')}`
  } catch (error) {
    req.payload.logger.warn({ msg: 'Could not create a blur preview', error })
  }
  return data
}

const WIDTHS = [400, 800, 1200, 1600, 2400]

export const Media: CollectionConfig = {
  slug: 'media',
  admin: {
    group: 'Content',
    defaultColumns: ['filename', 'alt', 'credit', 'updatedAt'],
    description:
      'Replacing a file here changes that photo on every page that uses it. To change one page only, open that page and choose "Create New" on its photo field.',
  },
  // A replaced photo shows everywhere it is used on the next page load
  hooks: { beforeChange: [generateBlurDataURL], afterChange: [revalidateMedia], afterDelete: [revalidateMediaDelete] },
  access: {
    read: anyone,
    create: isEditor,
    update: isEditor,
    delete: isEditor,
  },
  upload: {
    // Local disk until the S3/R2 storage adapter is added (spec s9)
    staticDir: 'media',
    mimeTypes: ['image/*', 'video/mp4', 'video/webm'],
    focalPoint: true,
    crop: true,
    imageSizes: WIDTHS.map((width) => ({
      name: `w${width}`,
      width,
      withoutEnlargement: true,
      formatOptions: { format: 'webp', options: { quality: 80 } },
    })),
    adminThumbnail: 'w400',
  },
  fields: [
    {
      name: 'alt',
      type: 'text',
      required: true,
      admin: {
        description: 'Describe what the photo shows for people who cannot see it. Required (spec s4).',
      },
    },
    { name: 'caption', type: 'text' },
    {
      name: 'credit',
      type: 'text',
      admin: { description: 'Photographer, shown where captions are displayed.' },
    },
    { name: 'blurDataURL', type: 'text', admin: { hidden: true } },
  ],
}
