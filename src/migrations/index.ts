import * as migration_20261206_194455_initial from './20261206_194455_initial';
import * as migration_20261206_201016_media_blur_preview from './20261206_201016_media_blur_preview';
import * as migration_20261206_204623_events_and_stories_pages from './20261206_204623_events_and_stories_pages';
import * as migration_20261206_231315_application_flow_and_exports from './20261206_231315_application_flow_and_exports';
import * as migration_20261206_232452_legal_pages from './20261206_232452_legal_pages';
import * as migration_20261206_233906_brand_files from './20261206_233906_brand_files';
import * as migration_20261209_071252_page_seo_tabs from './20261209_071252_page_seo_tabs';
import * as migration_20261209_080134_hero_headlines_optional from './20261209_080134_hero_headlines_optional';
import * as migration_20261209_080751_hero_subheads_optional from './20261209_080751_hero_subheads_optional';
import * as migration_20261210_214112_home_promo_banner from './20261210_214112_home_promo_banner';
import * as migration_20261210_215035_page_promo_banners from './20261210_215035_page_promo_banners';
import * as migration_20261212_095523_promo_banner_layout from './20261212_095523_promo_banner_layout';
import * as migration_20261212_100859_home_hero_mode from './20261212_100859_home_hero_mode';
import * as migration_20261216_093418_vercel_blob_storage from './20261216_093418_vercel_blob_storage';
import * as migration_20261216_153344_activity_log from './20261216_153344_activity_log';

export const migrations = [
  {
    up: migration_20261206_194455_initial.up,
    down: migration_20261206_194455_initial.down,
    name: '20261206_194455_initial',
  },
  {
    up: migration_20261206_201016_media_blur_preview.up,
    down: migration_20261206_201016_media_blur_preview.down,
    name: '20261206_201016_media_blur_preview',
  },
  {
    up: migration_20261206_204623_events_and_stories_pages.up,
    down: migration_20261206_204623_events_and_stories_pages.down,
    name: '20261206_204623_events_and_stories_pages',
  },
  {
    up: migration_20261206_231315_application_flow_and_exports.up,
    down: migration_20261206_231315_application_flow_and_exports.down,
    name: '20261206_231315_application_flow_and_exports',
  },
  {
    up: migration_20261206_232452_legal_pages.up,
    down: migration_20261206_232452_legal_pages.down,
    name: '20261206_232452_legal_pages',
  },
  {
    up: migration_20261206_233906_brand_files.up,
    down: migration_20261206_233906_brand_files.down,
    name: '20261206_233906_brand_files',
  },
  {
    up: migration_20261209_071252_page_seo_tabs.up,
    down: migration_20261209_071252_page_seo_tabs.down,
    name: '20261209_071252_page_seo_tabs',
  },
  {
    up: migration_20261209_080134_hero_headlines_optional.up,
    down: migration_20261209_080134_hero_headlines_optional.down,
    name: '20261209_080134_hero_headlines_optional',
  },
  {
    up: migration_20261209_080751_hero_subheads_optional.up,
    down: migration_20261209_080751_hero_subheads_optional.down,
    name: '20261209_080751_hero_subheads_optional',
  },
  {
    up: migration_20261210_214112_home_promo_banner.up,
    down: migration_20261210_214112_home_promo_banner.down,
    name: '20261210_214112_home_promo_banner',
  },
  {
    up: migration_20261210_215035_page_promo_banners.up,
    down: migration_20261210_215035_page_promo_banners.down,
    name: '20261210_215035_page_promo_banners',
  },
  {
    up: migration_20261212_095523_promo_banner_layout.up,
    down: migration_20261212_095523_promo_banner_layout.down,
    name: '20261212_095523_promo_banner_layout',
  },
  {
    up: migration_20261212_100859_home_hero_mode.up,
    down: migration_20261212_100859_home_hero_mode.down,
    name: '20261212_100859_home_hero_mode',
  },
  {
    up: migration_20261216_093418_vercel_blob_storage.up,
    down: migration_20261216_093418_vercel_blob_storage.down,
    name: '20261216_093418_vercel_blob_storage',
  },
  {
    up: migration_20261216_153344_activity_log.up,
    down: migration_20261216_153344_activity_log.down,
    name: '20261216_153344_activity_log'
  },
];
