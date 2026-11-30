// German commercial-intent SEO landings. Not legal advice. No English twins.
export const deGuideOrder = [
  'bfsg-check',
  'shopware-barrierefreiheit',
  'shopify-bfsg',
  'accessibe-alternative',
] as const;
export type DeGuideKey = (typeof deGuideOrder)[number];

export interface DeGuideFaq { q: string; a: string }
export interface DeGuide {
  short: string;
  teaser: string;
  title: string;
  description: string;
  eyebrow: string;
  h1: string;
  lead: string;
  html: string;
  faqs: DeGuideFaq[];
}

const DISCLAIMER = 'Diese Seite ist allgemeine Information zur Orientierung, keine Rechtsberatung. Ob und in welchem Umfang das BFSG auf ein Angebot Anwendung findet, hängt vom Einzelfall ab.';

export const deGuides: Record<DeGuideKey, DeGuide> = {
  'bfsg-check': {
    short: 'Kostenloser BFSG-Check',
    teaser: 'Eine Seite Ihrer Website kostenlos auf typische Barrierefreiheitsfehler prüfen.',
    title: 'BFSG-Check kostenlos: Website auf Barrierefreiheit prüfen',
    description: 'Prüfen Sie eine Seite Ihrer Website kostenlos auf typische Barrierefreiheitsfehler. Was ein automatisierter BFSG-Check finden kann, wo seine Grenzen liegen und warum nach dem Launch eine regelmäßige Überwachung sinnvoll ist.',
    eyebrow: 'Prüfung',
    h1: 'Website auf Barrierefreiheit prüfen: ein kostenloser BFSG-Check',
    lead: 'Starten Sie mit dem kostenlosen Scan einer einzelnen, öffentlich erreichbaren Seite. Automatisierte Prüfungen machen typische, maschinell erkennbare Fehler sichtbar – und zeigen, wo danach eine menschliche Bewertung und eine regelmäßige Überwachung sinnvoll sind.',
    html: `
<p>${DISCLAIMER}</p>
<h2>Was der kostenlose Check prüft</h2>
<p>Der kostenlose Check von Allyfolio lädt <strong>eine von Ihnen angegebene, öffentlich erreichbare Seite</strong> einmal und prüft sie mit axe-core-Regeln, die Erfolgsbedingungen der WCAG zugeordnet sind. Typischerweise erkennt er zum Beispiel fehlende Beschriftungen, unzureichenden Farbkontrast, übersprungene Überschriftenebenen oder häufige ARIA-Fehler.</p>
<p>Er folgt keinen Links, crawlt nicht die übrige Website und kommt nicht von selbst wieder. Für den Einstieg ist das oft ausreichend: die Startseite, eine Produktseite oder der Warenkorb auf demselben Host. Eine ausführlichere Einordnung des gesetzlichen Rahmens finden Sie auf unserer Seite zum <a href="/de/bfsg">BFSG</a>.</p>
<h2>Was automatisierte Prüfungen nicht leisten</h2>
<p>Nach einer <a href="https://www.deque.com/automated-accessibility-testing-coverage/">Untersuchung von Deque</a> finden automatisierte Tests rund <strong>57&nbsp;%</strong> der Barrierefreiheitsprobleme. Der Rest – etwa aussagekräftige Alternativtexte, eine sinnvolle Fokusreihenfolge oder verständliche Inhalte – braucht eine Bewertung durch Menschen. Ein automatisierter Scan ist kein vollständiges Audit und keine rechtliche Bewertung.</p>
<h3>Warum nach dem Launch eine regelmäßige Prüfung sinnvoll ist</h3>
<p>Eine Website bleibt selten stehen. Neue Inhalte, Theme- oder Plugin-Updates, geänderte Formulare oder ein überarbeiteter Checkout können Fehler wieder einführen, die ein früherer Check bereits gefunden hatte. Ein einmaliges Ergebnis ist deshalb eine Momentaufnahme. Regelmäßige Scans helfen, typische maschinell erkennbare Regressionen früh zu sehen und Änderungen nachzuhalten.</p>
<h2>Was Sie nach dem kostenlosen Check tun können</h2>
<p>Wenn Sie über die einzelne Seite hinausgehen möchten, stehen drei klar getrennte Angebote zur Verfügung – jeweils zzgl. MwSt.:</p>
<ul>
<li><strong>Starter, 19&nbsp;€/Monat:</strong> eine Website, bis zu 100 Seiten, wöchentliche Scans und PDF-Berichte. Laufendes Monitoring, monatlich kündbar. Volle Rückerstattung auf Anfrage innerhalb von 30 Tagen nach jeder Zahlung.</li>
<li><strong>Einmal-Bericht, 49&nbsp;€ einmalig:</strong> eine Website, bis zu 100 Seiten, ein einzelner Scan und ein PDF-Bericht – ohne Abonnement.</li>
<li><strong>Agency-Tarif, 99&nbsp;€/Monat:</strong> bis zu 15 Kundenwebsites, <strong>White-Label-PDF-Berichte</strong> im Agentur-Branding, Kunden-Arbeitsbereiche und zeitgesteuerte Berichte, auch auf Deutsch. App und Daten werden in Deutschland gehostet (Hetzner, Falkenstein). Details: <a href="/de/fuer-agenturen">Für Agenturen</a>.</li>
</ul>
<p>Zwei deutsche Beispielberichte – nur Beispieldaten – stehen zum Herunterladen bereit. Der White-Label-Beispielbericht entspricht dem Agency-Tarif.</p>
<p>Zur Verarbeitung personenbezogener Daten, die zufällig auf öffentlich erreichbaren Seiten erscheinen können, siehe unseren <a href="/de/avv">Auftragsverarbeitungsvertrag (AVV)</a>.</p>`,
    faqs: [
      {
        q: 'Was ist ein kostenloser BFSG-Check bei Allyfolio?',
        a: 'Sie können eine einzelne, öffentlich erreichbare Seite angeben. Allyfolio lädt diese Seite einmal und prüft sie mit automatisierten axe-core-Regeln. Der Check folgt keinen Links und crawlt nicht die restliche Website. Er ersetzt keine manuelle Bewertung und keine rechtliche Prüfung.',
      },
      {
        q: 'Welche Fehler findet ein automatisierter Scan?',
        a: 'Typischerweise maschinell erkennbare Probleme wie fehlende Beschriftungen, unzureichenden Farbkontrast, übersprungene Überschriftenebenen oder häufige ARIA-Fehler. Nach einer Untersuchung von Deque finden automatisierte Tests rund 57 Prozent der Barrierefreiheitsprobleme. Der Rest braucht Menschen.',
      },
      {
        q: 'Reicht ein einmaliger Check aus?',
        a: 'Ein einmaliger Scan ist eine Momentaufnahme. Nach dem Launch können neue Inhalte, Updates oder Änderungen am Checkout typische Fehler wieder einführen. Regelmäßige Scans helfen, solche Regressionen nachzuhalten. Ein Scan ist kein vollständiges Audit.',
      },
      {
        q: 'Was kosten die weiteren Tarife?',
        a: 'Starter kostet 19 €/Monat, der Einmal-Bericht 49 € einmalig, der Agency-Tarif 99 €/Monat – jeweils zzgl. MwSt. White-Label-PDF-Berichte gehören zum Agency-Tarif. Innerhalb von 30 Tagen nach jeder Zahlung ist auf Anfrage eine volle Rückerstattung möglich. Bezahlte Tarife beginnen mit der ersten Zahlung.',
      },
    ],
  },
  'shopware-barrierefreiheit': {
    short: 'Shopware 6 und BFSG',
    teaser: 'Themes, Plugins und Inhaltspflege: typische Regressionen in Shopware-Shops nachhalten.',
    title: 'Shopware 6 Barrierefreiheit: BFSG, Themes und Plugins',
    description: 'Was das BFSG für Shopware-6-Shops und Agenturen bedeutet: typische Barrierefreiheits-Regressionen nach Theme- und Plugin-Updates, und wie regelmäßige automatisierte Prüfungen Änderungen nachhalten können.',
    eyebrow: 'Shopware 6',
    h1: 'Shopware 6 und das BFSG: Barrierefreiheit im Blick behalten',
    lead: 'Viele deutsche Online-Shops laufen auf Shopware 6. Theme- und Plugin-Updates, Erlebniswelten und neue Inhalte können die Bedienbarkeit verändern. Regelmäßige automatisierte Prüfungen helfen, typische Fehler nach solchen Änderungen zu erkennen.',
    html: `
<p>${DISCLAIMER}</p>
<h2>Warum Shopware-Shops regelmäßig geprüft werden sollten</h2>
<p>Shopware 6 ist in Deutschland weit verbreitet, oft mit einem individuellen Theme, mehreren Plugins und redaktionell gepflegten Erlebniswelten. Jede Änderung am Template, an JavaScript, an Formularen oder an der Darstellung von Produkt- und Listing-Seiten kann Beschriftungen, Kontraste, Fokusreihenfolge oder Tastaturbedienung beeinflussen.</p>
<p>Gerade nach einem Plugin-Update, einem Theme-Release oder einer größeren Inhaltspflege entstehen typische, maschinell erkennbare Fehler wieder – auch wenn ein früherer Check sie bereits gefunden hatte. Eine einmalige Prüfung zum Launch ist deshalb selten das Ende der Arbeit.</p>
<h2>Was das BFSG für viele Shopware-Shops bedeutet</h2>
<p>Das <a href="/de/bfsg">Barrierefreiheitsstärkungsgesetz (BFSG)</a> gilt seit dem 28. Juni 2025 und erfasst unter anderem Dienstleistungen im elektronischen Geschäftsverkehr gegenüber Verbraucherinnen und Verbrauchern. Ob ein konkreter Shop darunterfällt, hängt vom Angebot und von gesetzlichen Ausnahmen ab, etwa für bestimmte Kleinstunternehmen. Allyfolio bewertet das nicht rechtlich.</p>
<p>In der Praxis nutzen viele Teams <strong>WCAG 2.1 AA</strong> und <strong>EN 301 549</strong> als technischen Maßstab. Automatisierte Tests decken nur einen Teil der Anforderungen ab (laut Deque rund 57&nbsp;%). Eine manuelle Bewertung bleibt erforderlich.</p>
<h3>Was Allyfolio an einem Shopware-Shop prüft – und was nicht</h3>
<p>Allyfolio ist <strong>kein Shopware-Plugin</strong> und ändert den Shop nicht. Der Scanner prüft öffentlich erreichbare Seiten auf dem bestätigten Host (im Monitoring nach Bestätigung der Inhaberschaft). Er sendet keine Formulare ab, meldet sich nicht an und folgt nicht auf andere Domains. Interne Administration, hinter einer Anmeldung liegende Strecken oder Inhalte außerhalb des Hosts liegen außerhalb dieses Umfangs.</p>
<h2>Was Agenturen und Händler tun können</h2>
<p>Für Teams, die mehrere Shopware-Shops betreuen, sind wiederholbare Prüfungen und nachvollziehbare Berichte oft praktischer als ein einmaliger Screenshot. Im <strong>Agency-Tarif (99&nbsp;€/Monat, zzgl. MwSt.)</strong> können Agenturen bis zu 15 Kundenwebsites überwachen und <strong>White-Label-PDF-Berichte</strong> im eigenen Branding erzeugen. Wer nur eine Site regelmäßig prüfen möchte, findet im Starter-Tarif (19&nbsp;€/Monat) oder im Einmal-Bericht (49&nbsp;€ einmalig) einen kleineren Einstieg. Mehr dazu unter <a href="/de/fuer-agenturen">Für Agenturen</a> und beim <a href="/de/bfsg-check">kostenlosen BFSG-Check</a>.</p>
<p>App und Daten werden in Deutschland gehostet (Hetzner, Falkenstein). Zur Auftragsverarbeitung siehe den <a href="/de/avv">AVV</a>.</p>`,
    faqs: [
      {
        q: 'Gilt das BFSG für Shopware-Shops?',
        a: 'Viele an Verbraucherinnen und Verbraucher gerichtete Online-Shops können als Dienstleistungen im elektronischen Geschäftsverkehr unter das BFSG fallen. Das hängt vom konkreten Angebot und von gesetzlichen Ausnahmen ab. Diese Seite ersetzt keine rechtliche Prüfung.',
      },
      {
        q: 'Warum entstehen nach Plugin- oder Theme-Updates neue Fehler?',
        a: 'Updates können Templates, Skripte und Styles ändern. Dadurch gehen Beschriftungen, Kontraste oder die Tastaturbedienung leicht verloren, auch wenn sie vorher in Ordnung waren. Regelmäßige automatisierte Scans helfen, typische maschinell erkennbare Regressionen früh zu sehen.',
      },
      {
        q: 'Ist Allyfolio ein Shopware-Plugin?',
        a: 'Nein. Allyfolio ist ein Monitoring-Dienst, der öffentlich erreichbare Seiten prüft. Er installiert nichts im Shop, ändert keinen Code und ersetzt weder die Arbeit am Theme noch eine manuelle Bewertung.',
      },
      {
        q: 'Wie können Agenturen mehrere Shopware-Shops überwachen?',
        a: 'Im Agency-Tarif (99 €/Monat, zzgl. MwSt.) lassen sich bis zu 15 Kundenwebsites überwachen und White-Label-PDF-Berichte im Agentur-Branding erstellen. Innerhalb von 30 Tagen nach jeder Zahlung ist auf Anfrage eine volle Rückerstattung möglich.',
      },
    ],
  },
  'shopify-bfsg': {
    short: 'Shopify und BFSG',
    teaser: 'Theme-, App- und Inhaltsänderungen im Shopify-Shop regelmäßig auf typische Fehler prüfen.',
    title: 'Shopify und das BFSG: Barrierefreiheit im deutschen Online-Shop prüfen',
    description: 'Was das BFSG für deutsche Shopify-Shops bedeutet: typische Regressionen nach Theme- und App-Änderungen, der Unterschied zwischen öffentlich erreichbaren Shop-Seiten und dem Shopify-Checkout, und wie regelmäßige Prüfungen helfen.',
    eyebrow: 'Shopify',
    h1: 'Shopify und das BFSG: den Shop regelmäßig auf Barrierefreiheit prüfen',
    lead: 'Theme-Updates, Drittanbieter-Apps und neue Produktseiten können die Bedienbarkeit eines Shopify-Shops verändern. Ein automatisierter Check öffentlich erreichbarer Seiten hilft, typische Fehler nach solchen Änderungen zu erkennen – mit klaren Grenzen beim Checkout.',
    html: `
<p>${DISCLAIMER}</p>
<h2>Was das BFSG für viele Shopify-Shops bedeutet</h2>
<p>Shopify wird auch in Deutschland für den Verkauf an Endkundinnen und Endkunden genutzt. Das <a href="/de/bfsg">BFSG</a> kann Dienstleistungen im elektronischen Geschäftsverkehr erfassen, die gegenüber Verbraucherinnen und Verbrauchern erbracht werden. Ob ein konkreter Shop darunterfällt, ist eine rechtliche Frage im Einzelfall, unter anderem mit Blick auf gesetzliche Ausnahmen. Allyfolio gibt darüber keine rechtliche Einschätzung ab.</p>
<h2>Wo Theme, Apps und Inhalte typische Fehler verursachen</h2>
<p>Ein Shopify-Shop besteht selten nur aus dem Standard-Theme. Apps fügen Skripte, Overlays, Pop-ups, Bewertungen oder Filter hinzu. Theme-Updates und Änderungen an Produkt-, Collection- oder Content-Seiten können Beschriftungen, Kontraste, Fokus oder die Tastaturbedienung beeinflussen. Genau dort entstehen häufig maschinell erkennbare Regressionen – nicht nur beim ersten Launch, sondern nach jeder größeren Änderung.</p>
<h3>Was Allyfolio prüfen kann – und wo der Checkout endet</h3>
<p>Allyfolio prüft <strong>öffentlich erreichbare Seiten auf dem bestätigten Host</strong> (zum Beispiel Startseite, Produkt- und Collection-Seiten, Warenkorb oder redaktionelle Seiten, soweit sie ohne Anmeldung auf derselben Domain erreichbar sind). Der Scanner sendet keine Formulare ab, führt keine Käufe aus und folgt nicht auf andere Domains.</p>
<p>Der <strong>Shopify-Checkout</strong> liegt je nach Einrichtung ganz oder teilweise auf einer von Shopify betriebenen Domain oder in einem von Shopify kontrollierten Ablauf. Diese Strecken sind oft <strong>kein Bestandteil desselben Scans</strong>. Sie müssen gesondert betrachtet werden – automatisiert, soweit öffentlich erreichbar, und in jedem Fall auch manuell. Allyfolio behauptet nicht, den gesamten Checkout jedes Shopify-Shops abzudecken.</p>
<h2>Kontinuierliche Prüfung statt einer Momentaufnahme</h2>
<p>Wer nach einem Theme-Wechsel oder einer neuen App nur einmal prüft, sieht den Zustand dieses Tages. Ein wöchentlicher oder täglicher Scan der öffentlich erreichbaren Shop-Seiten macht typische Rückfälle sichtbarer. Den Einstieg bildet der <a href="/de/bfsg-check">kostenlose Check einer einzelnen Seite</a>. Für eine Site stehen Starter (19&nbsp;€/Monat) und der Einmal-Bericht (49&nbsp;€ einmalig) zur Verfügung, jeweils zzgl. MwSt.</p>
<p>Agenturen, die mehrere Shopify-Shops betreuen, finden im <strong>Agency-Tarif (99&nbsp;€/Monat, zzgl. MwSt.)</strong> White-Label-PDF-Berichte im eigenen Branding und Kunden-Arbeitsbereiche. Details: <a href="/de/fuer-agenturen">Für Agenturen</a>. App und Daten laufen in Deutschland (Hetzner, Falkenstein); siehe auch den <a href="/de/avv">AVV</a>.</p>`,
    faqs: [
      {
        q: 'Fällt ein Shopify-Shop unter das BFSG?',
        a: 'Viele an Verbraucherinnen und Verbraucher gerichtete Online-Shops können darunterfallen. Das hängt vom konkreten Angebot und von gesetzlichen Ausnahmen ab. Diese Seite ist keine rechtliche Bewertung.',
      },
      {
        q: 'Kann Allyfolio den Shopify-Checkout prüfen?',
        a: 'Allyfolio prüft öffentlich erreichbare Seiten auf dem bestätigten Host und folgt nicht auf andere Domains. Der Shopify-Checkout liegt häufig auf einer von Shopify betriebenen Domain oder in einem von Shopify kontrollierten Ablauf und ist dann kein Bestandteil desselben Scans. Diese Strecken brauchen eine gesonderte Betrachtung.',
      },
      {
        q: 'Warum können Apps die Bedienbarkeit beeinträchtigen?',
        a: 'Viele Apps fügen eigenes Markup, eigene Skripte oder Overlays ein. Das kann Beschriftungen, Fokus, Kontraste oder die Tastaturbedienung auf Produkt- und Content-Seiten verändern. Nach der Installation oder einem Update lohnt sich eine erneute Prüfung der öffentlich erreichbaren Seiten.',
      },
      {
        q: 'Was unterscheidet den Einmal-Bericht von der laufenden Überwachung?',
        a: 'Der Einmal-Bericht (49 € einmalig, zzgl. MwSt.) enthält einen einzelnen Scan und ein PDF. Starter (19 €/Monat) und der Agency-Tarif (99 €/Monat, zzgl. MwSt.) prüfen wiederholt und halten Änderungen nach. White-Label-Berichte gehören zum Agency-Tarif. Ein Scan ersetzt keine manuelle Bewertung.',
      },
    ],
  },
  'accessibe-alternative': {
    short: 'Overlay-Widgets und Alternativen',
    teaser: 'Warum ein Overlay typischerweise nicht die Arbeit am Quellcode ersetzt, und was Monitoring leistet.',
    title: 'accessiBe-Alternative in Deutschland: Overlay-Widgets und echte Prüfung',
    description: 'Warum Accessibility-Overlay-Widgets typischerweise nicht die Ursachen im Code beheben, was das für Prüfung, BFSG und Hosting in der EU bedeutet, und wie Allyfolio mit kontinuierlichen Scans und Berichten einen anderen Weg geht.',
    eyebrow: 'Overlays',
    h1: 'Overlay-Widgets ersetzen nicht die Arbeit an der Website',
    lead: 'Produkte wie accessiBe legen typischerweise eine zusätzliche Schicht über die bestehende Website. Das behebt in der Regel nicht die Ursachen im Quellcode. Allyfolio geht einen anderen Weg: öffentlich erreichbare Seiten regelmäßig prüfen, Ergebnisse dokumentieren – mit Hosting in Deutschland.',
    html: `
<p>${DISCLAIMER} Die folgenden Abschnitte beschreiben die Produktgattung der Overlay-Widgets sachlich und ohne Bewertung einzelner Unternehmen über öffentlich nachvollziehbare Eigenschaften der Gattung hinaus.</p>
<h2>Was ein Overlay-Widget typischerweise tut – und was nicht</h2>
<p>Accessibility-Overlay-Widgets werden meist als Skript in die bestehende Website eingebunden und legen eine zusätzliche Bedienoberfläche über die Seite. Bekannte Produkte dieser Gattung sind unter anderem accessiBe. Unabhängig vom Anbieter gilt: Die zugrunde liegende HTML-, CSS- und JavaScript-Struktur bleibt häufig unverändert. Fehlende Labels, unzureichender Kontrast oder eine unklare Tastaturbedienung bestehen dann auf der Seite selbst weiter – und genau diese Seite sehen assistive Techniken und, im Streitfall, eine Prüfung der Aufsicht.</p>
<p>Viele Nutzerinnen und Nutzer bringen bereits eigene Hilfsmittel mit (Screenreader, Vergrößerung, eigene Einstellungen). Eine zusätzliche Schicht kann damit in Konflikt geraten und ersetzt nicht die Nachbesserung im Code. Allyfolio verkauft kein Overlay-Widget. Einen englischen Überblick finden Sie unter <a href="/blog/why-accessibility-overlays-dont-work" hreflang="en">Why accessibility overlays don’t work (EN)</a>.</p>
<h2>Was Prüfung und das BFSG tatsächlich verlangen</h2>
<p>Das <a href="/de/bfsg">BFSG</a> und die BFSGV stellen Anforderungen an bestimmte Verbraucherdienstleistungen, unter anderem daran, Websites wahrnehmbar, bedienbar, verständlich und robust zu gestalten. In der Praxis dienen <strong>WCAG 2.1 AA</strong> und <strong>EN 301 549</strong> vielen Teams als technischer Maßstab. Ein Widget auf der bestehenden Seite ist nicht dasselbe wie die Arbeit an diesen Eigenschaften der Website selbst. Automatisierte Tests finden laut Deque rund 57&nbsp;% der Probleme; eine manuelle Bewertung bleibt nötig.</p>
<h2>DSGVO und Hosting in der EU</h2>
<p>Wer ein Drittskript einbindet, überträgt in der Regel Nutzungsdaten an den Anbieter dieses Skripts. Das wirft Fragen nach Verantwortlichkeit, Auftragsverarbeitung und Speicherort auf – unabhängig vom konkreten Produkt. Allyfolio scannt öffentlich erreichbare Seiten, speichert Ergebnisse für den Kunden und hostet App, Datenbank und Backups bei der <strong>Hetzner Online GmbH in Falkenstein, Deutschland</strong>. Die Website kann über Cloudflare ausgeliefert werden. Zahlungen wickelt Paddle als Merchant of Record ab. Einzelheiten stehen in der <a href="/de/privacy">Datenschutzerklärung</a> und im <a href="/de/avv">Auftragsverarbeitungsvertrag (AVV)</a>.</p>
<h2>Was Allyfolio stattdessen anbietet</h2>
<p>Allyfolio prüft Seiten, hält typische maschinell erkennbare Fehler nach und erzeugt PDF-Berichte. Der Einstieg ist der <a href="/de/bfsg-check">kostenlose Scan einer einzelnen Seite</a>. Für laufende Überwachung gibt es Starter (19&nbsp;€/Monat) und den <strong>Agency-Tarif (99&nbsp;€/Monat, zzgl. MwSt.)</strong> mit <strong>White-Label-PDF-Berichten</strong> im Agentur-Branding; ein Einmal-Bericht kostet 49&nbsp;€. Details für Agenturen: <a href="/de/fuer-agenturen">Für Agenturen</a>. Das ist ein Werkzeug für Tests und Dokumentation, keine Rechtsberatung und kein Ersatz für die Arbeit am Quellcode.</p>`,
    faqs: [
      {
        q: 'Warum ersetzen Overlay-Widgets keine Nachbesserung im Code?',
        a: 'Sie legen typischerweise eine Schicht über die bestehende Seite. Fehlende Beschriftungen, unzureichender Kontrast oder eine unklare Tastaturbedienung bleiben dann im Quellcode bestehen. Assistive Techniken und Prüfungen sehen in der Regel die Seite selbst, nicht nur das Widget.',
      },
      {
        q: 'Was ist mit accessiBe und ähnlichen Produkten gemeint?',
        a: 'accessiBe ist ein bekanntes Produkt der Gattung Accessibility-Overlay. Die auf dieser Seite beschriebenen Grenzen gelten für die Gattung: Ein eingebundenes Widget ersetzt typischerweise nicht die Arbeit an HTML, CSS und JavaScript der Website. Allyfolio verkauft kein Overlay-Widget.',
      },
      {
        q: 'Welche Rolle spielt das Hosting in der EU?',
        a: 'Wer Drittskripte einbindet, sollte klären, welche Daten wohin fließen. Allyfolio hostet App, Datenbank und Backups bei Hetzner in Falkenstein, Deutschland. Die Einzelheiten der Verarbeitung beschreibt der Auftragsverarbeitungsvertrag (AVV).',
      },
      {
        q: 'Was bietet Allyfolio anstelle eines Overlays?',
        a: 'Regelmäßige automatisierte Prüfung öffentlich erreichbarer Seiten, nachvollziehbare Scan-Historie und PDF-Berichte. White-Label-Berichte gehören zum Agency-Tarif (99 €/Monat, zzgl. MwSt.). Der Einstieg ist der kostenlose Scan einer einzelnen Seite. Das ersetzt weder die Arbeit am Code noch eine manuelle Bewertung.',
      },
    ],
  },
};
