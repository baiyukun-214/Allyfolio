// German BFSG SEO landing copy. Facts follow the English /bfsg explainer
// (checked against official texts in October 2026). Not legal advice.
export const bfsgDe = {
  title: 'BFSG – Barrierefreiheitsstärkungsgesetz für Online-Shops und Agenturen',
  description:
    'Was das BFSG und der European Accessibility Act für deutsche Online-Shops und Webagenturen bedeuten: Geltungsbereich, WCAG 2.1 AA und EN 301 549, Grenzen automatisierter Prüfungen und warum Overlay-Widgets nicht ausreichen.',
  eyebrow: 'Ratgeber',
  h1: 'BFSG und Barrierefreiheit: Was Online-Shops und Agenturen wissen sollten',
  lead: 'Das Barrierefreiheitsstärkungsgesetz (BFSG) setzt den European Accessibility Act in Deutschland um und gilt seit dem 28. Juni 2025. Diese Seite erklärt den Rahmen sachlich – und wozu kontinuierliche, automatisierte Prüfungen dienen können.',
  disclaimerLabel: 'Keine Rechtsberatung:',
  disclaimer:
    'Diese Seite ist allgemeine Information zur Orientierung und wurde im Oktober 2026 an den amtlichen Texten geprüft. Sie ist keine Rechtsberatung. Klären Sie Ihre eigene Situation mit einer rechtlichen Beratung.',
  scanCta: 'Eine Seite kostenlos scannen',
  agenciesCta: 'Für Agenturen',
  sampleStd: 'Standard-Beispielbericht (Deutsch)',
  sampleWl: 'White-Label-Beispielbericht (Deutsch, Agency-Tarif)',
  sourcesH: 'Amtliche Quellen',
  relatedH: 'Weiterlesen',
  faqH: 'Häufige Fragen',
};

export const bfsgFaqs: { q: string; a: string }[] = [
  {
    q: 'Was ist das BFSG?',
    a: 'Das Barrierefreiheitsstärkungsgesetz (BFSG) ist das deutsche Gesetz zur Umsetzung der Richtlinie (EU) 2019/882, des European Accessibility Act (EAA). Die technischen Einzelheiten stehen in der Verordnung zum Barrierefreiheitsstärkungsgesetz (BFSGV). Das BFSG gilt seit dem 28. Juni 2025.',
  },
  {
    q: 'Gilt das BFSG für meinen Online-Shop?',
    a: 'Das BFSG erfasst unter anderem Dienstleistungen im elektronischen Geschäftsverkehr, die gegenüber Verbraucherinnen und Verbrauchern nach dem 28. Juni 2025 erbracht werden – in der Praxis viele Online-Shops und Buchungsstrecken. Angebote, die sich nur an Unternehmen richten (B2B), sind keine Verbraucherdienstleistungen. Ob Ihr Angebot im Einzelfall erfasst ist, hängt von den gesetzlichen Tatbeständen ab; diese Seite ersetzt keine rechtliche Prüfung.',
  },
  {
    q: 'Welche Rolle spielen WCAG 2.1 AA und EN 301 549?',
    a: 'Die BFSGV verlangt unter anderem, dass Websites und Apps wahrnehmbar, bedienbar, verständlich und robust sind. In der Praxis nutzen viele Unternehmen EN 301 549 und die WCAG als technischen Maßstab. EN 301 549 V3.2.1 enthält WCAG 2.1 AA; neuere Fassungen nähern sich WCAG 2.2 an. Die Normen sind ein fachlicher Bezugspunkt und ersetzen keine rechtliche Bewertung.',
  },
  {
    q: 'Reicht ein Overlay-Widget aus, um den Pflichten nach dem BFSG nachzukommen?',
    a: 'Nein. Overlay-Widgets legen eine Schicht über die bestehende Website. Sie beheben typischerweise nicht die Ursachen im Code – etwa fehlende Beschriftungen, unzureichenden Kontrast oder eine unklare Tastaturbedienung – und ersetzen weder eine Prüfung der Seiten selbst noch die nötige manuelle Bewertung. Allyfolio verkauft kein Overlay-Widget.',
  },
  {
    q: 'Was kann eine automatisierte Prüfung leisten – und was nicht?',
    a: 'Automatisierte Tests finden nach einer Untersuchung von Deque rund 57 Prozent der Barrierefreiheitsprobleme. Der Rest – etwa aussagekräftige Alternativtexte, sinnvolle Fokusreihenfolge oder verständliche Inhalte – braucht eine Bewertung durch Menschen. Regelmäßige Scans helfen, typische maschinell erkennbare Fehler früh zu finden und Änderungen nachzuhalten. Sie sind kein vollständiges Audit und keine rechtliche Bewertung.',
  },
  {
    q: 'Was bietet Allyfolio Agenturen?',
    a: 'Im Agency-Tarif (99 €/Monat, zzgl. MwSt.) können Agenturen bis zu 15 Kundenwebsites überwachen, White-Label-PDF-Berichte im eigenen Branding erstellen, Kunden in Arbeitsbereiche gruppieren und zeitgesteuerte Berichte auch auf Deutsch versenden. App und Daten werden in Deutschland gehostet (Hetzner, Falkenstein). Innerhalb von 30 Tagen nach jeder Zahlung ist auf Anfrage eine volle Rückerstattung möglich.',
  },
];
