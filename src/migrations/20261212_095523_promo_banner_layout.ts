import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_home_page_hero_promo_width" AS ENUM('framed', 'full');
  CREATE TYPE "public"."enum_home_page_hero_promo_height" AS ENUM('natural', 'short', 'medium', 'tall');
  CREATE TYPE "public"."enum_about_page_hero_promo_width" AS ENUM('framed', 'full');
  CREATE TYPE "public"."enum_about_page_hero_promo_height" AS ENUM('natural', 'short', 'medium', 'tall');
  CREATE TYPE "public"."enum_membership_page_hero_promo_width" AS ENUM('framed', 'full');
  CREATE TYPE "public"."enum_membership_page_hero_promo_height" AS ENUM('natural', 'short', 'medium', 'tall');
  CREATE TYPE "public"."enum_experiences_page_hero_promo_width" AS ENUM('framed', 'full');
  CREATE TYPE "public"."enum_experiences_page_hero_promo_height" AS ENUM('natural', 'short', 'medium', 'tall');
  CREATE TYPE "public"."enum_community_page_hero_promo_width" AS ENUM('framed', 'full');
  CREATE TYPE "public"."enum_community_page_hero_promo_height" AS ENUM('natural', 'short', 'medium', 'tall');
  CREATE TYPE "public"."enum_events_page_hero_promo_width" AS ENUM('framed', 'full');
  CREATE TYPE "public"."enum_events_page_hero_promo_height" AS ENUM('natural', 'short', 'medium', 'tall');
  CREATE TYPE "public"."enum_stories_page_hero_promo_width" AS ENUM('framed', 'full');
  CREATE TYPE "public"."enum_stories_page_hero_promo_height" AS ENUM('natural', 'short', 'medium', 'tall');
  ALTER TABLE "home_page" ADD COLUMN "hero_promo_width" "enum_home_page_hero_promo_width" DEFAULT 'framed';
  ALTER TABLE "home_page" ADD COLUMN "hero_promo_height" "enum_home_page_hero_promo_height" DEFAULT 'natural';
  ALTER TABLE "home_page" ADD COLUMN "hero_promo_show_buttons" boolean DEFAULT true;
  ALTER TABLE "about_page" ADD COLUMN "hero_promo_width" "enum_about_page_hero_promo_width" DEFAULT 'framed';
  ALTER TABLE "about_page" ADD COLUMN "hero_promo_height" "enum_about_page_hero_promo_height" DEFAULT 'natural';
  ALTER TABLE "about_page" ADD COLUMN "hero_promo_show_buttons" boolean DEFAULT true;
  ALTER TABLE "membership_page" ADD COLUMN "hero_promo_width" "enum_membership_page_hero_promo_width" DEFAULT 'framed';
  ALTER TABLE "membership_page" ADD COLUMN "hero_promo_height" "enum_membership_page_hero_promo_height" DEFAULT 'natural';
  ALTER TABLE "membership_page" ADD COLUMN "hero_promo_show_buttons" boolean DEFAULT true;
  ALTER TABLE "experiences_page" ADD COLUMN "hero_promo_width" "enum_experiences_page_hero_promo_width" DEFAULT 'framed';
  ALTER TABLE "experiences_page" ADD COLUMN "hero_promo_height" "enum_experiences_page_hero_promo_height" DEFAULT 'natural';
  ALTER TABLE "experiences_page" ADD COLUMN "hero_promo_show_buttons" boolean DEFAULT true;
  ALTER TABLE "community_page" ADD COLUMN "hero_promo_width" "enum_community_page_hero_promo_width" DEFAULT 'framed';
  ALTER TABLE "community_page" ADD COLUMN "hero_promo_height" "enum_community_page_hero_promo_height" DEFAULT 'natural';
  ALTER TABLE "community_page" ADD COLUMN "hero_promo_show_buttons" boolean DEFAULT true;
  ALTER TABLE "events_page" ADD COLUMN "hero_promo_width" "enum_events_page_hero_promo_width" DEFAULT 'framed';
  ALTER TABLE "events_page" ADD COLUMN "hero_promo_height" "enum_events_page_hero_promo_height" DEFAULT 'natural';
  ALTER TABLE "events_page" ADD COLUMN "hero_promo_show_buttons" boolean DEFAULT true;
  ALTER TABLE "stories_page" ADD COLUMN "hero_promo_width" "enum_stories_page_hero_promo_width" DEFAULT 'framed';
  ALTER TABLE "stories_page" ADD COLUMN "hero_promo_height" "enum_stories_page_hero_promo_height" DEFAULT 'natural';
  ALTER TABLE "stories_page" ADD COLUMN "hero_promo_show_buttons" boolean DEFAULT true;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "home_page" DROP COLUMN "hero_promo_width";
  ALTER TABLE "home_page" DROP COLUMN "hero_promo_height";
  ALTER TABLE "home_page" DROP COLUMN "hero_promo_show_buttons";
  ALTER TABLE "about_page" DROP COLUMN "hero_promo_width";
  ALTER TABLE "about_page" DROP COLUMN "hero_promo_height";
  ALTER TABLE "about_page" DROP COLUMN "hero_promo_show_buttons";
  ALTER TABLE "membership_page" DROP COLUMN "hero_promo_width";
  ALTER TABLE "membership_page" DROP COLUMN "hero_promo_height";
  ALTER TABLE "membership_page" DROP COLUMN "hero_promo_show_buttons";
  ALTER TABLE "experiences_page" DROP COLUMN "hero_promo_width";
  ALTER TABLE "experiences_page" DROP COLUMN "hero_promo_height";
  ALTER TABLE "experiences_page" DROP COLUMN "hero_promo_show_buttons";
  ALTER TABLE "community_page" DROP COLUMN "hero_promo_width";
  ALTER TABLE "community_page" DROP COLUMN "hero_promo_height";
  ALTER TABLE "community_page" DROP COLUMN "hero_promo_show_buttons";
  ALTER TABLE "events_page" DROP COLUMN "hero_promo_width";
  ALTER TABLE "events_page" DROP COLUMN "hero_promo_height";
  ALTER TABLE "events_page" DROP COLUMN "hero_promo_show_buttons";
  ALTER TABLE "stories_page" DROP COLUMN "hero_promo_width";
  ALTER TABLE "stories_page" DROP COLUMN "hero_promo_height";
  ALTER TABLE "stories_page" DROP COLUMN "hero_promo_show_buttons";
  DROP TYPE "public"."enum_home_page_hero_promo_width";
  DROP TYPE "public"."enum_home_page_hero_promo_height";
  DROP TYPE "public"."enum_about_page_hero_promo_width";
  DROP TYPE "public"."enum_about_page_hero_promo_height";
  DROP TYPE "public"."enum_membership_page_hero_promo_width";
  DROP TYPE "public"."enum_membership_page_hero_promo_height";
  DROP TYPE "public"."enum_experiences_page_hero_promo_width";
  DROP TYPE "public"."enum_experiences_page_hero_promo_height";
  DROP TYPE "public"."enum_community_page_hero_promo_width";
  DROP TYPE "public"."enum_community_page_hero_promo_height";
  DROP TYPE "public"."enum_events_page_hero_promo_width";
  DROP TYPE "public"."enum_events_page_hero_promo_height";
  DROP TYPE "public"."enum_stories_page_hero_promo_width";
  DROP TYPE "public"."enum_stories_page_hero_promo_height";`)
}
