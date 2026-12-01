// Production defaults: the dashboard and API live on app.allyfolio.com. Override with PUBLIC_APP_URL / PUBLIC_API_BASE at build
// time (an explicitly empty PUBLIC_API_BASE means same origin). `astro dev` defaults to the local app on :8787.
const PROD_APP = 'https://app.allyfolio.com';
const DEV_APP = 'http://localhost:8787';
const fallback = import.meta.env.PROD ? PROD_APP : DEV_APP;
// Base URL of the Allyfolio API (/api/scan, /api/waitlist).
export const API_BASE: string = (import.meta.env.PUBLIC_API_BASE ?? fallback).replace(/\/$/, '');
// Paid signup from the marketing site (defaults match live billing: plans are for sale):
// - Default / production: APP_LIVE and CHECKOUT_LIVE are both true unless a flag is explicitly set to "false".
//   Pricing and free-scan CTAs go to app signup with ?plan= / ?site=.
// - Temporarily hide paid checkout (accounts stay open): PUBLIC_CHECKOUT_ENABLED=false.
// - Pre-launch waitlist mode: PUBLIC_APP_LIVE=false (header log-in/sign-up stay; plan buttons go to the waitlist).
export const APP_LIVE: boolean = import.meta.env.PUBLIC_APP_LIVE !== 'false';
export const CHECKOUT_LIVE: boolean = APP_LIVE && import.meta.env.PUBLIC_CHECKOUT_ENABLED !== 'false';
// Dashboard (app) URL for Log in / Sign up / Dashboard links.
export const APP_URL: string = (import.meta.env.PUBLIC_APP_URL ?? fallback).replace(/\/$/, '');
export const appLink = (path: '/login' | '/signup' | '/app', lang: string) => `${APP_URL}${path}?lang=${encodeURIComponent(lang)}`;
