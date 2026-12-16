import { postgresAdapter } from '@payloadcms/db-postgres'
import { resendAdapter } from '@payloadcms/email-resend'
import { importExportPlugin } from '@payloadcms/plugin-import-export'
import { redirectsPlugin } from '@payloadcms/plugin-redirects'
import { vercelBlobStorage } from '@payloadcms/storage-vercel-blob'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import path from 'path'
import { buildConfig } from 'payload'
import sharp from 'sharp'
import { fileURLToPath } from 'url'

import { isAdmin, isEditor, isReviewer } from './access/roles'
import { Applications } from './collections/Applications'
import { ContactMessages } from './collections/ContactMessages'
import { EventInterest } from './collections/EventInterest'
import { Events } from './collections/Events'
import { Faqs } from './collections/Faqs'
import { LegalPages } from './collections/LegalPages'
import { Media } from './collections/Media'
import { People } from './collections/People'
import { Stories } from './collections/Stories'
import { Testimonials } from './collections/Testimonials'
import { Users } from './collections/Users'
import { Navigation } from './globals/Navigation'
import { AboutPage } from './globals/pages/AboutPage'
import { CommunityPage } from './globals/pages/CommunityPage'
import { ExperiencesPage } from './globals/pages/ExperiencesPage'
import { HomePage } from './globals/pages/HomePage'
import { EventsPage, StoriesPage } from './globals/pages/ListingPages'
import { MembershipPage } from './globals/pages/MembershipPage'
import { SiteSettings } from './globals/SiteSettings'
import { parseFrom } from './lib/email'
import { activityLogPlugin } from './plugins/activityLog'

const from = parseFrom(process.env.EMAIL_FROM)

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

if (!process.env.PAYLOAD_SECRET) throw new Error('PAYLOAD_SECRET is not set')
if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL is not set')

export default buildConfig({
  admin: {
    user: Users.slug,
    importMap: {
      baseDir: path.resolve(dirname),
    },
    meta: { titleSuffix: ' — Elevate Collective CMS' },
    components: {
      graphics: {
        Logo: '/components/admin/AdminBrand#AdminLogo',
        Icon: '/components/admin/AdminBrand#AdminIcon',
      },
      // A way back to the dashboard from anywhere in the admin
      beforeNavLinks: [
        '/components/admin/NavHeader#NavHeader',
        '/components/admin/DashboardNavLink#DashboardNavLink',
      ],
      // Who is signed in, at the foot of the sidebar
      afterNavLinks: ['/components/admin/NavFooter#NavFooter'],
      // The welcome banner: a greeting and each role's shortcuts
      beforeDashboard: [
        '/components/admin/DashboardWelcome#DashboardWelcome',
        // Admins: the latest changes from the activity log
        '/components/admin/RecentActivity#RecentActivity',
      ],
    },
  },
  serverURL: process.env.NEXT_PUBLIC_SITE_URL,
  // Content (spec s10): 10 collections, plus redirects from the plugin below
  collections: [
    Events,
    Stories,
    People,
    Testimonials,
    Faqs,
    LegalPages,
    Media,
    Applications,
    EventInterest,
    ContactMessages,
    Users,
  ],
  globals: [
    HomePage,
    AboutPage,
    MembershipPage,
    ExperiencesPage,
    CommunityPage,
    EventsPage,
    StoriesPage,
    Navigation,
    SiteSettings,
  ],
  // Resend when a key is set (spec s11); otherwise Payload prints emails to the console
  email: process.env.RESEND_API_KEY
    ? resendAdapter({
        apiKey: process.env.RESEND_API_KEY,
        defaultFromAddress: from.address,
        defaultFromName: from.name,
      })
    : undefined,
  editor: lexicalEditor(),
  secret: process.env.PAYLOAD_SECRET,
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
  db: postgresAdapter({
    pool: {
      connectionString: process.env.DATABASE_URL,
    },
    migrationDir: path.resolve(dirname, 'migrations'),
  }),
  // Admin-only GraphQL playground; the site uses the Local API
  graphQL: { disablePlaygroundInProduction: true },
  sharp,
  plugins: [
    // Uploads on Vercel go to Vercel Blob (BLOB_READ_WRITE_TOKEN, set by Vercel). Without
    // the token (local development) they stay in /media. The browser uploads straight to
    // Blob, past Vercel's 4.5 MB request limit, so hero videos fit. The plugin's fields
    // are always in the schema, so local and live databases match.
    vercelBlobStorage({
      enabled: Boolean(process.env.BLOB_READ_WRITE_TOKEN),
      token: process.env.BLOB_READ_WRITE_TOKEN,
      collections: { media: true },
      clientUploads: true,
      alwaysInsertFields: true,
    }),
    // CSV export of applications for reviewers (spec s8). Exports hold personal data,
    // so only reviewers and admins can create or read them.
    importExportPlugin({
      collections: [{ slug: 'applications', export: { format: 'csv', disableJobsQueue: true }, import: false }],
      overrideExportCollection: ({ collection }) => ({
        ...collection,
        admin: { ...collection.admin, group: 'People data' },
        access: { read: isReviewer, create: isReviewer, update: isAdmin, delete: isAdmin },
      }),
    }),
    // 301s for changed slugs (spec s5), created automatically by hooks/redirects.ts
    redirectsPlugin({
      collections: ['events', 'stories'],
      redirectTypes: ['301', '302'],
      overrides: {
        admin: { group: 'Admin' },
        access: { read: isEditor, create: isEditor, update: isEditor, delete: isAdmin },
      },
    }),
    // Last, so it also covers the collections the plugins above add
    activityLogPlugin(),
  ],
})
