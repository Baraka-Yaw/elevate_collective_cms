import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "site_settings" ADD COLUMN "logo_monogram_id" integer;
  ALTER TABLE "site_settings" ADD COLUMN "logo_lockup_id" integer;
  ALTER TABLE "site_settings" ADD COLUMN "logo_lockup_light_id" integer;
  ALTER TABLE "site_settings" ADD COLUMN "favicon_id" integer;
  ALTER TABLE "site_settings" ADD CONSTRAINT "site_settings_logo_monogram_id_media_id_fk" FOREIGN KEY ("logo_monogram_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "site_settings" ADD CONSTRAINT "site_settings_logo_lockup_id_media_id_fk" FOREIGN KEY ("logo_lockup_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "site_settings" ADD CONSTRAINT "site_settings_logo_lockup_light_id_media_id_fk" FOREIGN KEY ("logo_lockup_light_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "site_settings" ADD CONSTRAINT "site_settings_favicon_id_media_id_fk" FOREIGN KEY ("favicon_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "site_settings_logo_monogram_idx" ON "site_settings" USING btree ("logo_monogram_id");
  CREATE INDEX "site_settings_logo_lockup_idx" ON "site_settings" USING btree ("logo_lockup_id");
  CREATE INDEX "site_settings_logo_lockup_light_idx" ON "site_settings" USING btree ("logo_lockup_light_id");
  CREATE INDEX "site_settings_favicon_idx" ON "site_settings" USING btree ("favicon_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "site_settings" DROP CONSTRAINT "site_settings_logo_monogram_id_media_id_fk";
  
  ALTER TABLE "site_settings" DROP CONSTRAINT "site_settings_logo_lockup_id_media_id_fk";
  
  ALTER TABLE "site_settings" DROP CONSTRAINT "site_settings_logo_lockup_light_id_media_id_fk";
  
  ALTER TABLE "site_settings" DROP CONSTRAINT "site_settings_favicon_id_media_id_fk";
  
  DROP INDEX "site_settings_logo_monogram_idx";
  DROP INDEX "site_settings_logo_lockup_idx";
  DROP INDEX "site_settings_logo_lockup_light_idx";
  DROP INDEX "site_settings_favicon_idx";
  ALTER TABLE "site_settings" DROP COLUMN "logo_monogram_id";
  ALTER TABLE "site_settings" DROP COLUMN "logo_lockup_id";
  ALTER TABLE "site_settings" DROP COLUMN "logo_lockup_light_id";
  ALTER TABLE "site_settings" DROP COLUMN "favicon_id";`)
}
