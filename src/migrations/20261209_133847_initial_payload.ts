import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE SCHEMA IF NOT EXISTS "payload";
  CREATE TYPE "payload"."enum_users_roles" AS ENUM('admin', 'editor');
  CREATE TYPE "payload"."enum_articles_status" AS ENUM('draft', 'published');
  CREATE TYPE "payload"."enum__articles_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "payload"."enum_cases_sections_heading" AS ENUM('Клиент и задача', 'Аудитория и гео', 'Стратегия и форматы', 'Как это работает технически', 'Как измеряли', 'Выводы', 'Что можно перенять');
  CREATE TYPE "payload"."enum_cases_category" AS ENUM('ecommerce-fmcg', 'pharma', 'auto', 'realty', 'retail', 'b2b');
  CREATE TYPE "payload"."enum_cases_status" AS ENUM('draft', 'published');
  CREATE TYPE "payload"."enum__cases_v_version_sections_heading" AS ENUM('Клиент и задача', 'Аудитория и гео', 'Стратегия и форматы', 'Как это работает технически', 'Как измеряли', 'Выводы', 'Что можно перенять');
  CREATE TYPE "payload"."enum__cases_v_version_category" AS ENUM('ecommerce-fmcg', 'pharma', 'auto', 'realty', 'retail', 'b2b');
  CREATE TYPE "payload"."enum__cases_v_version_status" AS ENUM('draft', 'published');
  CREATE TABLE "payload"."users_roles" (
  	"order" integer NOT NULL,
  	"parent_id" integer NOT NULL,
  	"value" "payload"."enum_users_roles",
  	"id" serial PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "payload"."users_sessions" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"created_at" timestamp(3) with time zone,
  	"expires_at" timestamp(3) with time zone NOT NULL
  );
  
  CREATE TABLE "payload"."users" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"email" varchar NOT NULL,
  	"reset_password_token" varchar,
  	"reset_password_expiration" timestamp(3) with time zone,
  	"salt" varchar,
  	"hash" varchar,
  	"reset_password_requested_at" timestamp(3) with time zone,
  	"login_attempts" numeric DEFAULT 0,
  	"lock_until" timestamp(3) with time zone
  );
  
  CREATE TABLE "payload"."media" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"alt" varchar NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"url" varchar,
  	"thumbnail_u_r_l" varchar,
  	"filename" varchar,
  	"mime_type" varchar,
  	"filesize" numeric,
  	"width" numeric,
  	"height" numeric,
  	"focal_x" numeric,
  	"focal_y" numeric,
  	"sizes_thumbnail_url" varchar,
  	"sizes_thumbnail_width" numeric,
  	"sizes_thumbnail_height" numeric,
  	"sizes_thumbnail_mime_type" varchar,
  	"sizes_thumbnail_filesize" numeric,
  	"sizes_thumbnail_filename" varchar,
  	"sizes_card_url" varchar,
  	"sizes_card_width" numeric,
  	"sizes_card_height" numeric,
  	"sizes_card_mime_type" varchar,
  	"sizes_card_filesize" numeric,
  	"sizes_card_filename" varchar,
  	"sizes_tablet_url" varchar,
  	"sizes_tablet_width" numeric,
  	"sizes_tablet_height" numeric,
  	"sizes_tablet_mime_type" varchar,
  	"sizes_tablet_filesize" numeric,
  	"sizes_tablet_filename" varchar,
  	"sizes_desktop_url" varchar,
  	"sizes_desktop_width" numeric,
  	"sizes_desktop_height" numeric,
  	"sizes_desktop_mime_type" varchar,
  	"sizes_desktop_filesize" numeric,
  	"sizes_desktop_filename" varchar
  );
  
  CREATE TABLE "payload"."articles_faq" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"question" varchar,
  	"answer" varchar
  );
  
  CREATE TABLE "payload"."articles_sources" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"href" varchar
  );
  
  CREATE TABLE "payload"."articles" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"slug" varchar,
  	"card_title" varchar,
  	"category" varchar,
  	"published_at" timestamp(3) with time zone,
  	"modified_at" timestamp(3) with time zone,
  	"reading_minutes" numeric DEFAULT 5,
  	"image_id" integer,
  	"summary" varchar,
  	"body" jsonb,
  	"cta_title" varchar,
  	"cta_text" varchar,
  	"meta_title" varchar,
  	"meta_description" varchar,
  	"meta_image_id" integer,
  	"meta_keywords" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "payload"."enum_articles_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "payload"."_articles_v_version_faq" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"question" varchar,
  	"answer" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "payload"."_articles_v_version_sources" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"href" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "payload"."_articles_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_title" varchar,
  	"version_slug" varchar,
  	"version_card_title" varchar,
  	"version_category" varchar,
  	"version_published_at" timestamp(3) with time zone,
  	"version_modified_at" timestamp(3) with time zone,
  	"version_reading_minutes" numeric DEFAULT 5,
  	"version_image_id" integer,
  	"version_summary" varchar,
  	"version_body" jsonb,
  	"version_cta_title" varchar,
  	"version_cta_text" varchar,
  	"version_meta_title" varchar,
  	"version_meta_description" varchar,
  	"version_meta_image_id" integer,
  	"version_meta_keywords" varchar,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "payload"."enum__articles_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean
  );
  
  CREATE TABLE "payload"."cases_kpi" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"value" varchar
  );
  
  CREATE TABLE "payload"."cases_blocks_p" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"text" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "payload"."cases_blocks_ul_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"text" varchar
  );
  
  CREATE TABLE "payload"."cases_blocks_ul" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"block_name" varchar
  );
  
  CREATE TABLE "payload"."cases_blocks_table_head" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"cell" varchar
  );
  
  CREATE TABLE "payload"."cases_blocks_table_rows_cells" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"cell" varchar
  );
  
  CREATE TABLE "payload"."cases_blocks_table_rows" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "payload"."cases_blocks_table" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"block_name" varchar
  );
  
  CREATE TABLE "payload"."cases_blocks_strong" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"text" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "payload"."cases_sections" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"heading" "payload"."enum_cases_sections_heading"
  );
  
  CREATE TABLE "payload"."cases_results_head" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"cell" varchar
  );
  
  CREATE TABLE "payload"."cases_results_rows_cells" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"cell" varchar
  );
  
  CREATE TABLE "payload"."cases_results_rows" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "payload"."cases_faq" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"question" varchar,
  	"answer" varchar
  );
  
  CREATE TABLE "payload"."cases" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"number" numeric,
  	"reading_minutes" numeric DEFAULT 4,
  	"title" varchar,
  	"slug" varchar,
  	"category" "payload"."enum_cases_category",
  	"summary" varchar,
  	"meta_title" varchar,
  	"meta_description" varchar,
  	"meta_image_id" integer,
  	"meta_keywords" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "payload"."enum_cases_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "payload"."cases_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"cases_id" integer
  );
  
  CREATE TABLE "payload"."_cases_v_version_kpi" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"value" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "payload"."_cases_v_blocks_p" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"text" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "payload"."_cases_v_blocks_ul_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"text" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "payload"."_cases_v_blocks_ul" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "payload"."_cases_v_blocks_table_head" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"cell" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "payload"."_cases_v_blocks_table_rows_cells" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"cell" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "payload"."_cases_v_blocks_table_rows" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_uuid" varchar
  );
  
  CREATE TABLE "payload"."_cases_v_blocks_table" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "payload"."_cases_v_blocks_strong" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"text" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "payload"."_cases_v_version_sections" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"heading" "payload"."enum__cases_v_version_sections_heading",
  	"_uuid" varchar
  );
  
  CREATE TABLE "payload"."_cases_v_version_results_head" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"cell" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "payload"."_cases_v_version_results_rows_cells" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"cell" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "payload"."_cases_v_version_results_rows" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_uuid" varchar
  );
  
  CREATE TABLE "payload"."_cases_v_version_faq" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"question" varchar,
  	"answer" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "payload"."_cases_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_number" numeric,
  	"version_reading_minutes" numeric DEFAULT 4,
  	"version_title" varchar,
  	"version_slug" varchar,
  	"version_category" "payload"."enum__cases_v_version_category",
  	"version_summary" varchar,
  	"version_meta_title" varchar,
  	"version_meta_description" varchar,
  	"version_meta_image_id" integer,
  	"version_meta_keywords" varchar,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "payload"."enum__cases_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean
  );
  
  CREATE TABLE "payload"."_cases_v_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"cases_id" integer
  );
  
  CREATE TABLE "payload"."payload_kv" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"key" varchar NOT NULL,
  	"data" jsonb NOT NULL
  );
  
  CREATE TABLE "payload"."payload_locked_documents" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"global_slug" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "payload"."payload_locked_documents_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"users_id" integer,
  	"media_id" integer,
  	"articles_id" integer,
  	"cases_id" integer
  );
  
  CREATE TABLE "payload"."payload_preferences" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"key" varchar,
  	"value" jsonb,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "payload"."payload_preferences_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"users_id" integer
  );
  
  CREATE TABLE "payload"."payload_migrations" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"batch" numeric,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  ALTER TABLE "payload"."users_roles" ADD CONSTRAINT "users_roles_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "payload"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."users_sessions" ADD CONSTRAINT "users_sessions_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."articles_faq" ADD CONSTRAINT "articles_faq_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."articles"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."articles_sources" ADD CONSTRAINT "articles_sources_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."articles"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."articles" ADD CONSTRAINT "articles_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "payload"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."articles" ADD CONSTRAINT "articles_meta_image_id_media_id_fk" FOREIGN KEY ("meta_image_id") REFERENCES "payload"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."_articles_v_version_faq" ADD CONSTRAINT "_articles_v_version_faq_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."_articles_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_articles_v_version_sources" ADD CONSTRAINT "_articles_v_version_sources_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."_articles_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_articles_v" ADD CONSTRAINT "_articles_v_parent_id_articles_id_fk" FOREIGN KEY ("parent_id") REFERENCES "payload"."articles"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."_articles_v" ADD CONSTRAINT "_articles_v_version_image_id_media_id_fk" FOREIGN KEY ("version_image_id") REFERENCES "payload"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."_articles_v" ADD CONSTRAINT "_articles_v_version_meta_image_id_media_id_fk" FOREIGN KEY ("version_meta_image_id") REFERENCES "payload"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."cases_kpi" ADD CONSTRAINT "cases_kpi_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."cases"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."cases_blocks_p" ADD CONSTRAINT "cases_blocks_p_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."cases"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."cases_blocks_ul_items" ADD CONSTRAINT "cases_blocks_ul_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."cases_blocks_ul"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."cases_blocks_ul" ADD CONSTRAINT "cases_blocks_ul_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."cases"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."cases_blocks_table_head" ADD CONSTRAINT "cases_blocks_table_head_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."cases_blocks_table"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."cases_blocks_table_rows_cells" ADD CONSTRAINT "cases_blocks_table_rows_cells_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."cases_blocks_table_rows"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."cases_blocks_table_rows" ADD CONSTRAINT "cases_blocks_table_rows_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."cases_blocks_table"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."cases_blocks_table" ADD CONSTRAINT "cases_blocks_table_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."cases"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."cases_blocks_strong" ADD CONSTRAINT "cases_blocks_strong_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."cases"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."cases_sections" ADD CONSTRAINT "cases_sections_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."cases"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."cases_results_head" ADD CONSTRAINT "cases_results_head_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."cases"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."cases_results_rows_cells" ADD CONSTRAINT "cases_results_rows_cells_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."cases_results_rows"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."cases_results_rows" ADD CONSTRAINT "cases_results_rows_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."cases"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."cases_faq" ADD CONSTRAINT "cases_faq_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."cases"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."cases" ADD CONSTRAINT "cases_meta_image_id_media_id_fk" FOREIGN KEY ("meta_image_id") REFERENCES "payload"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."cases_rels" ADD CONSTRAINT "cases_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "payload"."cases"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."cases_rels" ADD CONSTRAINT "cases_rels_cases_fk" FOREIGN KEY ("cases_id") REFERENCES "payload"."cases"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_cases_v_version_kpi" ADD CONSTRAINT "_cases_v_version_kpi_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."_cases_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_cases_v_blocks_p" ADD CONSTRAINT "_cases_v_blocks_p_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."_cases_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_cases_v_blocks_ul_items" ADD CONSTRAINT "_cases_v_blocks_ul_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."_cases_v_blocks_ul"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_cases_v_blocks_ul" ADD CONSTRAINT "_cases_v_blocks_ul_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."_cases_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_cases_v_blocks_table_head" ADD CONSTRAINT "_cases_v_blocks_table_head_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."_cases_v_blocks_table"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_cases_v_blocks_table_rows_cells" ADD CONSTRAINT "_cases_v_blocks_table_rows_cells_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."_cases_v_blocks_table_rows"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_cases_v_blocks_table_rows" ADD CONSTRAINT "_cases_v_blocks_table_rows_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."_cases_v_blocks_table"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_cases_v_blocks_table" ADD CONSTRAINT "_cases_v_blocks_table_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."_cases_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_cases_v_blocks_strong" ADD CONSTRAINT "_cases_v_blocks_strong_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."_cases_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_cases_v_version_sections" ADD CONSTRAINT "_cases_v_version_sections_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."_cases_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_cases_v_version_results_head" ADD CONSTRAINT "_cases_v_version_results_head_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."_cases_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_cases_v_version_results_rows_cells" ADD CONSTRAINT "_cases_v_version_results_rows_cells_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."_cases_v_version_results_rows"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_cases_v_version_results_rows" ADD CONSTRAINT "_cases_v_version_results_rows_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."_cases_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_cases_v_version_faq" ADD CONSTRAINT "_cases_v_version_faq_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."_cases_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_cases_v" ADD CONSTRAINT "_cases_v_parent_id_cases_id_fk" FOREIGN KEY ("parent_id") REFERENCES "payload"."cases"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."_cases_v" ADD CONSTRAINT "_cases_v_version_meta_image_id_media_id_fk" FOREIGN KEY ("version_meta_image_id") REFERENCES "payload"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."_cases_v_rels" ADD CONSTRAINT "_cases_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "payload"."_cases_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_cases_v_rels" ADD CONSTRAINT "_cases_v_rels_cases_fk" FOREIGN KEY ("cases_id") REFERENCES "payload"."cases"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "payload"."payload_locked_documents"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_users_fk" FOREIGN KEY ("users_id") REFERENCES "payload"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_media_fk" FOREIGN KEY ("media_id") REFERENCES "payload"."media"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_articles_fk" FOREIGN KEY ("articles_id") REFERENCES "payload"."articles"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_cases_fk" FOREIGN KEY ("cases_id") REFERENCES "payload"."cases"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."payload_preferences_rels" ADD CONSTRAINT "payload_preferences_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "payload"."payload_preferences"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."payload_preferences_rels" ADD CONSTRAINT "payload_preferences_rels_users_fk" FOREIGN KEY ("users_id") REFERENCES "payload"."users"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "users_roles_order_idx" ON "payload"."users_roles" USING btree ("order");
  CREATE INDEX "users_roles_parent_idx" ON "payload"."users_roles" USING btree ("parent_id");
  CREATE INDEX "users_sessions_order_idx" ON "payload"."users_sessions" USING btree ("_order");
  CREATE INDEX "users_sessions_parent_id_idx" ON "payload"."users_sessions" USING btree ("_parent_id");
  CREATE INDEX "users_updated_at_idx" ON "payload"."users" USING btree ("updated_at");
  CREATE INDEX "users_created_at_idx" ON "payload"."users" USING btree ("created_at");
  CREATE UNIQUE INDEX "users_email_idx" ON "payload"."users" USING btree ("email");
  CREATE INDEX "media_updated_at_idx" ON "payload"."media" USING btree ("updated_at");
  CREATE INDEX "media_created_at_idx" ON "payload"."media" USING btree ("created_at");
  CREATE UNIQUE INDEX "media_filename_idx" ON "payload"."media" USING btree ("filename");
  CREATE INDEX "media_sizes_thumbnail_sizes_thumbnail_filename_idx" ON "payload"."media" USING btree ("sizes_thumbnail_filename");
  CREATE INDEX "media_sizes_card_sizes_card_filename_idx" ON "payload"."media" USING btree ("sizes_card_filename");
  CREATE INDEX "media_sizes_tablet_sizes_tablet_filename_idx" ON "payload"."media" USING btree ("sizes_tablet_filename");
  CREATE INDEX "media_sizes_desktop_sizes_desktop_filename_idx" ON "payload"."media" USING btree ("sizes_desktop_filename");
  CREATE INDEX "articles_faq_order_idx" ON "payload"."articles_faq" USING btree ("_order");
  CREATE INDEX "articles_faq_parent_id_idx" ON "payload"."articles_faq" USING btree ("_parent_id");
  CREATE INDEX "articles_sources_order_idx" ON "payload"."articles_sources" USING btree ("_order");
  CREATE INDEX "articles_sources_parent_id_idx" ON "payload"."articles_sources" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "articles_slug_idx" ON "payload"."articles" USING btree ("slug");
  CREATE INDEX "articles_image_idx" ON "payload"."articles" USING btree ("image_id");
  CREATE INDEX "articles_meta_meta_image_idx" ON "payload"."articles" USING btree ("meta_image_id");
  CREATE INDEX "articles_updated_at_idx" ON "payload"."articles" USING btree ("updated_at");
  CREATE INDEX "articles_created_at_idx" ON "payload"."articles" USING btree ("created_at");
  CREATE INDEX "articles__status_idx" ON "payload"."articles" USING btree ("_status");
  CREATE INDEX "_articles_v_version_faq_order_idx" ON "payload"."_articles_v_version_faq" USING btree ("_order");
  CREATE INDEX "_articles_v_version_faq_parent_id_idx" ON "payload"."_articles_v_version_faq" USING btree ("_parent_id");
  CREATE INDEX "_articles_v_version_sources_order_idx" ON "payload"."_articles_v_version_sources" USING btree ("_order");
  CREATE INDEX "_articles_v_version_sources_parent_id_idx" ON "payload"."_articles_v_version_sources" USING btree ("_parent_id");
  CREATE INDEX "_articles_v_parent_idx" ON "payload"."_articles_v" USING btree ("parent_id");
  CREATE INDEX "_articles_v_version_version_slug_idx" ON "payload"."_articles_v" USING btree ("version_slug");
  CREATE INDEX "_articles_v_version_version_image_idx" ON "payload"."_articles_v" USING btree ("version_image_id");
  CREATE INDEX "_articles_v_version_meta_version_meta_image_idx" ON "payload"."_articles_v" USING btree ("version_meta_image_id");
  CREATE INDEX "_articles_v_version_version_updated_at_idx" ON "payload"."_articles_v" USING btree ("version_updated_at");
  CREATE INDEX "_articles_v_version_version_created_at_idx" ON "payload"."_articles_v" USING btree ("version_created_at");
  CREATE INDEX "_articles_v_version_version__status_idx" ON "payload"."_articles_v" USING btree ("version__status");
  CREATE INDEX "_articles_v_created_at_idx" ON "payload"."_articles_v" USING btree ("created_at");
  CREATE INDEX "_articles_v_updated_at_idx" ON "payload"."_articles_v" USING btree ("updated_at");
  CREATE INDEX "_articles_v_latest_idx" ON "payload"."_articles_v" USING btree ("latest");
  CREATE INDEX "cases_kpi_order_idx" ON "payload"."cases_kpi" USING btree ("_order");
  CREATE INDEX "cases_kpi_parent_id_idx" ON "payload"."cases_kpi" USING btree ("_parent_id");
  CREATE INDEX "cases_blocks_p_order_idx" ON "payload"."cases_blocks_p" USING btree ("_order");
  CREATE INDEX "cases_blocks_p_parent_id_idx" ON "payload"."cases_blocks_p" USING btree ("_parent_id");
  CREATE INDEX "cases_blocks_p_path_idx" ON "payload"."cases_blocks_p" USING btree ("_path");
  CREATE INDEX "cases_blocks_ul_items_order_idx" ON "payload"."cases_blocks_ul_items" USING btree ("_order");
  CREATE INDEX "cases_blocks_ul_items_parent_id_idx" ON "payload"."cases_blocks_ul_items" USING btree ("_parent_id");
  CREATE INDEX "cases_blocks_ul_order_idx" ON "payload"."cases_blocks_ul" USING btree ("_order");
  CREATE INDEX "cases_blocks_ul_parent_id_idx" ON "payload"."cases_blocks_ul" USING btree ("_parent_id");
  CREATE INDEX "cases_blocks_ul_path_idx" ON "payload"."cases_blocks_ul" USING btree ("_path");
  CREATE INDEX "cases_blocks_table_head_order_idx" ON "payload"."cases_blocks_table_head" USING btree ("_order");
  CREATE INDEX "cases_blocks_table_head_parent_id_idx" ON "payload"."cases_blocks_table_head" USING btree ("_parent_id");
  CREATE INDEX "cases_blocks_table_rows_cells_order_idx" ON "payload"."cases_blocks_table_rows_cells" USING btree ("_order");
  CREATE INDEX "cases_blocks_table_rows_cells_parent_id_idx" ON "payload"."cases_blocks_table_rows_cells" USING btree ("_parent_id");
  CREATE INDEX "cases_blocks_table_rows_order_idx" ON "payload"."cases_blocks_table_rows" USING btree ("_order");
  CREATE INDEX "cases_blocks_table_rows_parent_id_idx" ON "payload"."cases_blocks_table_rows" USING btree ("_parent_id");
  CREATE INDEX "cases_blocks_table_order_idx" ON "payload"."cases_blocks_table" USING btree ("_order");
  CREATE INDEX "cases_blocks_table_parent_id_idx" ON "payload"."cases_blocks_table" USING btree ("_parent_id");
  CREATE INDEX "cases_blocks_table_path_idx" ON "payload"."cases_blocks_table" USING btree ("_path");
  CREATE INDEX "cases_blocks_strong_order_idx" ON "payload"."cases_blocks_strong" USING btree ("_order");
  CREATE INDEX "cases_blocks_strong_parent_id_idx" ON "payload"."cases_blocks_strong" USING btree ("_parent_id");
  CREATE INDEX "cases_blocks_strong_path_idx" ON "payload"."cases_blocks_strong" USING btree ("_path");
  CREATE INDEX "cases_sections_order_idx" ON "payload"."cases_sections" USING btree ("_order");
  CREATE INDEX "cases_sections_parent_id_idx" ON "payload"."cases_sections" USING btree ("_parent_id");
  CREATE INDEX "cases_results_head_order_idx" ON "payload"."cases_results_head" USING btree ("_order");
  CREATE INDEX "cases_results_head_parent_id_idx" ON "payload"."cases_results_head" USING btree ("_parent_id");
  CREATE INDEX "cases_results_rows_cells_order_idx" ON "payload"."cases_results_rows_cells" USING btree ("_order");
  CREATE INDEX "cases_results_rows_cells_parent_id_idx" ON "payload"."cases_results_rows_cells" USING btree ("_parent_id");
  CREATE INDEX "cases_results_rows_order_idx" ON "payload"."cases_results_rows" USING btree ("_order");
  CREATE INDEX "cases_results_rows_parent_id_idx" ON "payload"."cases_results_rows" USING btree ("_parent_id");
  CREATE INDEX "cases_faq_order_idx" ON "payload"."cases_faq" USING btree ("_order");
  CREATE INDEX "cases_faq_parent_id_idx" ON "payload"."cases_faq" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "cases_number_idx" ON "payload"."cases" USING btree ("number");
  CREATE UNIQUE INDEX "cases_slug_idx" ON "payload"."cases" USING btree ("slug");
  CREATE INDEX "cases_meta_meta_image_idx" ON "payload"."cases" USING btree ("meta_image_id");
  CREATE INDEX "cases_updated_at_idx" ON "payload"."cases" USING btree ("updated_at");
  CREATE INDEX "cases_created_at_idx" ON "payload"."cases" USING btree ("created_at");
  CREATE INDEX "cases__status_idx" ON "payload"."cases" USING btree ("_status");
  CREATE INDEX "cases_rels_order_idx" ON "payload"."cases_rels" USING btree ("order");
  CREATE INDEX "cases_rels_parent_idx" ON "payload"."cases_rels" USING btree ("parent_id");
  CREATE INDEX "cases_rels_path_idx" ON "payload"."cases_rels" USING btree ("path");
  CREATE INDEX "cases_rels_cases_id_idx" ON "payload"."cases_rels" USING btree ("cases_id");
  CREATE INDEX "_cases_v_version_kpi_order_idx" ON "payload"."_cases_v_version_kpi" USING btree ("_order");
  CREATE INDEX "_cases_v_version_kpi_parent_id_idx" ON "payload"."_cases_v_version_kpi" USING btree ("_parent_id");
  CREATE INDEX "_cases_v_blocks_p_order_idx" ON "payload"."_cases_v_blocks_p" USING btree ("_order");
  CREATE INDEX "_cases_v_blocks_p_parent_id_idx" ON "payload"."_cases_v_blocks_p" USING btree ("_parent_id");
  CREATE INDEX "_cases_v_blocks_p_path_idx" ON "payload"."_cases_v_blocks_p" USING btree ("_path");
  CREATE INDEX "_cases_v_blocks_ul_items_order_idx" ON "payload"."_cases_v_blocks_ul_items" USING btree ("_order");
  CREATE INDEX "_cases_v_blocks_ul_items_parent_id_idx" ON "payload"."_cases_v_blocks_ul_items" USING btree ("_parent_id");
  CREATE INDEX "_cases_v_blocks_ul_order_idx" ON "payload"."_cases_v_blocks_ul" USING btree ("_order");
  CREATE INDEX "_cases_v_blocks_ul_parent_id_idx" ON "payload"."_cases_v_blocks_ul" USING btree ("_parent_id");
  CREATE INDEX "_cases_v_blocks_ul_path_idx" ON "payload"."_cases_v_blocks_ul" USING btree ("_path");
  CREATE INDEX "_cases_v_blocks_table_head_order_idx" ON "payload"."_cases_v_blocks_table_head" USING btree ("_order");
  CREATE INDEX "_cases_v_blocks_table_head_parent_id_idx" ON "payload"."_cases_v_blocks_table_head" USING btree ("_parent_id");
  CREATE INDEX "_cases_v_blocks_table_rows_cells_order_idx" ON "payload"."_cases_v_blocks_table_rows_cells" USING btree ("_order");
  CREATE INDEX "_cases_v_blocks_table_rows_cells_parent_id_idx" ON "payload"."_cases_v_blocks_table_rows_cells" USING btree ("_parent_id");
  CREATE INDEX "_cases_v_blocks_table_rows_order_idx" ON "payload"."_cases_v_blocks_table_rows" USING btree ("_order");
  CREATE INDEX "_cases_v_blocks_table_rows_parent_id_idx" ON "payload"."_cases_v_blocks_table_rows" USING btree ("_parent_id");
  CREATE INDEX "_cases_v_blocks_table_order_idx" ON "payload"."_cases_v_blocks_table" USING btree ("_order");
  CREATE INDEX "_cases_v_blocks_table_parent_id_idx" ON "payload"."_cases_v_blocks_table" USING btree ("_parent_id");
  CREATE INDEX "_cases_v_blocks_table_path_idx" ON "payload"."_cases_v_blocks_table" USING btree ("_path");
  CREATE INDEX "_cases_v_blocks_strong_order_idx" ON "payload"."_cases_v_blocks_strong" USING btree ("_order");
  CREATE INDEX "_cases_v_blocks_strong_parent_id_idx" ON "payload"."_cases_v_blocks_strong" USING btree ("_parent_id");
  CREATE INDEX "_cases_v_blocks_strong_path_idx" ON "payload"."_cases_v_blocks_strong" USING btree ("_path");
  CREATE INDEX "_cases_v_version_sections_order_idx" ON "payload"."_cases_v_version_sections" USING btree ("_order");
  CREATE INDEX "_cases_v_version_sections_parent_id_idx" ON "payload"."_cases_v_version_sections" USING btree ("_parent_id");
  CREATE INDEX "_cases_v_version_results_head_order_idx" ON "payload"."_cases_v_version_results_head" USING btree ("_order");
  CREATE INDEX "_cases_v_version_results_head_parent_id_idx" ON "payload"."_cases_v_version_results_head" USING btree ("_parent_id");
  CREATE INDEX "_cases_v_version_results_rows_cells_order_idx" ON "payload"."_cases_v_version_results_rows_cells" USING btree ("_order");
  CREATE INDEX "_cases_v_version_results_rows_cells_parent_id_idx" ON "payload"."_cases_v_version_results_rows_cells" USING btree ("_parent_id");
  CREATE INDEX "_cases_v_version_results_rows_order_idx" ON "payload"."_cases_v_version_results_rows" USING btree ("_order");
  CREATE INDEX "_cases_v_version_results_rows_parent_id_idx" ON "payload"."_cases_v_version_results_rows" USING btree ("_parent_id");
  CREATE INDEX "_cases_v_version_faq_order_idx" ON "payload"."_cases_v_version_faq" USING btree ("_order");
  CREATE INDEX "_cases_v_version_faq_parent_id_idx" ON "payload"."_cases_v_version_faq" USING btree ("_parent_id");
  CREATE INDEX "_cases_v_parent_idx" ON "payload"."_cases_v" USING btree ("parent_id");
  CREATE INDEX "_cases_v_version_version_number_idx" ON "payload"."_cases_v" USING btree ("version_number");
  CREATE INDEX "_cases_v_version_version_slug_idx" ON "payload"."_cases_v" USING btree ("version_slug");
  CREATE INDEX "_cases_v_version_meta_version_meta_image_idx" ON "payload"."_cases_v" USING btree ("version_meta_image_id");
  CREATE INDEX "_cases_v_version_version_updated_at_idx" ON "payload"."_cases_v" USING btree ("version_updated_at");
  CREATE INDEX "_cases_v_version_version_created_at_idx" ON "payload"."_cases_v" USING btree ("version_created_at");
  CREATE INDEX "_cases_v_version_version__status_idx" ON "payload"."_cases_v" USING btree ("version__status");
  CREATE INDEX "_cases_v_created_at_idx" ON "payload"."_cases_v" USING btree ("created_at");
  CREATE INDEX "_cases_v_updated_at_idx" ON "payload"."_cases_v" USING btree ("updated_at");
  CREATE INDEX "_cases_v_latest_idx" ON "payload"."_cases_v" USING btree ("latest");
  CREATE INDEX "_cases_v_rels_order_idx" ON "payload"."_cases_v_rels" USING btree ("order");
  CREATE INDEX "_cases_v_rels_parent_idx" ON "payload"."_cases_v_rels" USING btree ("parent_id");
  CREATE INDEX "_cases_v_rels_path_idx" ON "payload"."_cases_v_rels" USING btree ("path");
  CREATE INDEX "_cases_v_rels_cases_id_idx" ON "payload"."_cases_v_rels" USING btree ("cases_id");
  CREATE UNIQUE INDEX "payload_kv_key_idx" ON "payload"."payload_kv" USING btree ("key");
  CREATE INDEX "payload_locked_documents_global_slug_idx" ON "payload"."payload_locked_documents" USING btree ("global_slug");
  CREATE INDEX "payload_locked_documents_updated_at_idx" ON "payload"."payload_locked_documents" USING btree ("updated_at");
  CREATE INDEX "payload_locked_documents_created_at_idx" ON "payload"."payload_locked_documents" USING btree ("created_at");
  CREATE INDEX "payload_locked_documents_rels_order_idx" ON "payload"."payload_locked_documents_rels" USING btree ("order");
  CREATE INDEX "payload_locked_documents_rels_parent_idx" ON "payload"."payload_locked_documents_rels" USING btree ("parent_id");
  CREATE INDEX "payload_locked_documents_rels_path_idx" ON "payload"."payload_locked_documents_rels" USING btree ("path");
  CREATE INDEX "payload_locked_documents_rels_users_id_idx" ON "payload"."payload_locked_documents_rels" USING btree ("users_id");
  CREATE INDEX "payload_locked_documents_rels_media_id_idx" ON "payload"."payload_locked_documents_rels" USING btree ("media_id");
  CREATE INDEX "payload_locked_documents_rels_articles_id_idx" ON "payload"."payload_locked_documents_rels" USING btree ("articles_id");
  CREATE INDEX "payload_locked_documents_rels_cases_id_idx" ON "payload"."payload_locked_documents_rels" USING btree ("cases_id");
  CREATE INDEX "payload_preferences_key_idx" ON "payload"."payload_preferences" USING btree ("key");
  CREATE INDEX "payload_preferences_updated_at_idx" ON "payload"."payload_preferences" USING btree ("updated_at");
  CREATE INDEX "payload_preferences_created_at_idx" ON "payload"."payload_preferences" USING btree ("created_at");
  CREATE INDEX "payload_preferences_rels_order_idx" ON "payload"."payload_preferences_rels" USING btree ("order");
  CREATE INDEX "payload_preferences_rels_parent_idx" ON "payload"."payload_preferences_rels" USING btree ("parent_id");
  CREATE INDEX "payload_preferences_rels_path_idx" ON "payload"."payload_preferences_rels" USING btree ("path");
  CREATE INDEX "payload_preferences_rels_users_id_idx" ON "payload"."payload_preferences_rels" USING btree ("users_id");
  CREATE INDEX "payload_migrations_updated_at_idx" ON "payload"."payload_migrations" USING btree ("updated_at");
  CREATE INDEX "payload_migrations_created_at_idx" ON "payload"."payload_migrations" USING btree ("created_at");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "payload"."users_roles" CASCADE;
  DROP TABLE "payload"."users_sessions" CASCADE;
  DROP TABLE "payload"."users" CASCADE;
  DROP TABLE "payload"."media" CASCADE;
  DROP TABLE "payload"."articles_faq" CASCADE;
  DROP TABLE "payload"."articles_sources" CASCADE;
  DROP TABLE "payload"."articles" CASCADE;
  DROP TABLE "payload"."_articles_v_version_faq" CASCADE;
  DROP TABLE "payload"."_articles_v_version_sources" CASCADE;
  DROP TABLE "payload"."_articles_v" CASCADE;
  DROP TABLE "payload"."cases_kpi" CASCADE;
  DROP TABLE "payload"."cases_blocks_p" CASCADE;
  DROP TABLE "payload"."cases_blocks_ul_items" CASCADE;
  DROP TABLE "payload"."cases_blocks_ul" CASCADE;
  DROP TABLE "payload"."cases_blocks_table_head" CASCADE;
  DROP TABLE "payload"."cases_blocks_table_rows_cells" CASCADE;
  DROP TABLE "payload"."cases_blocks_table_rows" CASCADE;
  DROP TABLE "payload"."cases_blocks_table" CASCADE;
  DROP TABLE "payload"."cases_blocks_strong" CASCADE;
  DROP TABLE "payload"."cases_sections" CASCADE;
  DROP TABLE "payload"."cases_results_head" CASCADE;
  DROP TABLE "payload"."cases_results_rows_cells" CASCADE;
  DROP TABLE "payload"."cases_results_rows" CASCADE;
  DROP TABLE "payload"."cases_faq" CASCADE;
  DROP TABLE "payload"."cases" CASCADE;
  DROP TABLE "payload"."cases_rels" CASCADE;
  DROP TABLE "payload"."_cases_v_version_kpi" CASCADE;
  DROP TABLE "payload"."_cases_v_blocks_p" CASCADE;
  DROP TABLE "payload"."_cases_v_blocks_ul_items" CASCADE;
  DROP TABLE "payload"."_cases_v_blocks_ul" CASCADE;
  DROP TABLE "payload"."_cases_v_blocks_table_head" CASCADE;
  DROP TABLE "payload"."_cases_v_blocks_table_rows_cells" CASCADE;
  DROP TABLE "payload"."_cases_v_blocks_table_rows" CASCADE;
  DROP TABLE "payload"."_cases_v_blocks_table" CASCADE;
  DROP TABLE "payload"."_cases_v_blocks_strong" CASCADE;
  DROP TABLE "payload"."_cases_v_version_sections" CASCADE;
  DROP TABLE "payload"."_cases_v_version_results_head" CASCADE;
  DROP TABLE "payload"."_cases_v_version_results_rows_cells" CASCADE;
  DROP TABLE "payload"."_cases_v_version_results_rows" CASCADE;
  DROP TABLE "payload"."_cases_v_version_faq" CASCADE;
  DROP TABLE "payload"."_cases_v" CASCADE;
  DROP TABLE "payload"."_cases_v_rels" CASCADE;
  DROP TABLE "payload"."payload_kv" CASCADE;
  DROP TABLE "payload"."payload_locked_documents" CASCADE;
  DROP TABLE "payload"."payload_locked_documents_rels" CASCADE;
  DROP TABLE "payload"."payload_preferences" CASCADE;
  DROP TABLE "payload"."payload_preferences_rels" CASCADE;
  DROP TABLE "payload"."payload_migrations" CASCADE;
  DROP TYPE "payload"."enum_users_roles";
  DROP TYPE "payload"."enum_articles_status";
  DROP TYPE "payload"."enum__articles_v_version_status";
  DROP TYPE "payload"."enum_cases_sections_heading";
  DROP TYPE "payload"."enum_cases_category";
  DROP TYPE "payload"."enum_cases_status";
  DROP TYPE "payload"."enum__cases_v_version_sections_heading";
  DROP TYPE "payload"."enum__cases_v_version_category";
  DROP TYPE "payload"."enum__cases_v_version_status";`)
}
