---
title: "Warum Barrierefreiheits-Overlays eine Website nicht barrierefrei machen"
description: "Overlay-Widgets versprechen Barrierefreiheit mit einer Zeile JavaScript. Warum sie den zugrunde liegenden Code nicht beheben, warum viele Menschen mit Behinderungen sie meiden, und was Sie stattdessen tun können."
pubDate: 2026-10-21
author: "Das Allyfolio-Team"
tags: ["Overlays", "EAA", "WCAG"]
lang: "de"
---

Ein **Barrierefreiheits-Overlay** ist ein Skript eines Drittanbieters, das typischerweise mit einer Zeile Code eingebunden wird, eine Werkzeugleiste oder eine „Barrierefreiheits-Schaltfläche“ einblendet und versucht, Probleme im Browser der Besucherin oder des Besuchers zu beheben. Overlays werden oft als schnelle Antwort auf den [European Accessibility Act (EAA)](/eaa) und das deutsche [BFSG](/de/bfsg) verkauft. Das sind sie nicht.

*Dieser Beitrag ist allgemeine Information, keine Rechtsberatung.*

## Das Problem steckt in Ihrem Code

Barrierefreiheitsprobleme sitzen im HTML, CSS und JavaScript, das Sie ausliefern: eine Schaltfläche, die aus einem `div` gebaut ist, ein Formularfeld ohne Beschriftung, ein Checkout-Schritt, der den Tastaturfokus festhält, ein Bild, dessen Bedeutung nie beschrieben wird. Ein Overlay läuft *nach* dem Laden der Seite und muss raten, was die Seite bedeuten soll. Es kann nicht wissen, was ein Produktfoto zeigt, was ein vager Link sagen sollte oder wie Ihr eigener Datumsauswähler funktionieren soll.

Wenn die Vermutung falsch ist, kann die Seite *schwerer* zu nutzen sein als zuvor.

## Menschen mit Behinderungen bringen ihre eigenen Werkzeuge mit

Screenreader, Bildschirmlupen, Sprachsteuerung, Kontrastmodi und Browser-Zoom sind in Betriebssysteme und Browser integriert oder werden von den Menschen installiert, die darauf angewiesen sind. Die Werkzeugleiste eines Overlays verdoppelt diese Einstellungen weitgehend – und manche Overlays stören assistive Technik, etwa indem sie verändern, wie Inhalte angesagt werden. Viele Fachleute und Menschen mit Behinderungen haben Unternehmen öffentlich gebeten, keine Overlays einzusetzen.

## Das Recht verlangt barrierefreie Dienstleistungen, keine Widgets

Der EAA ([Richtlinie (EU) 2019/882](https://eur-lex.europa.eu/eli/dir/2019/882/oj)) und das BFSG stellen Anforderungen an die Dienstleistung selbst: Sie muss wahrnehmbar, bedienbar, verständlich und robust sein. In der Praxis messen Teams das an [EN 301 549 und den WCAG (EN)](/en-301-549-wcag). Ein Widget über einem nicht barrierefreien Checkout ändert den Checkout nicht.

## Was Sie stattdessen tun können

1. **Prüfen.** Beginnen Sie mit automatisierten Checks – etwa mit einem [kostenlosen Scan](/de/free-scan) – und prüfen Sie anschließend manuell, weil [automatisierte Tests nicht alles finden (EN)](/blog/what-automated-accessibility-testing-cant-catch).
2. **An der Quelle beheben.** Nutzen Sie native HTML-Elemente, beschriften Sie jedes Feld, liefern Sie aussagekräftige Alternativtexte und halten Sie den Fokus sichtbar und in einer logischen Reihenfolge.
3. **Weiter beheben.** Jede Veröffentlichung kann neue Probleme einführen. Geplante Prüfungen und ein datierter Nachweis der Korrekturen zeigen Ihren Fortschritt über die Zeit – siehe unsere [Tarife](/de/pricing).
4. **Prüfen Sie, ob Sie im Anwendungsbereich liegen.** [Wer ist betroffen? (EN)](/who-is-affected) und die [Ausnahme für Kleinstunternehmen (EN)](/microenterprise-exemption) erläutern die Regeln.

Allyfolio wird niemals ein Overlay in Ihre Website einfügen. Wir helfen Ihnen, Probleme in Ihrem eigenen Code zu finden und zu beheben.
