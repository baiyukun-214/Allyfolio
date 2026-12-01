#!/usr/bin/env node
// After `astro build`: verifies EN/DE Log in + Sign up links, plan CTAs, free-scan CTAs and status copy
// across all three launch modes:
//   1) Pre-launch: PUBLIC_APP_LIVE=false
//   2) Open sign-up, checkout closed: PUBLIC_CHECKOUT_ENABLED=false (and PUBLIC_APP_LIVE!=false)
//   3) Open sign-up + checkout open (default): PUBLIC_APP_LIVE!=false && PUBLIC_CHECKOUT_ENABLED!=false
import { readFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..', 'dist');
const live = process.env.PUBLIC_APP_LIVE !== 'false';
const checkout = live && process.env.PUBLIC_CHECKOUT_ENABLED !== 'false';
const files = {
  enHome: 'index.html',
  enPricing: 'pricing.html',
  enScan: 'free-scan.html',
  deHome: 'de.html',
  dePricing: 'de/pricing.html',
  deScan: 'de/free-scan.html',
};
const fail = (msg) => { console.error(msg); process.exit(1); };
for (const [label, rel] of Object.entries(files)) {
  const p = resolve(root, rel);
  if (!existsSync(p)) fail(`missing ${label} (${rel}) — run astro build first`);
  const html = readFileSync(p, 'utf8');
  const lang = label.startsWith('de') ? 'de' : 'en';
  if (!html.includes(`/login?lang=${lang}`)) fail(`${label}: missing Log in link for lang=${lang}`);
  if (!html.includes(`/signup?lang=${lang}`)) fail(`${label}: missing Sign up link for lang=${lang}`);
  if (html.includes('127.0.0.1:8787') || html.includes('localhost:8787')) fail(`${label}: must not contain the local app URL`);
  const status = lang === 'de' ? 'Bezahlte Tarife sind noch nicht verfügbar' : 'Paid plans are not yet available';

  if (checkout) {
    if (html.includes(status)) fail(`${label}: must not show paid-plans-not-available status when checkout is live`);
    if (html.includes('/#waitlist') || html.includes('/de#waitlist')) fail(`${label}: must not link to #waitlist when live`);
    if (label.endsWith('Pricing')) {
      for (const plan of ['starter', 'business', 'agency', 'oneoff']) {
        if (!html.includes(`/signup?lang=${lang}&amp;plan=${plan}`) && !html.includes(`/signup?lang=${lang}&plan=${plan}`)) {
          fail(`${label}: missing plan=${plan} signup link`);
        }
      }
    }
    if (label.endsWith('Scan')) {
      const expected = lang === 'de' ? 'wöchentlich' : 'weekly';
      if (!html.includes(expected)) fail(`${label}: missing weekly monitoring CTA when checkout is live`);
    }
  } else if (live) {
    if (!label.endsWith('Scan') && !html.includes(status)) fail(`${label}: missing paid-plans-not-available status`);
    if (html.includes('/#waitlist') || html.includes('/de#waitlist')) fail(`${label}: must not link to #waitlist when sign-up is live`);
    if (/\/signup\?[^"]*plan=/.test(html)) fail(`${label}: must not carry ?plan= to checkout when checkout is closed`);
    if (label.endsWith('Scan')) {
      const forbidden = lang === 'de' ? 'wöchentlich überwachen' : 'Monitor {host} weekly';
      if (html.includes(forbidden)) fail(`${label}: must not promise weekly monitoring when checkout is closed`);
      const expected = lang === 'de' ? 'zum Konto hinzufügen' : 'to your account';
      if (!html.includes(expected)) fail(`${label}: missing honest save-to-account CTA`);
    }
  } else {
    if (!label.endsWith('Scan') && !html.includes(status)) fail(`${label}: missing paid-plans-not-available status`);
    if (label.endsWith('Pricing')) {
      if (!html.includes('/#waitlist') && !html.includes('/de#waitlist')) fail(`${label}: plan buttons should still point at the waitlist`);
      if (/\/signup\?[^"]*plan=/.test(html)) fail(`${label}: plan buttons must not open signup checkout carry`);
    }
    if (label.endsWith('Scan')) {
      const forbidden = lang === 'de' ? 'wöchentlich überwachen' : 'Monitor {host} weekly';
      if (html.includes(forbidden)) fail(`${label}: must not promise weekly monitoring in pre-launch mode`);
      if (!html.includes('#waitlist')) fail(`${label}: free-scan CTA should point at waitlist in pre-launch mode`);
    }
  }
}
// Home hero should send people to sign up (not only the waitlist).
const enHome = readFileSync(resolve(root, files.enHome), 'utf8');
if (!/\/signup\?lang=en/.test(enHome)) fail('enHome: missing signup CTA');
console.log(`auth-cta-check (${checkout ? 'checkout-live' : live ? 'signup-open/checkout-closed' : 'pre-launch'}): EN/DE login/signup, pricing and free-scan CTAs verified; no local app URL`);
