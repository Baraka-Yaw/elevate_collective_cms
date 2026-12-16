import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "about_page" ADD COLUMN "hero_show_promo_banner" boolean DEFAULT false;
  ALTER TABLE "about_page" ADD COLUMN "hero_promo_link" varchar;
  ALTER TABLE "membership_page" ADD COLUMN "hero_show_promo_banner" boolean DEFAULT false;
  ALTER TABLE "membership_page" ADD COLUMN "hero_promo_link" varchar;
  ALTER TABLE "experiences_page" ADD COLUMN "hero_show_promo_banner" boolean DEFAULT false;
  ALTER TABLE "experiences_page" ADD COLUMN "hero_promo_link" varchar;
  ALTER TABLE "community_page" ADD COLUMN "hero_show_promo_banner" boolean DEFAULT false;
  ALTER TABLE "community_page" ADD COLUMN "hero_promo_link" varchar;
  ALTER TABLE "events_page" ADD COLUMN "hero_show_promo_banner" boolean DEFAULT false;
  ALTER TABLE "events_page" ADD COLUMN "hero_promo_link" varchar;
  ALTER TABLE "stories_page" ADD COLUMN "hero_show_promo_banner" boolean DEFAULT false;
  ALTER TABLE "stories_page" ADD COLUMN "hero_promo_link" varchar;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "about_page" DROP COLUMN "hero_show_promo_banner";
  ALTER TABLE "about_page" DROP COLUMN "hero_promo_link";
  ALTER TABLE "membership_page" DROP COLUMN "hero_show_promo_banner";
  ALTER TABLE "membership_page" DROP COLUMN "hero_promo_link";
  ALTER TABLE "experiences_page" DROP COLUMN "hero_show_promo_banner";
  ALTER TABLE "experiences_page" DROP COLUMN "hero_promo_link";
  ALTER TABLE "community_page" DROP COLUMN "hero_show_promo_banner";
  ALTER TABLE "community_page" DROP COLUMN "hero_promo_link";
  ALTER TABLE "events_page" DROP COLUMN "hero_show_promo_banner";
  ALTER TABLE "events_page" DROP COLUMN "hero_promo_link";
  ALTER TABLE "stories_page" DROP COLUMN "hero_show_promo_banner";
  ALTER TABLE "stories_page" DROP COLUMN "hero_promo_link";`)
}
