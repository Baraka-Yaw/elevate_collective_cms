import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "home_page" ADD COLUMN "hero_show_promo_banner" boolean DEFAULT false;
  ALTER TABLE "home_page" ADD COLUMN "hero_promo_link" varchar;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "home_page" DROP COLUMN "hero_show_promo_banner";
  ALTER TABLE "home_page" DROP COLUMN "hero_promo_link";`)
}
