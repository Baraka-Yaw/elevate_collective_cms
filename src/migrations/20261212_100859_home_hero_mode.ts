import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_home_page_hero_hero_mode" AS ENUM('standard', 'banner', 'video');
  ALTER TABLE "home_page" ALTER COLUMN "hero_show_promo_banner" DROP DEFAULT;
  ALTER TABLE "home_page" ADD COLUMN "hero_hero_mode" "enum_home_page_hero_hero_mode" DEFAULT 'standard';`)
  // Keep what was live: a banner switched on becomes the "Promo banner" choice
  await db.execute(sql`
   UPDATE "home_page" SET "hero_hero_mode" = 'banner' WHERE "hero_show_promo_banner" = true;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "home_page" ALTER COLUMN "hero_show_promo_banner" SET DEFAULT false;
  ALTER TABLE "home_page" DROP COLUMN "hero_hero_mode";
  DROP TYPE "public"."enum_home_page_hero_hero_mode";`)
}
