---
title: Beiträge mit Astro Content Collections schreiben
description: Ein praxisnaher Arbeitsablauf für typisierte Beiträge, Entwürfe, Kategorien und Tags in Astro Narrow.
pubDate: 2026-06-26
categories:
  - Anleitungen
tags:
  - Alltagsrecht
toc: side
draft: true
---

Astro Narrow hält das Schreiben nah an reinem Markdown und nutzt zugleich Astro Content Collections, um das Frontmatter schon beim Build zu prüfen. Ein Beitrag ist eine `.md`- oder `.mdx`-Datei unter `src/content/posts/`; der Dateiname wird zum öffentlichen Slug.

## Beiträge mit eigenen Bildern als Ordner ablegen

Sobald ein Beitrag eigene Bilder hat, lohnt sich ein Ordner pro Beitrag. Der Ordnername wird dann zum Slug, und `index.md` enthält den Text:

```text
src/content/posts/
├── kurze-notiz.md                 → /posts/kurze-notiz/
└── mein-beitrag/                  → /posts/mein-beitrag/
    ├── index.md
    ├── bild.png
    └── cover.jpg
```

`_index.md` ist gleichwertig zu `index.md`: Obsidians Plugin *Folder Notes* legt die Ordner-Notiz unter diesem Namen an. Beide Schreibweisen führen zur selben URL, der Unterstrich taucht im Slug nicht auf.

Beide Formen funktionieren nebeneinander. Bilder daneben werden relativ referenziert – im Text wie im Frontmatter:

```markdown
---
title: "Mein Beitrag"
cover: "./cover.jpg"
---

![Bildunterschrift](./bild.png)
```

Astro verarbeitet diese Bilder beim Build: Sie werden optimiert, in moderne Formate umgewandelt und mit einem Hash im Dateinamen ausgeliefert. Für `cover` sind beide Varianten erlaubt – eine solche lokale Datei oder eine vollständige URL zu einem externen Bild.

## Mit dem kleinsten sinnvollen Frontmatter beginnen

Für einen Beitrag sind nur `title` und `pubDate` verpflichtend. Ergänze weitere Felder erst dann, wenn die Seite sie tatsächlich braucht.

```yaml title="src/content/posts/erste-notiz.md"
---
title: "Meine erste Notiz"
description: "Was ich beim Einrichten der Seite gelernt habe."
pubDate: 2026-06-26
categories: ["Notizen"]
tags: ["Astro", "Markdown"]
toc: "side"
---
```

`description` erscheint in den Listenkarten und in den Seiten-Metadaten. `updatedDate` lohnt sich, wenn eine größere Überarbeitung sichtbar sein soll. Ein `cover` ist optional; ohne Titelbild entsteht eine ruhigere, textorientierte Karte, die gut zu kurzen Notizen passt.

## Kategorien und Tags bewusst einsetzen

Kategorien beantworten die Frage „Was für ein Artikel ist das?“, während Tags die verwendeten Technologien oder Ideen beschreiben. Bewährt hat sich eine Kategorie und ein kleiner Satz präziser Tags:

- Kategorie: `Anleitungen`
- Tags: `Astro`, `Markdown`, `Content Collections`

Das Archiv ermittelt diese Begriffe aus den veröffentlichten Beiträgen. Es gibt kein Register, das gepflegt werden müsste – Schreibweise und Groß-/Kleinschreibung zählen aber trotzdem: `GitHub Pages` und `Github pages` gelten als zwei verschiedene Begriffe.

## Erst als Entwurf, dann veröffentlichen

Über die Sichtbarkeit entscheiden zwei Signale, und das Frontmatter hat Vorrang:

| Frontmatter | Ordnername | Ergebnis |
| --- | --- | --- |
| `draft: true` | beliebig | Entwurf |
| `draft: false` | beliebig | veröffentlicht |
| *fehlt* | `_mein-beitrag/` | Entwurf |
| *fehlt* | `mein-beitrag/` | veröffentlicht |

Im Alltag zählt die untere Hälfte der Tabelle. Ein neuer Beitrag entsteht als `_mein-beitrag/` und ist damit von Anfang an unveröffentlicht; veröffentlicht wird er, indem der Unterstrich aus dem Ordnernamen verschwindet. Am Frontmatter muss dafür nichts geändert werden:

```text
src/content/posts/
├── _mein-beitrag/                 → Entwurf, nicht öffentlich
└── mein-beitrag/                  → /posts/mein-beitrag/
```

Ausgenommen ist allein `_index.md`: Das ist der Dateiname der Ordner-Notiz und kein Entwurfsmerkmal. `mein-beitrag/_index.md` ist also veröffentlicht.

Führende Unterstriche tauchen ohnehin nie in einer URL auf. Ein mit `draft: false` erzwungener Beitrag in `_mein-beitrag/` liegt unter `/posts/mein-beitrag/` – die Adresse bleibt also dieselbe, wenn der Ordner später umbenannt wird.

Entwürfe erscheinen weder in den öffentlichen Listen noch im Archiv, in der Suche, in der Sitemap, im RSS-Feed oder in den Taxonomie-Zählungen. Da sie den Feed nie erreichen, lösen sie auch keine Newsletter-Mail aus.

Prüfe vor dem Veröffentlichen, ob die Beschreibung auch außerhalb des Artikels verständlich ist, ob die Taxonomie-Begriffe zur bisherigen Schreibweise passen und ob interne Links über `withBase()` erzeugt werden und damit den Basispfad berücksichtigen. Führe anschließend `pnpm build` aus; Schema-Fehler schlagen dann beim Build fehl, statt als kaputte Seite in Produktion zu landen.

---

# Warum ich als Schüler über Recht und Verwaltung schreibe

Recht und Verwaltung begegnen uns jeden Tag – oft ohne dass wir es überhaupt merken. Ob in der Schule, beim Abschluss eines Vertrags, im Straßenverkehr oder im Kontakt mit einer Behörde: Hinter vielen alltäglichen Situationen stehen Regeln, Gesetze und Verwaltungsverfahren.

Genau diese Themen interessieren mich.

Ich bin Schüler und beschäftige mich zunehmend mit den Grundlagen von Recht und Verwaltung. Dabei möchte ich nicht so tun, als hätte ich bereits alle Antworten. Im Gegenteil: Dieser Blog soll auch meinen eigenen Weg festhalten. Ich möchte mir Wissen aneignen, Zusammenhänge verstehen und dabei festhalten, was ich gelernt habe.

**In diesem Blog möchte ich mich aus der Sicht eines Schülers mit den Grundlagen von Recht und Verwaltung auseinandersetzen und dabei mein persönliches Verständnis dieser Themen teilen.**

Dabei soll es nicht nur um Paragraphen und Fachbegriffe gehen. Mich interessiert vor allem die Frage, wie Recht und Verwaltung im Alltag tatsächlich funktionieren.

Was ist eigentlich ein Verwaltungsakt? Warum gibt es bestimmte Verfahren? Was darf eine Schule entscheiden? Wie entsteht eine kommunale Satzung? Und was passiert eigentlich hinter den Kulissen einer Behörde?

Diesen und vielen weiteren Fragen möchte ich hier nachgehen.

## Was euch hier erwartet

Der Blog soll verschiedene Bereiche miteinander verbinden.

In **„Paragraph des Monats“** möchte ich einzelne Vorschriften vorstellen und versuchen, sie anhand einfacher Beispiele aus dem Alltag verständlich zu machen.

Bei **„Ein Fall, ein Schema“** soll es um konkrete Fälle gehen, bei denen man selbst überlegen kann: Wie würde ich diesen Fall rechtlich lösen?

Außerdem möchte ich über **Verwaltung und Kommunalpolitik** schreiben. Mich interessiert, wie Entscheidungen in einer Gemeinde entstehen, wie Verwaltungsverfahren ablaufen und wie Bürgerinnen und Bürger mit Behörden in Kontakt kommen.

Und natürlich soll auch der **Schulalltag** nicht zu kurz kommen. Gerade dort ergeben sich viele interessante Fragen, bei denen Recht und Alltag direkt aufeinandertreffen.

Vielleicht wird aus diesen Ideen im Laufe der Zeit noch etwas ganz anderes. Das gehört für mich zu diesem Blog dazu.

## Lernen, verstehen und ausprobieren

Ich sehe diesen Blog nicht als fertiges Nachschlagewerk. Vielmehr möchte ich meinen eigenen Lernprozess dokumentieren.

Wenn ich einen Begriff zum ersten Mal verstehe, einen interessanten Fall entdecke oder bei einem Thema merke, dass die Realität komplizierter ist als zunächst gedacht, möchte ich darüber schreiben.

Dabei ist mir wichtig, zwischen meiner persönlichen Einschätzung und der tatsächlichen Rechtslage zu unterscheiden. Die Beiträge entstehen aus meiner Perspektive als Schüler und ersetzen selbstverständlich keine professionelle Rechtsberatung.

Vielleicht findet ihr hier deshalb nicht immer die endgültige Antwort. Aber hoffentlich findet ihr interessante Fragen, verständliche Erklärungen und den einen oder anderen Gedanken, über den es sich lohnt, weiter nachzudenken.

## Und was hat das mit Schule zu tun?

Ziemlich viel.

Schule ist schließlich der Ort, an dem ich gerade lerne – nicht nur für Prüfungen, sondern auch darüber, welche Themen mich langfristig interessieren.

Recht und Verwaltung gehören für mich inzwischen dazu. Deshalb möchte ich diesen Blog nutzen, um mein Interesse zu vertiefen, Erfahrungen zu sammeln und gleichzeitig anderen einen einfachen Zugang zu diesen Themen zu ermöglichen.

Das hier ist also kein Blog von jemandem, der schon alles weiß.

**Es ist der Blog eines Schülers, der herausfinden möchte, wie Recht und Verwaltung funktionieren – und dabei andere ein Stück mitnehmen möchte.**

Das ist der Anfang.

Mal sehen, wohin der Weg führt.

---

Wenn man online wissen will, was ein Verwaltungsakt ist, findet man grob zwei Sorten Text. Die eine ist für Jurastudenten geschrieben und setzt voraus, dass man den Rest schon kennt. Die andere kommt von Behörden und erklärt nicht, sondern informiert – korrekt, vollständig und meistens unverständlich.

Was fehlt, ist die dritte Sorte: Notizen von jemandem, der sich das gerade selbst erarbeitet und sich noch daran erinnert, was am Anfang unklar war.

Genau das soll hier stehen.

## Wer das schreibt

Ich bin Maximilian, besuche die 12. Klasse eines Gymnasiums in Bayern und habe meine Schwerpunkte in Wirtschaft und Recht sowie Informatik. Ab September 2027 möchte ich eine Ausbildung zum Verwaltungsfachangestellten beginnen. Recht ist für mich also nicht das Thema, das ich mir für einen Blog zugelegt habe, sondern das, womit ich beruflich zu tun haben will.

Was ich nicht bin: Jurist. Alles, was hier steht, ist mein Verständnisstand, nicht der Stand der Rechtsprechung. Wenn ich etwas falsch oder zu verkürzt darstelle, freue ich mich über eine Nachricht.

## Worüber ich schreiben will

**Recht im Schulalltag.** Was darf die Schule, was nicht? Welche Verträge schließt man als Schüler, ohne es zu merken? Was passiert eigentlich, wenn man eine Note anficht? Bei diesen Fragen bin ich nicht Beobachter, sondern selbst betroffen.

**Verwaltung, übersetzt.** Was ist ein Verwaltungsakt? Warum dauern Verfahren so lange – und liegt das wirklich an Trägheit? Wie entsteht eine kommunale Satzung? Diese Antworten gibt es alle, nur selten in einer Sprache, die man ohne Vorwissen versteht.

**Das Werkzeug dahinter.** Wie Juristen denken: Gutachtenstil, Auslegung, Argumentation. Ich habe zwei Jahre Latein an einem Begabungsstützpunkt vertieft und debattiere gern – beides hat mehr mit Jura zu tun, als es zunächst aussieht.

## Wie oft

Lieber unregelmäßig und brauchbar als wöchentlich und dünn. Ich werde nichts veröffentlichen, das ich nicht selbst verstanden habe.

## Als Nächstes

Der erste richtige Beitrag handelt von einem Vertrag, den mein Jahrgang fast unterschrieben hätte. Es ging um eine Veranstaltung, um Vertragsstrafen und um die Frage, was eine Zusage wert ist, wenn sie an anderer Stelle wieder eingeschränkt wird. Ich habe dabei gelernt, wie stark einzelne Formulierungen darüber entscheiden, wer am Ende das Risiko trägt.