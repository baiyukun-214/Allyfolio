import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';

const SITE = 'https://allyfolio.com';
const DPA_EN = `${SITE}/dpa`;
const AVV_DE = `${SITE}/de/avv`;
const dpaLinks = [
  { lang: 'en', url: DPA_EN },
  { lang: 'de', url: AVV_DE },
  { lang: 'x-default', url: DPA_EN },
];
const DE_ONLY = new Set([
  `${SITE}/de/fuer-agenturen`,
  `${SITE}/de/bfsg-check`,
  `${SITE}/de/shopware-barrierefreiheit`,
  `${SITE}/de/shopify-bfsg`,
  `${SITE}/de/accessibe-alternative`,
]);

export default defineConfig({
  site: SITE,
  output: 'static',
  trailingSlash: 'never',
  build: { format: 'file' }, // clean URLs: /pricing -> pricing.html (Cloudflare Pages serves without .html)
  // /de/dpa is not a page; keep the typo URL pointing at the canonical German AVV.
  redirects: { '/de/dpa': '/de/avv' },
  integrations: [sitemap({
    // EN + DE only: /zh pages stay online but are noindex and unlisted.
    filter: (page) => !/\/(404|waitlist-check-email|waitlist-error|de\/dpa)\/?$/.test(page) && !/^https:\/\/allyfolio\.com\/zh(\/|$)/.test(page),
    i18n: { defaultLocale: 'en', locales: { en: 'en', de: 'de' } },
    // x-default → English, on every EN/DE pair. /dpa and /de/avv use different slugs, so pair them by hand.
    serialize: (item) => {
      const url = item.url.replace(/\/$/, '');
      if (url === DPA_EN || url === AVV_DE) {
        item.links = dpaLinks;
        return item;
      }
      if (DE_ONLY.has(url)) {
        item.links = [{ lang: 'de', url }, { lang: 'x-default', url }];
        return item;
      }
      if (item.links?.length > 1) {
        const en = item.links.find((x) => x.lang === 'en');
        if (en && !item.links.some((x) => x.lang === 'x-default')) item.links = [...item.links, { lang: 'x-default', url: en.url }];
      } else delete item.links;
      return item;
    },
  })],
  vite: { plugins: [tailwindcss()] },
});
