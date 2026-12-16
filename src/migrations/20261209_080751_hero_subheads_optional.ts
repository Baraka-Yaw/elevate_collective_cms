import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "home_page" ALTER COLUMN "hero_subhead" DROP NOT NULL;
  ALTER TABLE "membership_page" ALTER COLUMN "hero_subhead" DROP NOT NULL;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "home_page" ALTER COLUMN "hero_subhead" SET NOT NULL;
  ALTER TABLE "membership_page" ALTER COLUMN "hero_subhead" SET NOT NULL;`)
}
