import type { Locale } from './index';
const DEQUE = 'https://www.deque.com/automated-accessibility-testing-coverage/';
const MAIL = '<a href="mailto:hello@allyfolio.com">hello@allyfolio.com</a>';
export interface ProsePage { eyebrow: 'legal' | 'about'; title: string; description: string; html: string }
type Pages = Record<'about' | 'privacy' | 'imprint' | 'statement' | 'terms' | 'dpa' | 'refund' | 'bot', ProsePage>;
const PADDLE_TERMS = 'https://www.paddle.com/legal/checkout-buyer-terms';
const PADDLE_NET = 'https://www.paddle.net/';
// Crawler identity page (/bot, /de/bot). Numbers mirror app/src/config.ts (SCAN_CONCURRENCY=2, SCAN_PAGE_DELAY_MS=1000, SCAN_TIMEOUT_MS=30000, FREE_SCAN_PER_IP_PER_HOUR=5, FREE_SCAN_CACHE_MINUTES=15) and app/src/lib/plans.ts; keep them in sync.
const ROBOTS_SNIPPET = '<pre style="white-space:pre-wrap;overflow-wrap:anywhere"><code>User-agent: AllyfolioBot\nAllow: /</code></pre>';
const BOT_EN: ProsePage = { eyebrow: 'about', title: 'About AllyfolioBot', description: 'AllyfolioBot is the scanner behind Allyfolio’s automated accessibility monitoring for the EU EAA and the German BFSG: what it does, when it visits a site, how politely it crawls and how to allow it in robots.txt.', html: `
<p><strong>AllyfolioBot</strong> is Allyfolio’s own scanner. It runs automated accessibility checks (axe-core rules, mapped to WCAG success criteria) for Allyfolio’s monitoring service, which helps EU businesses and web agencies prepare for the European Accessibility Act (EAA) and its German implementation, the BFSG. Automated testing finds only part of all accessibility issues; the results support, and do not replace, a manual review.</p>
<h2>How to recognise it</h2>
<p>AllyfolioBot sends this user agent:</p>
<pre style="white-space:pre-wrap;overflow-wrap:anywhere"><code>Mozilla/5.0 AllyfolioBot/0.1 (+https://allyfolio.com/bot)</code></pre>
<p>It loads pages in a headless Chromium browser, like a visitor would: the HTML document plus the scripts, style sheets, fonts, images and data requests the page needs. It does not submit forms, log in, download files or follow links to other domains.</p>
<h2>When it visits a site</h2>
<ul>
<li><strong>Monitoring (multi-page crawls):</strong> scheduled weekly or daily monitoring, and scans started from the dashboard, run only on sites whose owner has verified ownership in Allyfolio, either with a DNS TXT record or with an HTML meta tag on the home page. A crawl covers at most 100, 500 or 1,000 pages, depending on the plan.</li>
<li><strong>Free one-off check (single page):</strong> anyone can ask for a free check of one address on allyfolio.com. AllyfolioBot then loads that single page once, on demand. It does not follow links, crawl the rest of the site or come back on a schedule. Each visitor can start at most 5 free checks per hour, and a repeat request for the same address within 15 minutes normally reuses the earlier result instead of loading the page again.</li>
</ul>
<h2>How politely it crawls</h2>
<ul>
<li><strong>Low concurrency:</strong> at most 2 pages are loaded at the same time, across all scans.</li>
<li><strong>Request spacing:</strong> during a crawl, it pauses for 1 second after each batch of pages before it loads the next.</li>
<li><strong>Timeouts:</strong> a page that does not load within 30 seconds is skipped and reported as not loaded.</li>
<li><strong>Scope:</strong> it only crawls the verified host, skips files (PDFs, images, documents) and URLs with very long query strings.</li>
</ul>
<h2>robots.txt</h2>
<p>For crawls, AllyfolioBot reads <code>/robots.txt</code>. If there is a group for <code>AllyfolioBot</code>, it follows that group; otherwise it follows the <code>*</code> group. The most specific (longest) rule wins, and Allow wins a tie. The start page of a verified site is always scanned. AllyfolioBot does not currently read <code>Crawl-delay</code>; it always uses the spacing above. The free one-off check of a single page is started by a person and does not consult robots.txt.</p>
<p>To let AllyfolioBot check every page of your site, add these lines to your robots.txt:</p>
${ROBOTS_SNIPPET}
<p>For each scan, the Allyfolio dashboard shows how many pages robots.txt kept out of the scan, with examples, so you can see what was not checked.</p>
<h2>Contact and appeals</h2>
<p>If AllyfolioBot causes problems on your site, or you think a site was scanned without the owner’s permission, write to ${MAIL} with the domain concerned and, if possible, the time of the visit. We will look into it and reply.</p>
`};
const BOT_DE: ProsePage = { eyebrow: 'about', title: 'Über AllyfolioBot', description: 'AllyfolioBot ist der Scanner hinter dem automatisierten Barrierefreiheits-Monitoring von Allyfolio für den EU-EAA und das BFSG: was er tut, wann er eine Website besucht, wie rücksichtsvoll er crawlt und wie Sie ihn in der robots.txt zulassen.', html: `
<p><strong>AllyfolioBot</strong> ist der eigene Scanner von Allyfolio. Er führt automatisierte Barrierefreiheitsprüfungen (axe-core-Regeln, den WCAG-Erfolgskriterien zugeordnet) für den Monitoring-Dienst von Allyfolio aus, der Unternehmen und Webagenturen in der EU bei der Vorbereitung auf den European Accessibility Act (EAA) und seine deutsche Umsetzung, das BFSG, unterstützt. Automatisierte Tests finden nur einen Teil aller Barrieren; die Ergebnisse unterstützen eine manuelle Prüfung und ersetzen sie nicht.</p>
<h2>So erkennen Sie ihn</h2>
<p>AllyfolioBot sendet diesen User-Agent:</p>
<pre style="white-space:pre-wrap;overflow-wrap:anywhere"><code>Mozilla/5.0 AllyfolioBot/0.1 (+https://allyfolio.com/bot)</code></pre>
<p>Er lädt Seiten in einem Headless-Chromium-Browser, so wie ein Besucher: das HTML-Dokument sowie die Skripte, Stylesheets, Schriften, Bilder und Datenabfragen, die die Seite benötigt. Er sendet keine Formulare ab, meldet sich nirgends an, lädt keine Dateien herunter und folgt keinen Links auf andere Domains.</p>
<h2>Wann er eine Website besucht</h2>
<ul>
<li><strong>Monitoring (Prüfung mehrerer Seiten):</strong> Das geplante wöchentliche oder tägliche Monitoring und im Dashboard gestartete Prüfungen laufen nur für Websites, deren Inhaber die Inhaberschaft in Allyfolio nachgewiesen hat, entweder per DNS-TXT-Eintrag oder per HTML-Meta-Tag auf der Startseite. Eine Prüfung umfasst je nach Tarif höchstens 100, 500 oder 1.000 Seiten.</li>
<li><strong>Kostenloser Einzelcheck (eine Seite):</strong> Auf allyfolio.com kann jeder einen kostenlosen Check einer einzelnen Adresse anfordern. AllyfolioBot lädt dann genau diese eine Seite einmal, auf Anfrage. Er folgt keinen Links, crawlt nicht den Rest der Website und kommt nicht nach Zeitplan wieder. Pro Besucher sind höchstens 5 kostenlose Checks pro Stunde möglich, und eine erneute Anfrage für dieselbe Adresse innerhalb von 15 Minuten nutzt in der Regel das vorherige Ergebnis, statt die Seite erneut zu laden.</li>
</ul>
<h2>Wie rücksichtsvoll er crawlt</h2>
<ul>
<li><strong>Geringe Parallelität:</strong> Es werden höchstens 2 Seiten gleichzeitig geladen, über alle Prüfungen hinweg.</li>
<li><strong>Abstand zwischen Anfragen:</strong> Während einer Prüfung pausiert er nach jedem Seitenblock 1 Sekunde, bevor er den nächsten lädt.</li>
<li><strong>Zeitlimit:</strong> Eine Seite, die nicht innerhalb von 30 Sekunden lädt, wird übersprungen und als nicht geladen gemeldet.</li>
<li><strong>Umfang:</strong> Er crawlt nur den nachgewiesenen Host und überspringt Dateien (PDFs, Bilder, Dokumente) sowie URLs mit sehr langen Query-Parametern.</li>
</ul>
<h2>robots.txt</h2>
<p>Bei Prüfungen mehrerer Seiten liest AllyfolioBot die <code>/robots.txt</code>. Gibt es eine Gruppe für <code>AllyfolioBot</code>, folgt er dieser Gruppe, sonst der Gruppe <code>*</code>. Die spezifischste (längste) Regel gilt, bei Gleichstand gewinnt Allow. Die Startseite einer nachgewiesenen Website wird immer geprüft. <code>Crawl-delay</code> wertet AllyfolioBot derzeit nicht aus; er nutzt immer den oben genannten Abstand. Der kostenlose Einzelcheck einer Seite wird von einer Person gestartet und berücksichtigt die robots.txt nicht.</p>
<p>Damit AllyfolioBot alle Seiten Ihrer Website prüfen kann, fügen Sie diese Zeilen in Ihre robots.txt ein:</p>
${ROBOTS_SNIPPET}
<p>Für jede Prüfung zeigt das Allyfolio-Dashboard, wie viele Seiten durch die robots.txt ausgeschlossen wurden, mit Beispielen, damit Sie sehen, was nicht geprüft wurde.</p>
<h2>Kontakt und Einspruch</h2>
<p>Wenn AllyfolioBot auf Ihrer Website Probleme verursacht oder Sie glauben, dass eine Website ohne Erlaubnis des Inhabers geprüft wurde, schreiben Sie an ${MAIL} mit der betroffenen Domain und nach Möglichkeit dem Zeitpunkt des Besuchs. Wir gehen dem nach und antworten Ihnen.</p>
`};
const base: Record<'en' | 'zh-CN', Pages> = {
  en: {
    bot: BOT_EN,
    about: { eyebrow: 'about', title: 'About Allyfolio', description: 'Why we are building Allyfolio: honest, evidence-based accessibility monitoring for EU SMEs and web agencies.', html: `
<p>Allyfolio is an accessibility monitoring service for European SMEs and web agencies facing the European Accessibility Act (EAA) and Germany's BFSG.</p>
<h2>What Allyfolio does</h2>
<p>Allyfolio runs scheduled automated accessibility checks (axe-core in real browsers, against WCAG 2.2 success criteria) on the pages you choose, keeps a timestamped history of every scan and fix, and creates PDF reports and a draft accessibility statement. Automated testing finds roughly 57% of accessibility issues (<a href="${DEQUE}">Deque study</a>), so manual review by people is still needed. Allyfolio does not provide an overlay widget.</p>
<h2>Plans</h2>
<p>Starter €19/month, Business €39/month, Agency €99/month, or a one-off report for €49 (one-time). PDF reports are included on all plans. Prices exclude VAT; see <a href="/pricing">pricing</a>. Payments, invoices and EU VAT are handled by Paddle.com Market Ltd as Merchant of Record.</p>
<h2>Who we are</h2>
<p>Allyfolio is operated by Xiamen Miaoerduo Trading Co., Ltd. (see the <a href="/imprint">imprint</a>).</p>
<h2>Contact</h2>
<p>Questions or feedback? Email ${MAIL}.</p>` },
    privacy: { eyebrow: 'legal', title: 'Privacy policy', description: 'How Allyfolio handles personal data: website, accounts, scans, billing, email, and historical waitlist records. Processors, retention and your GDPR rights.', html: `
<p>This policy explains what personal data Allyfolio processes on allyfolio.com and app.allyfolio.com, why, and for how long.</p>
<h2>Controller</h2>
<p>The controller is Xiamen Miaoerduo Trading Co., Ltd. (厦门妙尔多商贸有限公司), Room 907, No. 221 Jiahe Road, Siming District, Xiamen, Fujian, China, represented by its managing director Bai Yukun (see the <a href="/imprint">imprint</a>). Contact: ${MAIL}.</p>
<h2>Hosting</h2>
<p>Hosted in Germany (Hetzner, Falkenstein): the Allyfolio app (app.allyfolio.com), its database and its backups run on servers of Hetzner Online GmbH in Falkenstein, Germany. The marketing website allyfolio.com is delivered through Cloudflare's network.</p>
<h2>Cookies</h2>
<p>We use <strong>only essential cookies</strong>, so there is no cookie banner. There are no analytics, advertising or tracking cookies or scripts.</p>
<ul>
<li><code>af_session</code> (app, HttpOnly): keeps you logged in; up to 30 days.</li>
<li><code>af_csrf</code> (app): protects forms against cross-site request forgery.</li>
<li><code>af_lang</code>: remembers your language choice; 1 year.</li>
<li><code>af_logged_in=1</code> (no personal data): tells the website to show “Dashboard” instead of “Log in”; removed when you log out.</li>
</ul>
<h2>Website visits</h2>
<p>When you visit the site, our servers process your IP address, the requested page, date and time and your browser’s user agent to deliver the site and protect it against abuse (Art. 6(1)(f) GDPR). Server logs are kept for up to 14 days.</p>
<h2>Waitlist records</h2>
<p>Allyfolio is open for sign-up, and we no longer collect new waitlist entries for launch or early-bird notices. If you previously joined the waitlist, we may still hold your email address, language, and the times you joined and confirmed (double opt-in), solely to process that historical record (Art. 6(1)(a) GDPR, consent given at the time). You can ask us to delete the entry at any time by writing to ${MAIL}.</p>
<h2>Free scan</h2>
<p>For a free scan we process the URL you enter and your IP address (to limit abuse; kept in memory for at most one hour). The scan results are shown to you and not linked to a person.</p>
<h2>Accounts</h2>
<p>If you create an account we process your email address, name (optional), a password hash (never the password itself), language, team memberships, invitations and login sessions to provide the service (Art. 6(1)(b) GDPR). You can download all of this data as a file in Settings (“Download my data”) and delete your account there at any time.</p>
<h2>Scan data</h2>
<p>For monitored sites we store the site address, ownership verification, the pages scanned, the issues found (including short HTML snippets of the affected elements) and the reports and statement drafts you create. Scan pages may by chance contain personal data published on your website; you are the controller for that content and we process it on your behalf under our <a href="/dpa">data processing agreement</a>. Scan history is kept for 12 months (Starter) or 24 months (Business, Agency) and deleted afterwards, or earlier when you delete a site or your account.</p>
<h2>Billing</h2>
<p>Payments, invoices and EU VAT are handled by <strong>Paddle.com Market Ltd</strong> (UK) as Merchant of Record. Our order process is conducted by our online reseller Paddle.com: Paddle is the seller of record, collects payment details, issues invoices and handles VAT. Paddle processes your payment and billing data as an independent controller under its own privacy notice. We receive your customer and subscription IDs, plan, status and billing period, not your card details.</p>
<h2>Email</h2>
<p>Transactional emails (login links, password resets, invitations, alerts, receipts of account changes) are sent via <strong>Resend</strong> from servers in the EU (Ireland region). Emails you send to ${MAIL} are received through <strong>Cloudflare</strong> Email Routing and forwarded to our mailbox.</p>
<p>If you or your team send accessibility reports by email (once or on a schedule), the email addresses of the report recipients are processed via <strong>Resend</strong> to deliver those reports. We keep a delivery log (recipient, time, status) so you can see what was sent, and recipients can unsubscribe from scheduled reports with the link in each email.</p>
<h2>Processors</h2>
<ul>
<li><strong>Hetzner Online GmbH</strong> (Germany): app servers, database and backups in Falkenstein, Germany.</li>
<li><strong>Cloudflare, Inc.</strong>: delivery of the allyfolio.com website, DNS and inbound email routing. Data may be processed outside the EU; covered by the EU Standard Contractual Clauses and the EU-US Data Privacy Framework.</li>
<li><strong>Resend</strong> (Plus Five Five, Inc.): sending transactional email; EU region; transfers covered by Standard Contractual Clauses.</li>
<li><strong>Paddle.com Market Ltd</strong>: payments, invoices and EU VAT as Merchant of Record (independent controller, see above; <a href="https://www.paddle.com/legal/privacy">Paddle privacy notice</a>).</li>
</ul>
<p>Backups of our database are stored on our servers in Falkenstein, Germany, encrypted in transit and kept for up to 30 days.</p>
<h2>Security</h2>
<p>We protect personal data with appropriate technical and organisational measures, including TLS encryption for all connections, salted password hashes, access controls and strict separation of customers' data by team.</p>
<h2>Your rights</h2>
<p>Under the GDPR you have the right to access, rectify, erase, restrict and port your data, to object to processing based on legitimate interests and to withdraw consent. You can also complain to a data protection supervisory authority. We respond to requests within one month. Contact ${MAIL}.</p>` },
    terms: { eyebrow: 'legal', title: 'Terms of Service', description: 'Terms of Service for Allyfolio: what the service does and does not do, ownership verification, payment via Paddle, liability and termination.', html: `
<p>These terms apply to the use of Allyfolio (allyfolio.com and app.allyfolio.com), operated by Xiamen Miaoerduo Trading Co., Ltd. (厦门妙尔多商贸有限公司) (see the <a href="/imprint">imprint</a>; “we”). Your contract for the service is with Xiamen Miaoerduo Trading Co., Ltd. By creating an account, buying a plan or otherwise using Allyfolio you agree to these terms. They apply to business customers only; Allyfolio is not offered to consumers.</p>
<h2>1. What Allyfolio does</h2>
<p>Allyfolio runs automated accessibility checks (axe-core, against WCAG 2.2 success criteria) on web pages, keeps a dated history of the results and helps you create reports and a draft accessibility statement.</p>
<h2>2. What Allyfolio does not do</h2>
<ul>
<li>Automated testing finds only part of all accessibility issues – roughly 57% according to a <a href="${DEQUE}">Deque study</a>. Manual review by people, including assistive technology users, is still needed.</li>
<li>Scan results, reports and statement drafts are <strong>not proof that a website meets legal requirements</strong> such as the European Accessibility Act, the BFSG or EN 301 549, and are not a legal opinion. They do not replace an audit or legal advice. You remain responsible for your website and for any statement you publish.</li>
<li>Allyfolio does not change your website and does not provide an overlay widget.</li>
</ul>
<h2>3. Accounts</h2>
<p>You must give accurate information and keep your password secret. You are responsible for activity in your account and your team. Team owners decide who is a member.</p>
<h2>4. Scanning and ownership verification</h2>
<ul>
<li>Monitoring, multi-page scans and full-site crawls are only available for sites whose ownership (or your authorisation to test) you have <strong>verified</strong> with a DNS TXT record or a meta tag. Do not scan sites you are not authorised to test.</li>
<li>The free single-page scan may be used only on publicly accessible pages, within the stated rate limits.</li>
<li>You must not use Allyfolio to overload, attack or probe systems, or to reach non-public addresses.</li>
<li>You must not use Allyfolio for unlawful purposes, fraud or spam, to infringe intellectual property rights, or to interfere with its security (for example by distributing malware, probing for vulnerabilities or scraping the service).</li>
</ul>
<h2>5. Prices, payment and cancellation</h2>
<p>Our order process is conducted by our online reseller Paddle.com. Paddle.com is the Merchant of Record for all our orders. <strong>Paddle.com Market Ltd</strong> handles payments, invoices and EU VAT, and <a href="${PADDLE_TERMS}">Paddle’s buyer terms</a> also apply to the purchase.</p>
<ul>
<li>Current prices (in euros, excluding VAT): Starter €19/month, Business €39/month, Agency €99/month; one-off report €49 (one-time payment, covering a single scan of one site with up to 100 pages). PDF reports are included on all plans. See <a href="/pricing">pricing</a>.</li>
<li>Subscriptions are billed monthly in advance and renew automatically each month until cancelled. You can cancel at any time in the Billing section of the app with effect from the end of the current billing period; there is no minimum term.</li>
<li>Upgrades take effect immediately and are charged pro rata; downgrades take effect at the next billing period.</li>
<li>Refunds: you can request a full refund within 30 days of any payment. See our <a href="/refund">refund policy</a>.</li>
</ul>
<h2>6. Availability and changes</h2>
<p>We aim for high availability but do not promise uninterrupted service. Scheduled scans may be delayed by maintenance or by the target website. We may change features if the core service you pay for is not substantially reduced; we will announce material changes to these terms at least 30 days in advance by email.</p>
<h2>7. Liability</h2>
<ul>
<li>We are liable without limitation for intent and gross negligence, for injury to life, body or health, and under mandatory product liability law.</li>
<li>For slight negligence we are liable only for breach of essential contractual obligations, limited to the typical, foreseeable damage.</li>
<li>In all other cases, and to the extent permitted by law, our total liability per contract year is limited to the fees you paid for Allyfolio in the twelve months before the event giving rise to the claim (and at least €100).</li>
<li>We are not liable for fines, claims or warnings from third parties based on the accessibility of your website, unless caused by our intent or gross negligence.</li>
</ul>
<h2>8. Data protection</h2>
<p>See the <a href="/privacy">privacy policy</a>. Where we process personal data on your behalf (for example content of scanned pages), the <a href="/dpa">data processing agreement</a> applies.</p>
<h2>9. Termination</h2>
<p>You can delete your account at any time in Settings; an active subscription is cancelled at the same time. We may suspend or terminate accounts for material or repeated breaches of these terms (especially section 4), for non-payment, or where there is a fraud or security risk.</p>
<h2>10. Intellectual property</h2>
<p>We and our licensors retain all rights in Allyfolio, including its software, design and content. You keep all rights in your websites and data and grant us the rights needed to scan your pages and provide the service to you.</p>
<h2>11. Contact</h2>
<p>Questions about these terms, your account or a purchase: ${MAIL}.</p>
<h2>12. Final provisions</h2>
<p>German law applies, excluding the UN Convention on Contracts for the International Sale of Goods. Place of jurisdiction for merchants is the registered seat of the provider. If a provision is invalid, the rest remains effective.</p>` },
    dpa: { eyebrow: 'legal', title: 'Data processing agreement (template)', description: 'Template data processing agreement (Art. 28 GDPR) between Allyfolio customers and Allyfolio for personal data contained in scanned web pages.', html: `
<p><em>Template.</em> This agreement under Art. 28 GDPR applies between you as a customer (“controller”) and Xiamen Miaoerduo Trading Co., Ltd. (厦门妙尔多商贸有限公司), Room 907, No. 221 Jiahe Road, Siming District, Xiamen, Fujian, China (see the <a href="/imprint">imprint</a>; “processor”) when you use Allyfolio. It becomes part of the contract when you accept the <a href="/terms">Terms of Service</a>. If you need a signed copy, email ${MAIL}.</p>
<h2>1. Subject, duration and nature of processing</h2>
<p>The processor scans web pages that the controller has verified, stores the results and creates reports for the controller. Processing lasts as long as the contract, plus the retention periods below.</p>
<h2>2. Types of data and data subjects</h2>
<ul>
<li>Personal data that happens to be published on the scanned pages (for example names, email addresses or photos of employees or other people) and appears in HTML snippets, screenshots or page titles stored with scan results.</li>
<li>Email addresses and names of team members invited by the controller.</li>
</ul>
<h2>3. Instructions</h2>
<p>The processor processes the data only on documented instructions from the controller – the configuration of sites, scans, reports and team in the dashboard – unless EU or member state law requires otherwise.</p>
<h2>4. Confidentiality</h2>
<p>Everyone with access to the data is bound to confidentiality.</p>
<h2>5. Security (Art. 32 GDPR)</h2>
<ul>
<li>Hosting in Germany (Hetzner, Falkenstein); encrypted connections (TLS) for all access.</li>
<li>Access to the dashboard only after login; passwords stored as salted hashes; sessions can be ended; reset links are single use and expire after 60 minutes.</li>
<li>Strict separation of customers' data by team; ownership verification before site scans.</li>
<li>Scanner isolated from internal networks by an egress proxy that only allows public addresses.</li>
<li>Daily backups with limited retention; traceable, hash-chained scan history, with the latest chain hashes stored off-site once a day.</li>
</ul>
<h2>6. Sub-processors</h2>
<p>The controller agrees to the following sub-processors: Hetzner Online GmbH (hosting, Falkenstein, Germany); Resend (transactional email, EU region); Cloudflare, Inc. (DNS and inbound email). The processor informs the controller of intended changes at least 30 days in advance by email; the controller may object for important reasons and terminate.</p>
<h2>7. Assistance</h2>
<p>The processor helps the controller to answer data subject requests and to meet its obligations under Art. 32–36 GDPR, as far as the nature of the processing allows. Data can be exported from the dashboard at any time.</p>
<h2>8. Personal data breaches</h2>
<p>The processor notifies the controller without undue delay, and where possible within 48 hours, after becoming aware of a personal data breach affecting the controller's data.</p>
<h2>9. Deletion and return</h2>
<p>At the end of the contract, or when the controller deletes a site or the account, the processor deletes the data. Backups are overwritten within 30 days. Before deletion, the controller can export the data.</p>
<h2>10. Audits</h2>
<p>The processor makes available the information needed to show that the obligations under Art. 28 GDPR are met and allows reasonable audits, normally by providing written information, with at least 30 days' notice.</p>` },
    imprint: { eyebrow: 'legal', title: 'Imprint', description: 'Legal notice (Impressum) for allyfolio.com.', html: `
<h2>Provider</h2>
<p>Xiamen Miaoerduo Trading Co., Ltd. (厦门妙尔多商贸有限公司)<br />Room 907, No. 221 Jiahe Road<br />Siming District, Xiamen, Fujian<br />China</p>
<p>Limited liability company registered in the People's Republic of China.<br />Unified Social Credit Code: 91350203MAK7GQ50XC</p>
<h2>Managing director / legal representative</h2>
<p>Bai Yukun (白宇堃)</p>
<h2>Contact and customer support</h2>
<p>Email: ${MAIL}</p>
<h2>Payments</h2>
<p>Payments, invoices and EU VAT are handled by Paddle.com Market Ltd as Merchant of Record. See our <a href="/terms">Terms of Service</a>, <a href="/refund">refund policy</a> and <a href="/privacy">privacy policy</a>.</p>` },
    refund: { eyebrow: 'legal', title: 'Refund policy', description: 'Allyfolio refund and cancellation policy: full refund within 30 days of any payment, monthly subscriptions you can cancel at any time, refunds processed by Paddle.', html: `
<p>This policy applies to all purchases of Allyfolio (subscriptions and the one-off report) from Xiamen Miaoerduo Trading Co., Ltd. Our order process is conducted by our online reseller Paddle.com. Paddle.com is the Merchant of Record for all our orders, so refunds are processed by Paddle.</p>
<h2>30-day refund</h2>
<p>You can request a full refund within <strong>30 days</strong> of any payment – the first payment for a plan, a monthly renewal or a one-off report – for any reason. You do not need to give a reason.</p>
<h2>How to request a refund</h2>
<ul>
<li>Request it from Paddle at <a href="${PADDLE_NET}">paddle.net</a> (look up your order with the email address you used and the order details from your receipt), or</li>
<li>email ${MAIL} with the email address used for the purchase; we pass the request to Paddle.</li>
</ul>
<p>Approved refunds are paid by Paddle to the original payment method. How long it takes to show on your statement depends on your bank or card provider.</p>
<h2>Cancelling a subscription</h2>
<p>Subscriptions (Starter €19/month, Business €39/month, Agency €99/month) are billed monthly and can be cancelled at any time in the Billing section of the app. Cancellation takes effect at the end of the current billing period and there are no further charges. If you also want the last payment refunded, request it within 30 days of that payment as described above.</p>
<h2>More information</h2>
<p>See our <a href="/terms">Terms of Service</a> and <a href="${PADDLE_TERMS}">Paddle’s buyer terms</a>. Questions: ${MAIL}.</p>` },
    statement: { eyebrow: 'legal', title: 'Accessibility statement', description: 'Accessibility statement for allyfolio.com: our target standard, testing methods, known limitations and how to give feedback.', html: `
<p>We want allyfolio.com to be usable by everyone. We aim to meet WCAG 2.2 level AA.</p>
<h2>How we test</h2>
<ul>
<li>Automated checks with axe-core on every built English and German public page, and on the internal Chinese pages, before each release. These checks include colour-contrast rules.</li>
<li>A Playwright check of the site header, including keyboard focus and reduced-motion behaviour, on the English and Chinese home pages.</li>
</ul>
<p>Automated testing finds only part of the issues, so we also review pages manually.</p>
<h2>Known limitations</h2>
<ul>
<li>The free scan form needs JavaScript to run a scan and show results. Without JavaScript, the form cannot run a scan.</li>
</ul>
<h2>No overlay</h2>
<p>This site does not use an accessibility overlay widget.</p>
<h2>Feedback</h2>
<p>If you find a barrier, please email ${MAIL}. We aim to reply within 5 working days.</p>` },
  },
  'zh-CN': {
    bot: BOT_EN, // no Chinese /bot page (internal locale); kept only for the type
    about: { eyebrow: 'about', title: '关于 Allyfolio', description: '我们为什么打造 Allyfolio：为欧盟中小企业和网页代理商提供诚实、以证据为基础的无障碍监测。', html: `
<p>Allyfolio 是一项无障碍监测服务，面向需要应对《欧洲无障碍法案》（EAA）和德国 BFSG 要求的欧洲中小企业和网页代理商。</p>
<h2>Allyfolio 的作用</h2>
<p>Allyfolio 按计划对您选择的页面进行自动化无障碍检查（在真实浏览器中运行 axe-core，依据 WCAG 2.2 成功标准），保存每次扫描和修复的带时间戳历史，并生成 PDF 报告和无障碍声明草稿。根据 <a href="${DEQUE}">Deque 的研究</a>，自动化测试大约只能发现 57% 的无障碍问题，因此仍需要人工审查。Allyfolio 不提供覆盖层插件。</p>
<h2>方案</h2>
<p>入门版 €19/月，商业版 €39/月，代理商版 €99/月，或一次性付费 €49 的单次报告。所有方案均包含 PDF 报告。价格不含增值税；详见<a href="/zh/pricing">价格</a>。付款、发票和欧盟增值税由 Paddle.com Market Ltd 作为记录商户（Merchant of Record）处理。</p>
<h2>运营方</h2>
<p>Allyfolio 由厦门妙尔多商贸有限公司（Xiamen Miaoerduo Trading Co., Ltd.）运营（详见<a href="/zh/imprint">网站信息</a>）。</p>
<h2>联系我们</h2>
<p>有问题或建议？请发送邮件至 ${MAIL}。</p>` },
    privacy: { eyebrow: 'legal', title: '隐私政策', description: 'Allyfolio 如何处理个人数据：网站、候补名单、账户、扫描、付款和电子邮件；处理方、保存期限以及您的 GDPR 权利。', html: `
<p>本政策说明 Allyfolio 在 allyfolio.com 和 app.allyfolio.com 上处理哪些个人数据、出于什么目的以及保存多长时间。</p>
<h2>控制者</h2>
<p>控制者为厦门妙尔多商贸有限公司（地址：福建省厦门市思明区嘉禾路221号907室；法定代表人：白宇堃；详见<a href="/zh/imprint">网站信息</a>）。联系方式：${MAIL}。</p>
<h2>托管</h2>
<p>托管于德国（Hetzner，法尔肯施泰因）：Allyfolio 应用（app.allyfolio.com）及其数据库和备份运行在 Hetzner Online GmbH 位于德国法尔肯施泰因（Falkenstein）的服务器上。营销网站 allyfolio.com 通过 Cloudflare 网络提供。</p>
<h2>Cookie</h2>
<p>我们<strong>仅使用必要的 Cookie</strong>，因此没有 Cookie 横幅。我们不使用任何分析、广告或跟踪 Cookie 或脚本。</p>
<ul>
<li><code>af_session</code>（应用，HttpOnly）：保持登录状态；最长 30 天。</li>
<li><code>af_csrf</code>（应用）：防止跨站请求伪造。</li>
<li><code>af_lang</code>：记住您选择的语言；1 年。</li>
<li><code>af_logged_in=1</code>（不含个人数据）：让网站显示“控制台”而不是“登录”；退出登录时删除。</li>
</ul>
<h2>访问网站</h2>
<p>当您访问本网站时，我们的服务器会处理您的 IP 地址、所请求的页面、日期和时间以及浏览器标识，用于提供网站并防止滥用（GDPR 第 6(1)(f) 条）。服务器日志最多保存 14 天。</p>
<h2>候补名单</h2>
<p>如果您加入候补名单，我们会保存您的电子邮件地址、语言、加入时间和确认时间（双重确认）。我们仅用它通知您产品上线和早鸟价格（GDPR 第 6(1)(a) 条，同意）。您可以随时通过每封邮件中的链接或写信给我们撤回同意，我们随后会删除该记录。</p>
<h2>免费扫描</h2>
<p>进行免费扫描时，我们会处理您输入的网址和您的 IP 地址（用于防止滥用；仅在内存中保存最多一小时）。扫描结果仅显示给您，不与任何个人关联。</p>
<h2>账户</h2>
<p>如果您创建账户，我们会处理您的电子邮件地址、姓名（可选）、密码哈希（从不保存密码本身）、语言、团队成员关系、邀请和登录会话，以提供服务（GDPR 第 6(1)(b) 条）。您可以在“设置”中下载全部数据（“下载我的数据”），也可以随时在那里删除账户。</p>
<h2>扫描数据</h2>
<p>对于受监测的网站，我们会保存网站地址、所有权验证、已扫描的页面、发现的问题（包括相关元素的简短 HTML 片段）以及您创建的报告和声明草稿。扫描的页面可能碰巧包含您网站上公开的个人数据；您是这些内容的控制者，我们根据<a href="/zh/dpa">数据处理协议</a>代表您处理。扫描历史保存 12 个月（入门版）或 24 个月（商业版、代理商版）后删除；删除网站或账户时会提前删除。</p>
<h2>付款</h2>
<p>付款、发票和欧盟增值税由 <strong>Paddle.com Market Ltd</strong>（英国）作为记录商户（Merchant of Record）处理。我们的订单流程由我们的在线经销商 Paddle.com 执行：Paddle 是销售方，负责收集付款信息、开具发票并处理增值税。Paddle 作为独立控制者根据其自身的隐私声明处理您的付款和账单数据。我们只会收到您的客户和订阅 ID、方案、状态和计费周期，不会收到您的银行卡信息。</p>
<h2>电子邮件</h2>
<p>事务性邮件（登录链接、密码重置、邀请、提醒、账户变更通知）通过 <strong>Resend</strong> 从欧盟（爱尔兰区域）的服务器发送。您发送到 ${MAIL} 的邮件通过 <strong>Cloudflare</strong> Email Routing 接收并转发到我们的邮箱。</p>
<p>如果您或您的团队通过电子邮件发送无障碍报告（单次或定期），报告收件人的电子邮件地址将通过 <strong>Resend</strong> 处理，用于投递这些报告。我们会保留发送记录（收件人、时间、状态），以便您查看已发送的内容；收件人可通过每封邮件中的链接退订定期报告。</p>
<h2>数据处理方</h2>
<ul>
<li><strong>Hetzner Online GmbH</strong>（德国）：位于德国法尔肯施泰因的应用服务器、数据库和备份。</li>
<li><strong>Cloudflare, Inc.</strong>：提供 allyfolio.com 网站、DNS 和入站邮件转发。数据可能在欧盟以外处理；受欧盟标准合同条款和欧美数据隐私框架约束。</li>
<li><strong>Resend</strong>（Plus Five Five, Inc.）：发送事务性邮件；欧盟区域；数据传输受标准合同条款约束。</li>
<li><strong>Paddle.com Market Ltd</strong>：作为记录商户处理付款、发票和欧盟增值税（独立控制者，见上文；<a href="https://www.paddle.com/legal/privacy">Paddle 隐私声明</a>）。</li>
</ul>
<p>数据库备份保存在我们位于德国法尔肯施泰因的服务器上，在传输中加密，最多保存 30 天。</p>
<h2>安全</h2>
<p>我们采取适当的技术和组织措施保护个人数据，包括所有连接均使用 TLS 加密、密码以加盐哈希形式保存、访问控制以及按团队严格隔离客户数据。</p>
<h2>您的权利</h2>
<p>根据 GDPR，您有权访问、更正、删除、限制处理和携带您的数据，有权反对基于正当利益的处理，并可撤回同意。您也可以向数据保护监管机构投诉。我们会在一个月内答复您的请求。联系方式：${MAIL}。</p>` },
    terms: { eyebrow: 'legal', title: '服务条款', description: 'Allyfolio 服务条款：服务的作用与局限、所有权验证、通过 Paddle 付款、责任和终止。', html: `
<p>本条款适用于使用 Allyfolio（allyfolio.com 和 app.allyfolio.com），运营者为厦门妙尔多商贸有限公司（Xiamen Miaoerduo Trading Co., Ltd.，详见<a href="/zh/imprint">网站信息</a>；“我们”）。您就本服务与厦门妙尔多商贸有限公司订立合同。创建账户、购买方案或以其他方式使用 Allyfolio，即表示您同意本条款。本条款仅适用于企业客户；Allyfolio 不面向消费者提供。如中文版本与英文版本有出入，以英文版本为准。</p>
<h2>1. Allyfolio 的作用</h2>
<p>Allyfolio 对网页进行自动化无障碍检查（axe-core，依据 WCAG 2.2 成功标准），保存带日期的结果历史，并帮助您创建报告和无障碍声明草稿。</p>
<h2>2. Allyfolio 不做什么</h2>
<ul>
<li>自动化测试只能发现部分无障碍问题——根据 <a href="${DEQUE}">Deque 的研究</a>约为 57%。仍需要人工审查，包括辅助技术用户的审查。</li>
<li>扫描结果、报告和声明草稿<strong>不能证明网站满足法律要求</strong>（例如《欧洲无障碍法案》、BFSG 或 EN 301 549），也不是法律意见。它们不能替代审计或法律咨询。您仍需对您的网站以及您发布的任何声明负责。</li>
<li>Allyfolio 不会修改您的网站，也不提供覆盖层插件。</li>
</ul>
<h2>3. 账户</h2>
<p>您必须提供准确的信息并对密码保密。您需对您的账户和团队中的活动负责。团队所有者决定谁是成员。</p>
<h2>4. 扫描与所有权验证</h2>
<ul>
<li>监测、多页面扫描和全站抓取仅适用于您已通过 DNS TXT 记录或 meta 标签<strong>验证</strong>所有权（或测试授权）的网站。请勿扫描您无权测试的网站。</li>
<li>免费单页扫描只能用于可公开访问的页面，并须遵守规定的频率限制。</li>
<li>您不得使用 Allyfolio 使系统过载、攻击或探测系统，或访问非公开地址。</li>
<li>您不得将 Allyfolio 用于非法目的、欺诈或垃圾信息、侵犯知识产权，或干扰其安全（例如传播恶意软件、探测漏洞或抓取本服务）。</li>
</ul>
<h2>5. 价格、付款和取消</h2>
<p>我们的订单流程由我们的在线经销商 Paddle.com 执行。Paddle.com 是我们所有订单的记录商户（Merchant of Record）。<strong>Paddle.com Market Ltd</strong> 负责付款、发票和欧盟增值税；购买时同样适用 <a href="${PADDLE_TERMS}">Paddle 的买方条款</a>。</p>
<ul>
<li>当前价格（欧元，不含增值税）：入门版 €19/月，商业版 €39/月，代理商版 €99/月；单次报告 €49（一次性付款，包含对一个网站最多 100 个页面的一次扫描）。所有方案均包含 PDF 报告。详见<a href="/zh/pricing">价格</a>。</li>
<li>订阅按月预付，并每月自动续订，直至取消。您可以随时在应用的“账单”页面取消，自当前计费周期结束时生效；没有最短合约期。</li>
<li>升级立即生效并按比例收费；降级自下一个计费周期生效。</li>
<li>退款：您可以在任何一笔付款后的 30 天内申请全额退款。详见我们的<a href="/zh/refund">退款政策</a>。</li>
</ul>
<h2>6. 可用性与变更</h2>
<p>我们力求高可用性，但不承诺服务不中断。定期扫描可能因维护或目标网站原因而延迟。只要您付费的核心服务没有实质性减少，我们可以更改功能；对本条款的重大变更，我们将至少提前 30 天通过电子邮件通知。</p>
<h2>7. 责任</h2>
<ul>
<li>对于故意和重大过失、对生命、身体或健康的伤害以及强制性产品责任法规定的情形，我们承担无限责任。</li>
<li>对于轻微过失，我们仅对违反主要合同义务承担责任，并以典型、可预见的损失为限。</li>
<li>在所有其他情况下，在法律允许的范围内，我们每个合同年度的总责任以您在引起索赔的事件发生前十二个月内为 Allyfolio 支付的费用为限（至少 €100）。</li>
<li>对于因您网站的无障碍状况而产生的罚款、第三方索赔或警告函，我们不承担责任，除非由我们的故意或重大过失造成。</li>
</ul>
<h2>8. 数据保护</h2>
<p>请参阅<a href="/zh/privacy">隐私政策</a>。当我们代表您处理个人数据时（例如被扫描页面的内容），适用<a href="/zh/dpa">数据处理协议</a>。</p>
<h2>9. 终止</h2>
<p>您可以随时在“设置”中删除账户；有效的订阅将同时取消。对于严重或多次违反本条款（特别是第 4 条）、未付款或存在欺诈或安全风险的账户，我们可以暂停或终止。</p>
<h2>10. 知识产权</h2>
<p>我们及我们的许可方保留 Allyfolio 的全部权利，包括其软件、设计和内容。您保留对您的网站和数据的全部权利，并授予我们为向您提供服务而扫描您页面所需的权利。</p>
<h2>11. 联系方式</h2>
<p>关于本条款、您的账户或购买的问题：${MAIL}。</p>
<h2>12. 最终条款</h2>
<p>适用德国法律，但排除《联合国国际货物销售合同公约》。对商人而言，管辖地为提供方的注册地。如某项条款无效，其余条款仍然有效。</p>` },
    dpa: { eyebrow: 'legal', title: '数据处理协议（模板）', description: 'Allyfolio 客户与 Allyfolio 之间关于被扫描网页中个人数据的数据处理协议模板（GDPR 第 28 条）。', html: `
<p><em>模板。</em>当您使用 Allyfolio 时，本协议（依据 GDPR 第 28 条）适用于作为客户的您（“控制者”）与厦门妙尔多商贸有限公司（福建省厦门市思明区嘉禾路221号907室，详见<a href="/zh/imprint">网站信息</a>；“处理者”）之间。接受<a href="/zh/terms">服务条款</a>后，本协议即成为合同的一部分。如需签署版本，请发送邮件至 ${MAIL}。如中文版本与英文版本有出入，以英文版本为准。</p>
<h2>1. 处理的对象、期限和性质</h2>
<p>处理者扫描控制者已验证的网页，保存结果并为控制者创建报告。处理期限与合同期限相同，另加下述保存期限。</p>
<h2>2. 数据类型和数据主体</h2>
<ul>
<li>被扫描页面上恰好公开的个人数据（例如员工或其他人的姓名、电子邮件地址或照片），这些数据可能出现在随扫描结果保存的 HTML 片段、截图或页面标题中。</li>
<li>控制者邀请的团队成员的电子邮件地址和姓名。</li>
</ul>
<h2>3. 指示</h2>
<p>处理者仅根据控制者的书面指示（即控制台中对网站、扫描、报告和团队的配置）处理数据，除非欧盟或成员国法律另有要求。</p>
<h2>4. 保密</h2>
<p>所有有权访问数据的人员均负有保密义务。</p>
<h2>5. 安全措施（GDPR 第 32 条）</h2>
<ul>
<li>托管于德国（Hetzner，法尔肯施泰因）；所有访问均使用加密连接（TLS）。</li>
<li>仅在登录后才能访问控制台；密码以加盐哈希形式保存；会话可以结束；重置链接只能使用一次，60 分钟后失效。</li>
<li>按团队严格隔离客户数据；扫描网站前须验证所有权。</li>
<li>扫描器通过仅允许公开地址的出站代理与内部网络隔离。</li>
<li>每日备份，保存期限有限；可追溯、哈希链接的扫描历史，每天将最新的链哈希另存到异地。</li>
</ul>
<h2>6. 次级处理者</h2>
<p>控制者同意以下次级处理者：Hetzner Online GmbH（托管，德国法尔肯施泰因）；Resend（事务性邮件，欧盟区域）；Cloudflare, Inc.（DNS 和入站邮件）。处理者会至少提前 30 天通过电子邮件告知计划中的变更；控制者可因重要理由提出异议并终止合同。</p>
<h2>7. 协助</h2>
<p>在处理性质允许的范围内，处理者协助控制者答复数据主体请求并履行 GDPR 第 32–36 条规定的义务。数据可随时从控制台导出。</p>
<h2>8. 个人数据泄露</h2>
<p>处理者在知悉影响控制者数据的个人数据泄露后，会立即通知控制者，并尽可能在 48 小时内通知。</p>
<h2>9. 删除和返还</h2>
<p>合同结束时，或控制者删除网站或账户时，处理者将删除数据。备份会在 30 天内被覆盖。删除前，控制者可以导出数据。</p>
<h2>10. 审计</h2>
<p>处理者提供证明其遵守 GDPR 第 28 条所需的信息，并允许合理的审计，通常以书面信息的方式进行，须至少提前 30 天通知。</p>` },
    imprint: { eyebrow: 'legal', title: '网站信息（Impressum）', description: 'allyfolio.com 的法定网站信息（Impressum）。', html: `
<h2>提供者</h2>
<p>厦门妙尔多商贸有限公司（Xiamen Miaoerduo Trading Co., Ltd.）<br />福建省厦门市思明区嘉禾路221号907室</p>
<p>在中华人民共和国注册的有限责任公司。<br />统一社会信用代码：91350203MAK7GQ50XC</p>
<h2>法定代表人</h2>
<p>白宇堃（Bai Yukun）</p>
<h2>联系方式与客户支持</h2>
<p>邮箱：${MAIL}</p>
<h2>付款</h2>
<p>付款、发票和欧盟增值税由 Paddle.com Market Ltd 作为记录商户（Merchant of Record）处理。请参阅我们的<a href="/zh/terms">服务条款</a>、<a href="/zh/refund">退款政策</a>和<a href="/zh/privacy">隐私政策</a>。</p>` },
    refund: { eyebrow: 'legal', title: '退款政策', description: 'Allyfolio 退款与取消政策：任何一笔付款后 30 天内可申请全额退款；月度订阅可随时取消；退款由 Paddle 处理。', html: `
<p>本政策适用于向厦门妙尔多商贸有限公司（Xiamen Miaoerduo Trading Co., Ltd.）购买的所有 Allyfolio 产品（订阅和单次报告）。我们的订单流程由我们的在线经销商 Paddle.com 执行。Paddle.com 是我们所有订单的记录商户（Merchant of Record），因此退款由 Paddle 处理。如中文版本与英文版本有出入，以英文版本为准。</p>
<h2>30 天退款</h2>
<p>在任何一笔付款（方案首次付款、每月续订或单次报告）后的 <strong>30 天</strong>内，您都可以出于任何原因申请全额退款，无需说明理由。</p>
<h2>如何申请退款</h2>
<ul>
<li>通过 <a href="${PADDLE_NET}">paddle.net</a> 向 Paddle 申请（使用购买时的电子邮件地址和收据中的订单信息查找您的订单），或</li>
<li>发送邮件至 ${MAIL}，并注明购买时使用的电子邮件地址；我们会将申请转交给 Paddle。</li>
</ul>
<p>获批的退款由 Paddle 退回至原支付方式。到账时间取决于您的银行或发卡机构。</p>
<h2>取消订阅</h2>
<p>订阅（入门版 €19/月，商业版 €39/月，代理商版 €99/月）按月计费，可随时在应用的“账单”页面取消。取消自当前计费周期结束时生效，之后不会再产生费用。如您还希望退还最后一笔付款，请按上述方式在该笔付款后的 30 天内申请。</p>
<h2>更多信息</h2>
<p>请参阅我们的<a href="/zh/terms">服务条款</a>和 <a href="${PADDLE_TERMS}">Paddle 的买方条款</a>。如有问题：${MAIL}。</p>` },
    statement: { eyebrow: 'legal', title: '无障碍声明', description: 'allyfolio.com 的无障碍声明：目标标准、测试方法、已知局限以及反馈方式。', html: `
<p>我们希望每个人都能使用 allyfolio.com。我们的目标是达到 WCAG 2.2 AA 级。</p>
<h2>我们如何测试</h2>
<ul>
<li>每次发布前，用 axe-core 对每个页面（英文和中文）进行自动化检测。</li>
<li>仅使用键盘的导航检查。</li>
<li>减少动态效果、最高 200% 缩放和颜色对比度检查。</li>
</ul>
<p>自动化测试只能发现部分问题，因此我们也会人工审查页面。</p>
<h2>已知局限</h2>
<ul>
<li>候补名单和免费扫描表单需要 JavaScript 才能在页面内显示结果；如果没有 JavaScript，候补名单表单仍可提交并显示确认页面。</li>
</ul>
<h2>不使用覆盖层</h2>
<p>本网站不使用无障碍覆盖层插件。</p>
<h2>反馈</h2>
<p>如果您遇到障碍，请发送邮件至 ${MAIL}。我们会尽量在 5 个工作日内回复。</p>` },
  },
};
const NOTE = (en: string) => `<p><strong>Diese Übersetzung dient nur zur Information. Maßgeblich ist die englische Fassung.</strong> <a href="${en}" hreflang="en">Zur englischen Fassung</a></p>`;
// German legal pages: informational translations of the English versions (which prevail). Pages without a German version reuse the English text.
const de: Pages = {
  ...base.en,
  bot: BOT_DE,
  privacy: { eyebrow: 'legal', title: 'Datenschutzerklärung', description: 'Wie Allyfolio personenbezogene Daten verarbeitet: Website, Konten, Scans, Abrechnung, E-Mail und historische Wartelisten-Einträge. Auftragsverarbeiter, Speicherdauer und Ihre Rechte nach der DSGVO.', html: `
${NOTE('/privacy')}
<p>Diese Erklärung beschreibt, welche personenbezogenen Daten Allyfolio auf allyfolio.com und app.allyfolio.com verarbeitet, zu welchem Zweck und wie lange.</p>
<h2>Verantwortlicher</h2>
<p>Verantwortlich ist die Xiamen Miaoerduo Trading Co., Ltd. (厦门妙尔多商贸有限公司), Room 907, No. 221 Jiahe Road, Siming District, Xiamen, Fujian, China, vertreten durch ihren Geschäftsführer Bai Yukun (siehe <a href="/de/imprint">Impressum</a>). Kontakt: ${MAIL}.</p>
<h2>Hosting</h2>
<p>App und Daten in Deutschland gehostet (Hetzner, Falkenstein): Die Allyfolio-App (app.allyfolio.com), ihre Datenbank und ihre Backups laufen auf Servern der Hetzner Online GmbH in Falkenstein, Deutschland. Die Website allyfolio.com wird über das Netzwerk von Cloudflare ausgeliefert.</p>
<h2>Cookies</h2>
<p>Wir verwenden <strong>ausschließlich technisch notwendige Cookies</strong>; deshalb gibt es keinen Cookie-Banner. Es gibt keine Analyse-, Werbe- oder Tracking-Cookies oder -Skripte.</p>
<ul>
<li><code>af_session</code> (App, HttpOnly): hält Sie angemeldet; bis zu 30 Tage.</li>
<li><code>af_csrf</code> (App): schützt Formulare vor Cross-Site-Request-Forgery.</li>
<li><code>af_lang</code>: speichert Ihre Sprachauswahl; 1 Jahr.</li>
<li><code>af_logged_in=1</code> (keine personenbezogenen Daten): sorgt dafür, dass die Website „Dashboard“ statt „Anmelden“ anzeigt; wird bei der Abmeldung entfernt.</li>
</ul>
<h2>Besuch der Website</h2>
<p>Wenn Sie die Website besuchen, verarbeiten unsere Server Ihre IP-Adresse, die aufgerufene Seite, Datum und Uhrzeit sowie den User-Agent Ihres Browsers, um die Website auszuliefern und vor Missbrauch zu schützen (Art. 6 Abs. 1 lit. f DSGVO). Server-Logs werden höchstens 14 Tage gespeichert.</p>
<h2>Historische Wartelisten-Einträge</h2>
<p>Allyfolio ist zur Registrierung geöffnet; wir erheben keine neuen Wartelisten-Anmeldungen mehr, um über den Start oder Frühbucherpreise zu informieren. Falls Sie sich früher auf die Warteliste gesetzt haben, speichern wir Ihre E-Mail-Adresse, Ihre Sprache sowie den Zeitpunkt der Anmeldung und der Bestätigung (Double-Opt-in) ausschließlich zur Bearbeitung dieses historischen Eintrags (Art. 6 Abs. 1 lit. a DSGVO, damalige Einwilligung). Sie können die Löschung jederzeit formlos unter ${MAIL} verlangen.</p>
<h2>Kostenloser Scan</h2>
<p>Für einen kostenlosen Scan verarbeiten wir die eingegebene URL und Ihre IP-Adresse (zur Begrenzung von Missbrauch; höchstens eine Stunde im Arbeitsspeicher). Die Scan-Ergebnisse werden Ihnen angezeigt und keiner Person zugeordnet.</p>
<h2>Konten</h2>
<p>Wenn Sie ein Konto anlegen, verarbeiten wir Ihre E-Mail-Adresse, Ihren Namen (optional), einen Passwort-Hash (niemals das Passwort selbst), Ihre Sprache, Team-Mitgliedschaften, Einladungen und Anmeldesitzungen, um den Dienst zu erbringen (Art. 6 Abs. 1 lit. b DSGVO). Sie können alle diese Daten in den Einstellungen als Datei herunterladen („Meine Daten herunterladen“) und Ihr Konto dort jederzeit löschen.</p>
<h2>Scan-Daten</h2>
<p>Für überwachte Websites speichern wir die Adresse der Website, den Inhaberschaftsnachweis, die gescannten Seiten, die gefundenen Probleme (einschließlich kurzer HTML-Ausschnitte der betroffenen Elemente) sowie die von Ihnen erstellten Berichte und Erklärungsentwürfe. Gescannte Seiten können zufällig personenbezogene Daten enthalten, die auf Ihrer Website veröffentlicht sind; für diese Inhalte sind Sie verantwortlich, und wir verarbeiten sie in Ihrem Auftrag gemäß unserem <a href="/de/avv">Auftragsverarbeitungsvertrag (AVV)</a>. Die Scan-Historie wird 12 Monate (Starter) bzw. 24 Monate (Business, Agency) gespeichert und danach gelöscht – oder früher, wenn Sie eine Website oder Ihr Konto löschen.</p>
<h2>Abrechnung</h2>
<p>Zahlungen, Rechnungen und EU-Umsatzsteuer wickelt <strong>Paddle.com Market Ltd</strong> (Vereinigtes Königreich) als Merchant of Record ab. Unser Bestellprozess wird von unserem Online-Wiederverkäufer Paddle.com durchgeführt: Paddle ist Verkäufer, erhebt die Zahlungsdaten, stellt Rechnungen aus und kümmert sich um die Umsatzsteuer. Paddle verarbeitet Ihre Zahlungs- und Abrechnungsdaten als eigenständiger Verantwortlicher nach seiner eigenen Datenschutzerklärung. Wir erhalten Ihre Kunden- und Abonnement-IDs, Tarif, Status und Abrechnungszeitraum, nicht aber Ihre Kartendaten.</p>
<h2>E-Mail</h2>
<p>Transaktions-E-Mails (Anmeldelinks, Passwort-Zurücksetzungen, Einladungen, Benachrichtigungen, Bestätigungen von Kontoänderungen) werden über <strong>Resend</strong> von Servern in der EU (Region Irland) versendet. E-Mails, die Sie an ${MAIL} senden, gehen über <strong>Cloudflare</strong> Email Routing ein und werden an unser Postfach weitergeleitet.</p>
<p>Wenn Sie oder Ihr Team Barrierefreiheitsberichte per E-Mail versenden (einmalig oder regelmäßig), werden die E-Mail-Adressen der Berichtsempfänger über <strong>Resend</strong> verarbeitet, um diese Berichte zuzustellen. Wir führen ein Versandprotokoll (Empfänger, Zeitpunkt, Status), damit Sie sehen, was versendet wurde; Empfänger können regelmäßige Berichte über den Link in jeder E-Mail abbestellen.</p>
<h2>Auftragsverarbeiter</h2>
<ul>
<li><strong>Hetzner Online GmbH</strong> (Deutschland): App-Server, Datenbank und Backups in Falkenstein, Deutschland.</li>
<li><strong>Cloudflare, Inc.</strong>: Auslieferung der Website allyfolio.com, DNS und Weiterleitung eingehender E-Mails. Daten können außerhalb der EU verarbeitet werden; abgesichert durch die EU-Standardvertragsklauseln und das EU-US Data Privacy Framework.</li>
<li><strong>Resend</strong> (Plus Five Five, Inc.): Versand von Transaktions-E-Mails; EU-Region; Übermittlungen abgesichert durch Standardvertragsklauseln.</li>
<li><strong>Paddle.com Market Ltd</strong>: Zahlungen, Rechnungen und EU-Umsatzsteuer als Merchant of Record (eigenständiger Verantwortlicher, siehe oben; <a href="https://www.paddle.com/legal/privacy" hreflang="en">Datenschutzerklärung von Paddle</a>).</li>
</ul>
<p>Backups unserer Datenbank werden auf unseren Servern in Falkenstein, Deutschland, gespeichert, bei der Übertragung verschlüsselt und höchstens 30 Tage aufbewahrt.</p>
<h2>Sicherheit</h2>
<p>Wir schützen personenbezogene Daten durch geeignete technische und organisatorische Maßnahmen, darunter TLS-Verschlüsselung aller Verbindungen, gesalzene Passwort-Hashes, Zugriffskontrollen und eine strikte Trennung der Kundendaten nach Teams.</p>
<h2>Ihre Rechte</h2>
<p>Nach der DSGVO haben Sie das Recht auf Auskunft, Berichtigung, Löschung, Einschränkung der Verarbeitung und Datenübertragbarkeit, das Recht, einer auf berechtigte Interessen gestützten Verarbeitung zu widersprechen, sowie das Recht, Einwilligungen zu widerrufen. Außerdem können Sie sich bei einer Datenschutz-Aufsichtsbehörde beschweren. Wir beantworten Anfragen innerhalb eines Monats. Kontakt: ${MAIL}.</p>` },
  terms: { eyebrow: 'legal', title: 'Nutzungsbedingungen', description: 'Nutzungsbedingungen für Allyfolio: was der Dienst leistet und was nicht, Inhaberschaftsnachweis, Zahlung über Paddle, Haftung und Kündigung.', html: `
${NOTE('/terms')}
<p>Diese Bedingungen gelten für die Nutzung von Allyfolio (allyfolio.com und app.allyfolio.com), betrieben von der Xiamen Miaoerduo Trading Co., Ltd. (厦门妙尔多商贸有限公司) (siehe <a href="/de/imprint">Impressum</a>; „wir“). Ihr Vertrag über den Dienst kommt mit der Xiamen Miaoerduo Trading Co., Ltd. zustande. Indem Sie ein Konto anlegen, einen Tarif kaufen oder Allyfolio anderweitig nutzen, stimmen Sie diesen Bedingungen zu. Sie gelten ausschließlich für Geschäftskunden; Allyfolio wird Verbrauchern nicht angeboten.</p>
<h2>1. Was Allyfolio leistet</h2>
<p>Allyfolio führt automatisierte Barrierefreiheitsprüfungen von Webseiten durch (axe-core, anhand der Erfolgskriterien der WCAG 2.2), speichert eine datierte Historie der Ergebnisse und unterstützt Sie bei der Erstellung von Berichten und eines Entwurfs Ihrer Erklärung zur Barrierefreiheit.</p>
<h2>2. Was Allyfolio nicht leistet</h2>
<ul>
<li>Automatisierte Tests finden nur einen Teil aller Barrieren – laut einer <a href="${DEQUE}" hreflang="en">Deque-Studie</a> rund 57 %. Eine manuelle Prüfung durch Menschen, auch durch Nutzerinnen und Nutzer assistiver Technologien, bleibt erforderlich.</li>
<li>Scan-Ergebnisse, Berichte und Erklärungsentwürfe sind <strong>kein Nachweis dafür, dass eine Website gesetzliche Anforderungen erfüllt</strong> – etwa aus dem European Accessibility Act, dem BFSG oder der EN 301 549 – und keine rechtliche Stellungnahme. Sie ersetzen weder ein Audit noch eine Rechtsberatung. Sie bleiben für Ihre Website und jede von Ihnen veröffentlichte Erklärung verantwortlich.</li>
<li>Allyfolio verändert Ihre Website nicht und stellt kein Overlay-Widget bereit.</li>
</ul>
<h2>3. Konten</h2>
<p>Sie müssen zutreffende Angaben machen und Ihr Passwort geheim halten. Sie sind für die Aktivitäten in Ihrem Konto und Ihrem Team verantwortlich. Team-Inhaber entscheiden, wer Mitglied ist.</p>
<h2>4. Scans und Inhaberschaftsnachweis</h2>
<ul>
<li>Monitoring, Scans mehrerer Seiten und vollständige Crawls stehen nur für Websites zur Verfügung, deren Inhaberschaft (oder Ihre Berechtigung zum Testen) Sie per DNS-TXT-Eintrag oder Meta-Tag <strong>nachgewiesen</strong> haben. Scannen Sie keine Websites, zu deren Prüfung Sie nicht berechtigt sind.</li>
<li>Der kostenlose Scan einer einzelnen Seite darf nur für öffentlich zugängliche Seiten und im Rahmen der angegebenen Nutzungsgrenzen verwendet werden.</li>
<li>Sie dürfen Allyfolio nicht nutzen, um Systeme zu überlasten, anzugreifen oder auszuforschen oder um nicht öffentliche Adressen zu erreichen.</li>
<li>Sie dürfen Allyfolio nicht für rechtswidrige Zwecke, Betrug oder Spam nutzen, nicht zur Verletzung von Rechten des geistigen Eigentums und nicht, um die Sicherheit des Dienstes zu beeinträchtigen (zum Beispiel durch Verbreitung von Schadsoftware, Suche nach Schwachstellen oder Scraping des Dienstes).</li>
</ul>
<h2>5. Preise, Zahlung und Kündigung</h2>
<p>Unser Bestellprozess wird von unserem Online-Wiederverkäufer Paddle.com durchgeführt. Paddle.com ist Merchant of Record für alle unsere Bestellungen. <strong>Paddle.com Market Ltd</strong> wickelt Zahlungen, Rechnungen und EU-Umsatzsteuer ab; für den Kauf gelten zusätzlich die <a href="${PADDLE_TERMS}" hreflang="en">Käuferbedingungen von Paddle</a>.</p>
<ul>
<li>Aktuelle Preise (in Euro, zzgl. MwSt.): Starter 19 €/Monat, Business 39 €/Monat, Agency 99 €/Monat; Einmal-Bericht 49 € (einmalige Zahlung für einen einzelnen Scan einer Website mit bis zu 100 Seiten). PDF-Berichte sind in allen Tarifen enthalten. Siehe <a href="/de/pricing">Preise</a>.</li>
<li>Abonnements werden monatlich im Voraus abgerechnet und verlängern sich jeden Monat automatisch, bis sie gekündigt werden. Sie können jederzeit im Bereich „Abrechnung“ der App zum Ende des laufenden Abrechnungszeitraums kündigen; es gibt keine Mindestlaufzeit.</li>
<li>Upgrades gelten sofort und werden anteilig berechnet; Downgrades gelten ab dem nächsten Abrechnungszeitraum.</li>
<li>Rückerstattung: Innerhalb von 30 Tagen nach jeder Zahlung können Sie eine vollständige Rückerstattung beantragen. Siehe <a href="/de/refund">Rückerstattung</a>.</li>
</ul>
<h2>6. Verfügbarkeit und Änderungen</h2>
<p>Wir streben eine hohe Verfügbarkeit an, sagen aber keinen unterbrechungsfreien Betrieb zu. Geplante Scans können sich durch Wartungsarbeiten oder durch die Ziel-Website verzögern. Wir dürfen Funktionen ändern, sofern der Kern des Dienstes, für den Sie zahlen, nicht wesentlich eingeschränkt wird; wesentliche Änderungen dieser Bedingungen kündigen wir mindestens 30 Tage im Voraus per E-Mail an.</p>
<h2>7. Haftung</h2>
<ul>
<li>Wir haften unbeschränkt bei Vorsatz und grober Fahrlässigkeit, bei Verletzung von Leben, Körper oder Gesundheit sowie nach dem zwingenden Produkthaftungsrecht.</li>
<li>Bei leichter Fahrlässigkeit haften wir nur für die Verletzung wesentlicher Vertragspflichten, begrenzt auf den vertragstypischen, vorhersehbaren Schaden.</li>
<li>In allen übrigen Fällen ist unsere Gesamthaftung je Vertragsjahr, soweit gesetzlich zulässig, auf die Entgelte begrenzt, die Sie in den zwölf Monaten vor dem haftungsbegründenden Ereignis für Allyfolio gezahlt haben (mindestens jedoch 100 €).</li>
<li>Für Bußgelder, Ansprüche oder Abmahnungen Dritter, die sich auf die Barrierefreiheit Ihrer Website stützen, haften wir nicht, es sei denn, sie beruhen auf Vorsatz oder grober Fahrlässigkeit unsererseits.</li>
</ul>
<h2>8. Datenschutz</h2>
<p>Siehe die <a href="/de/privacy">Datenschutzerklärung</a>. Soweit wir personenbezogene Daten in Ihrem Auftrag verarbeiten (zum Beispiel Inhalte gescannter Seiten), gilt der <a href="/de/avv">Auftragsverarbeitungsvertrag (AVV)</a>.</p>
<h2>9. Kündigung und Sperrung</h2>
<p>Sie können Ihr Konto jederzeit in den Einstellungen löschen; ein aktives Abonnement wird dabei gleichzeitig gekündigt. Wir dürfen Konten sperren oder kündigen bei erheblichen oder wiederholten Verstößen gegen diese Bedingungen (insbesondere Abschnitt 4), bei Zahlungsverzug oder bei einem Betrugs- oder Sicherheitsrisiko.</p>
<h2>10. Geistiges Eigentum</h2>
<p>Wir und unsere Lizenzgeber behalten alle Rechte an Allyfolio, einschließlich Software, Design und Inhalten. Sie behalten alle Rechte an Ihren Websites und Daten und räumen uns die Rechte ein, die erforderlich sind, um Ihre Seiten zu scannen und den Dienst für Sie zu erbringen.</p>
<h2>11. Kontakt</h2>
<p>Fragen zu diesen Bedingungen, Ihrem Konto oder einem Kauf: ${MAIL}.</p>
<h2>12. Schlussbestimmungen</h2>
<p>Es gilt deutsches Recht unter Ausschluss des UN-Kaufrechts (CISG). Gerichtsstand für Kaufleute ist der Sitz des Anbieters. Sollte eine Bestimmung unwirksam sein, bleiben die übrigen Bestimmungen wirksam.</p>` },
  dpa: { eyebrow: 'legal', title: 'Auftragsverarbeitungsvertrag (AVV)', description: 'Muster-Auftragsverarbeitungsvertrag (Art. 28 DSGVO) zwischen Allyfolio-Kunden und Allyfolio für personenbezogene Daten, die auf gescannten, öffentlich erreichbaren Webseiten veröffentlicht sind.', html: `
${NOTE('/dpa')}
<p><em>Muster.</em> Dieser Vertrag nach Art. 28 DSGVO gilt zwischen Ihnen als Kunden („Verantwortlicher“) und der Xiamen Miaoerduo Trading Co., Ltd. (厦门妙尔多商贸有限公司), Room 907, No. 221 Jiahe Road, Siming District, Xiamen, Fujian, China (siehe <a href="/de/imprint">Impressum</a>; „Auftragsverarbeiter“), wenn Sie Allyfolio nutzen. Er wird Bestandteil des Vertrags, wenn Sie die <a href="/de/terms">Nutzungsbedingungen</a> akzeptieren. Wenn Sie eine unterschriebene und gestempelte Fassung benötigen, schreiben Sie an ${MAIL}.</p>
<p>Allyfolio prüft nur öffentlich erreichbare Webseiten, deren Inhaberschaft Sie bestätigt haben, beziehungsweise – beim kostenlosen Einzelscan – die von Ihnen angegebene öffentliche Seite. Allyfolio greift nicht auf Kundenkonten, Formulareingaben, interne Datenbanken oder nicht öffentliche Bereiche zu und erhebt nicht gezielt personenbezogene Daten von Endkundinnen und Endkunden. Auf öffentlich zugänglichen Seiten können jedoch zufällig veröffentlichte personenbezogene Daten erscheinen; diese verarbeitet der Auftragsverarbeiter ausschließlich im Auftrag des Verantwortlichen, wie unten beschrieben.</p>
<p>Die Allyfolio-App, ihre Datenbank und Backups laufen auf Servern der Hetzner Online GmbH in Falkenstein, Deutschland (EU). Die Website allyfolio.com und der eingehende Verkehr können über das Edge-Netzwerk von Cloudflare ausgeliefert werden. Zahlungen, Rechnungen und die EU-Umsatzsteuer wickelt <strong>Paddle.com Market Ltd</strong> als Merchant of Record ab und handelt dabei als eigenständiger Verantwortlicher (nicht als Unterauftragsverarbeiter nach diesem Vertrag; siehe <a href="/de/privacy">Datenschutzerklärung</a>).</p>
<h2>1. Gegenstand, Dauer und Art der Verarbeitung</h2>
<p>Der Auftragsverarbeiter scannt Webseiten, die der Verantwortliche bestätigt hat, speichert die Ergebnisse und erstellt Berichte für den Verantwortlichen. Die Verarbeitung dauert so lange wie der Vertrag, zuzüglich der unten genannten Speicherfristen.</p>
<h2>2. Arten von Daten und betroffene Personen</h2>
<ul>
<li>Personenbezogene Daten, die zufällig auf den gescannten, öffentlich erreichbaren Seiten veröffentlicht sind (zum Beispiel Namen, E-Mail-Adressen oder Fotos von Mitarbeitenden oder anderen Personen) und in HTML-Ausschnitten, Screenshots oder Seitentiteln der Scan-Ergebnisse erscheinen.</li>
<li>E-Mail-Adressen und Namen von Teammitgliedern, die der Verantwortliche einlädt.</li>
</ul>
<h2>3. Weisungen</h2>
<p>Der Auftragsverarbeiter verarbeitet die Daten nur auf dokumentierte Weisung des Verantwortlichen – die Konfiguration von Websites, Prüfungen, Berichten und Team im Dashboard –, sofern das Recht der EU oder eines Mitgliedstaats nichts anderes verlangt.</p>
<h2>4. Vertraulichkeit</h2>
<p>Alle Personen mit Zugang zu den Daten sind zur Vertraulichkeit verpflichtet.</p>
<h2>5. Sicherheit (Art. 32 DSGVO)</h2>
<ul>
<li>Hosting in Deutschland (Hetzner, Falkenstein); verschlüsselte Verbindungen (TLS) für jeden Zugriff.</li>
<li>Zugang zum Dashboard nur nach Anmeldung; Passwörter als gesalzene Hashes gespeichert; Sitzungen können beendet werden; Links zum Zurücksetzen des Passworts sind einmalig verwendbar und laufen nach 60 Minuten ab.</li>
<li>Strikte Trennung der Kundendaten nach Team; Bestätigung der Inhaberschaft vor Website-Prüfungen.</li>
<li>Der Scanner ist durch einen Egress-Proxy von internen Netzen getrennt und lässt nur öffentliche Adressen zu.</li>
<li>Tägliche Backups mit begrenzter Aufbewahrung; nachvollziehbare, hash-verkettete Scan-Historie, wobei die jeweils neuesten Ketten-Hashes einmal täglich außerhalb des Standorts gespeichert werden.</li>
</ul>
<h2>6. Unterauftragsverarbeiter</h2>
<p>Der Verantwortliche stimmt den folgenden Unterauftragsverarbeitern zu: Hetzner Online GmbH (Hosting, Falkenstein, Deutschland); Resend (Transaktions-E-Mails, EU-Region); Cloudflare, Inc. (DNS und eingehende E-Mail). Der Auftragsverarbeiter informiert den Verantwortlichen über beabsichtigte Änderungen mindestens 30 Tage im Voraus per E-Mail; der Verantwortliche kann aus wichtigem Grund widersprechen und kündigen.</p>
<h2>7. Unterstützung</h2>
<p>Der Auftragsverarbeiter unterstützt den Verantwortlichen bei der Beantwortung von Betroffenenanfragen und bei der Erfüllung seiner Pflichten nach Art. 32–36 DSGVO, soweit die Art der Verarbeitung es zulässt. Daten können jederzeit aus dem Dashboard exportiert werden.</p>
<h2>8. Verletzungen des Schutzes personenbezogener Daten</h2>
<p>Der Auftragsverarbeiter benachrichtigt den Verantwortlichen unverzüglich und nach Möglichkeit innerhalb von 48 Stunden, nachdem er von einer Verletzung des Schutzes personenbezogener Daten Kenntnis erlangt hat, die Daten des Verantwortlichen betrifft.</p>
<h2>9. Löschung und Rückgabe</h2>
<p>Am Ende des Vertrags oder wenn der Verantwortliche eine Website oder das Konto löscht, löscht der Auftragsverarbeiter die Daten. Backups werden innerhalb von 30 Tagen überschrieben. Vor der Löschung kann der Verantwortliche die Daten exportieren.</p>
<h2>10. Prüfungen</h2>
<p>Der Auftragsverarbeiter stellt die Informationen bereit, die nötig sind, um die Erfüllung der Pflichten nach Art. 28 DSGVO nachzuweisen, und ermöglicht angemessene Prüfungen, in der Regel durch schriftliche Auskünfte, mit einer Ankündigungsfrist von mindestens 30 Tagen.</p>` },
  imprint: { eyebrow: 'legal', title: 'Impressum', description: 'Impressum (Anbieterkennzeichnung) für allyfolio.com.', html: `
<p><strong>Diese Übersetzung dient nur zur Information. Maßgeblich ist die englische Fassung.</strong> <a href="/imprint" hreflang="en">Zur englischen Fassung</a></p>
<h2>Anbieter</h2>
<p>Xiamen Miaoerduo Trading Co., Ltd. (厦门妙尔多商贸有限公司)<br />Room 907, No. 221 Jiahe Road<br />Siming District, Xiamen, Fujian<br />China</p>
<p>Gesellschaft mit beschränkter Haftung, eingetragen in der Volksrepublik China.<br />Einheitlicher Sozialkreditcode (Unified Social Credit Code): 91350203MAK7GQ50XC</p>
<h2>Geschäftsführer / gesetzlicher Vertreter</h2>
<p>Bai Yukun (白宇堃)</p>
<h2>Kontakt und Kundenservice</h2>
<p>E-Mail: ${MAIL}</p>
<h2>Zahlungen</h2>
<p>Zahlungen, Rechnungen und EU-Umsatzsteuer wickelt Paddle.com Market Ltd als Merchant of Record ab. Siehe unsere <a href="/de/terms">Nutzungsbedingungen</a>, die Regeln zur <a href="/de/refund">Rückerstattung</a> und die <a href="/de/privacy">Datenschutzerklärung</a>.</p>` },
  refund: { eyebrow: 'legal', title: 'Rückerstattung', description: 'Rückerstattung und Kündigung bei Allyfolio: volle Rückerstattung innerhalb von 30 Tagen nach jeder Zahlung, monatlich kündbare Abonnements, Abwicklung über Paddle.', html: `
${NOTE('/refund')}
<p>Diese Regeln gelten für alle Käufe von Allyfolio (Abonnements und Einmal-Bericht) bei der Xiamen Miaoerduo Trading Co., Ltd. Unser Bestellprozess wird von unserem Online-Wiederverkäufer Paddle.com durchgeführt. Paddle.com ist Merchant of Record für alle unsere Bestellungen; Rückerstattungen werden daher von Paddle abgewickelt.</p>
<h2>Rückerstattung innerhalb von 30 Tagen</h2>
<p>Innerhalb von <strong>30 Tagen</strong> nach jeder Zahlung – der ersten Zahlung für einen Tarif, einer monatlichen Verlängerung oder eines Einmal-Berichts – können Sie eine vollständige Rückerstattung beantragen. Eine Begründung ist nicht nötig.</p>
<h2>So beantragen Sie eine Rückerstattung</h2>
<ul>
<li>Beantragen Sie sie direkt bei Paddle unter <a href="${PADDLE_NET}" hreflang="en">paddle.net</a> (suchen Sie Ihre Bestellung mit der verwendeten E-Mail-Adresse und den Bestelldaten aus Ihrer Quittung), oder</li>
<li>schreiben Sie an ${MAIL} und nennen Sie die beim Kauf verwendete E-Mail-Adresse; wir leiten Ihren Antrag an Paddle weiter.</li>
</ul>
<p>Genehmigte Rückerstattungen zahlt Paddle auf das ursprüngliche Zahlungsmittel zurück. Wann der Betrag auf Ihrem Konto erscheint, hängt von Ihrer Bank bzw. Ihrem Kartenanbieter ab.</p>
<h2>Abonnement kündigen</h2>
<p>Abonnements (Starter 19 €/Monat, Business 39 €/Monat, Agency 99 €/Monat) werden monatlich abgerechnet und können jederzeit im Bereich „Abrechnung“ der App gekündigt werden. Die Kündigung wird zum Ende des laufenden Abrechnungszeitraums wirksam; danach fallen keine weiteren Kosten an. Möchten Sie auch die letzte Zahlung zurückerhalten, beantragen Sie dies wie oben beschrieben innerhalb von 30 Tagen nach dieser Zahlung.</p>
<h2>Weitere Informationen</h2>
<p>Siehe unsere <a href="/de/terms">Nutzungsbedingungen</a> und die <a href="${PADDLE_TERMS}" hreflang="en">Käuferbedingungen von Paddle</a>. Fragen: ${MAIL}.</p>` },

  statement: { eyebrow: 'legal', title: 'Erklärung zur Barrierefreiheit', description: 'Erklärung zur Barrierefreiheit für allyfolio.com: Zielstandard, Testmethoden, bekannte Einschränkungen und Feedback.', html: `
${NOTE('/accessibility-statement')}
<p>Wir möchten, dass allyfolio.com für alle nutzbar ist. Unser Ziel ist WCAG 2.2 Stufe AA.</p>
<h2>So testen wir</h2>
<ul>
<li>Vor jeder Veröffentlichung prüfen wir alle gebauten öffentlichen Seiten auf Englisch und Deutsch sowie die internen chinesischen Seiten automatisch mit axe-core. Diese Prüfungen umfassen auch Regeln zum Farbkontrast.</li>
<li>Zusätzlich prüfen wir mit Playwright die Website-Kopfzeile, einschließlich Tastaturfokus und Verhalten bei reduzierter Bewegung, auf der englischen und der chinesischen Startseite.</li>
</ul>
<p>Automatisierte Tests finden nur einen Teil der Probleme, daher prüfen wir Seiten auch manuell.</p>
<h2>Bekannte Einschränkungen</h2>
<ul>
<li>Das Formular für den kostenlosen Scan benötigt JavaScript, um einen Scan auszuführen und Ergebnisse anzuzeigen. Ohne JavaScript kann das Formular keinen Scan ausführen.</li>
</ul>
<h2>Kein Overlay</h2>
<p>Diese Website verwendet kein Overlay-Widget zur Barrierefreiheit.</p>
<h2>Feedback</h2>
<p>Wenn Sie auf eine Barriere stoßen, schreiben Sie bitte an ${MAIL}. Wir bemühen uns, innerhalb von 5 Werktagen zu antworten.</p>` },
};
export const prosePages: Record<Locale, Pages> = { ...base, de };
