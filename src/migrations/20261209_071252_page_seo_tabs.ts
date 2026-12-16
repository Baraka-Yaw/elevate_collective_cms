import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "home_page" ADD COLUMN "seo_title" varchar;
  ALTER TABLE "home_page" ADD COLUMN "seo_description" varchar;
  ALTER TABLE "home_page" ADD COLUMN "seo_image_id" integer;
  ALTER TABLE "about_page" ADD COLUMN "seo_title" varchar;
  ALTER TABLE "about_page" ADD COLUMN "seo_description" varchar;
  ALTER TABLE "about_page" ADD COLUMN "seo_image_id" integer;
  ALTER TABLE "membership_page" ADD COLUMN "seo_title" varchar;
  ALTER TABLE "membership_page" ADD COLUMN "seo_description" varchar;
  ALTER TABLE "membership_page" ADD COLUMN "seo_image_id" integer;
  ALTER TABLE "experiences_page" ADD COLUMN "seo_title" varchar;
  ALTER TABLE "experiences_page" ADD COLUMN "seo_description" varchar;
  ALTER TABLE "experiences_page" ADD COLUMN "seo_image_id" integer;
  ALTER TABLE "community_page" ADD COLUMN "seo_title" varchar;
  ALTER TABLE "community_page" ADD COLUMN "seo_description" varchar;
  ALTER TABLE "community_page" ADD COLUMN "seo_image_id" integer;
  ALTER TABLE "events_page" ADD COLUMN "seo_title" varchar;
  ALTER TABLE "events_page" ADD COLUMN "seo_description" varchar;
  ALTER TABLE "events_page" ADD COLUMN "seo_image_id" integer;
  ALTER TABLE "stories_page" ADD COLUMN "seo_title" varchar;
  ALTER TABLE "stories_page" ADD COLUMN "seo_description" varchar;
  ALTER TABLE "stories_page" ADD COLUMN "seo_image_id" integer;
  ALTER TABLE "home_page" ADD CONSTRAINT "home_page_seo_image_id_media_id_fk" FOREIGN KEY ("seo_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "about_page" ADD CONSTRAINT "about_page_seo_image_id_media_id_fk" FOREIGN KEY ("seo_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "membership_page" ADD CONSTRAINT "membership_page_seo_image_id_media_id_fk" FOREIGN KEY ("seo_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "experiences_page" ADD CONSTRAINT "experiences_page_seo_image_id_media_id_fk" FOREIGN KEY ("seo_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "community_page" ADD CONSTRAINT "community_page_seo_image_id_media_id_fk" FOREIGN KEY ("seo_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "events_page" ADD CONSTRAINT "events_page_seo_image_id_media_id_fk" FOREIGN KEY ("seo_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "stories_page" ADD CONSTRAINT "stories_page_seo_image_id_media_id_fk" FOREIGN KEY ("seo_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "home_page_seo_seo_image_idx" ON "home_page" USING btree ("seo_image_id");
  CREATE INDEX "about_page_seo_seo_image_idx" ON "about_page" USING btree ("seo_image_id");
  CREATE INDEX "membership_page_seo_seo_image_idx" ON "membership_page" USING btree ("seo_image_id");
  CREATE INDEX "experiences_page_seo_seo_image_idx" ON "experiences_page" USING btree ("seo_image_id");
  CREATE INDEX "community_page_seo_seo_image_idx" ON "community_page" USING btree ("seo_image_id");
  CREATE INDEX "events_page_seo_seo_image_idx" ON "events_page" USING btree ("seo_image_id");
  CREATE INDEX "stories_page_seo_seo_image_idx" ON "stories_page" USING btree ("seo_image_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "home_page" DROP CONSTRAINT "home_page_seo_image_id_media_id_fk";
  
  ALTER TABLE "about_page" DROP CONSTRAINT "about_page_seo_image_id_media_id_fk";
  
  ALTER TABLE "membership_page" DROP CONSTRAINT "membership_page_seo_image_id_media_id_fk";
  
  ALTER TABLE "experiences_page" DROP CONSTRAINT "experiences_page_seo_image_id_media_id_fk";
  
  ALTER TABLE "community_page" DROP CONSTRAINT "community_page_seo_image_id_media_id_fk";
  
  ALTER TABLE "events_page" DROP CONSTRAINT "events_page_seo_image_id_media_id_fk";
  
  ALTER TABLE "stories_page" DROP CONSTRAINT "stories_page_seo_image_id_media_id_fk";
  
  DROP INDEX "home_page_seo_seo_image_idx";
  DROP INDEX "about_page_seo_seo_image_idx";
  DROP INDEX "membership_page_seo_seo_image_idx";
  DROP INDEX "experiences_page_seo_seo_image_idx";
  DROP INDEX "community_page_seo_seo_image_idx";
  DROP INDEX "events_page_seo_seo_image_idx";
  DROP INDEX "stories_page_seo_seo_image_idx";
  ALTER TABLE "home_page" DROP COLUMN "seo_title";
  ALTER TABLE "home_page" DROP COLUMN "seo_description";
  ALTER TABLE "home_page" DROP COLUMN "seo_image_id";
  ALTER TABLE "about_page" DROP COLUMN "seo_title";
  ALTER TABLE "about_page" DROP COLUMN "seo_description";
  ALTER TABLE "about_page" DROP COLUMN "seo_image_id";
  ALTER TABLE "membership_page" DROP COLUMN "seo_title";
  ALTER TABLE "membership_page" DROP COLUMN "seo_description";
  ALTER TABLE "membership_page" DROP COLUMN "seo_image_id";
  ALTER TABLE "experiences_page" DROP COLUMN "seo_title";
  ALTER TABLE "experiences_page" DROP COLUMN "seo_description";
  ALTER TABLE "experiences_page" DROP COLUMN "seo_image_id";
  ALTER TABLE "community_page" DROP COLUMN "seo_title";
  ALTER TABLE "community_page" DROP COLUMN "seo_description";
  ALTER TABLE "community_page" DROP COLUMN "seo_image_id";
  ALTER TABLE "events_page" DROP COLUMN "seo_title";
  ALTER TABLE "events_page" DROP COLUMN "seo_description";
  ALTER TABLE "events_page" DROP COLUMN "seo_image_id";
  ALTER TABLE "stories_page" DROP COLUMN "seo_title";
  ALTER TABLE "stories_page" DROP COLUMN "seo_description";
  ALTER TABLE "stories_page" DROP COLUMN "seo_image_id";`)
}
