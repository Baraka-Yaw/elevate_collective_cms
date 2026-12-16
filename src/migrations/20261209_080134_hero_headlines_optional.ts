import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "home_page" ALTER COLUMN "hero_headline" DROP NOT NULL;
  ALTER TABLE "about_page" ALTER COLUMN "hero_headline" DROP NOT NULL;
  ALTER TABLE "membership_page" ALTER COLUMN "hero_headline" DROP NOT NULL;
  ALTER TABLE "experiences_page" ALTER COLUMN "hero_headline" DROP NOT NULL;
  ALTER TABLE "community_page" ALTER COLUMN "hero_headline" DROP NOT NULL;
  ALTER TABLE "events_page" ALTER COLUMN "hero_headline" DROP NOT NULL;
  ALTER TABLE "stories_page" ALTER COLUMN "hero_headline" DROP NOT NULL;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "home_page" ALTER COLUMN "hero_headline" SET NOT NULL;
  ALTER TABLE "about_page" ALTER COLUMN "hero_headline" SET NOT NULL;
  ALTER TABLE "membership_page" ALTER COLUMN "hero_headline" SET NOT NULL;
  ALTER TABLE "experiences_page" ALTER COLUMN "hero_headline" SET NOT NULL;
  ALTER TABLE "community_page" ALTER COLUMN "hero_headline" SET NOT NULL;
  ALTER TABLE "events_page" ALTER COLUMN "hero_headline" SET NOT NULL;
  ALTER TABLE "stories_page" ALTER COLUMN "hero_headline" SET NOT NULL;`)
}
