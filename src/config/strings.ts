/**
 * Every piece of interface text on the site.
 *
 * The site is German-only, so this is a plain lookup rather than a translation
 * layer: `t('posts.title')`, with no locale argument threaded through.
 * Content strings (post titles, descriptions) live in the Markdown files; this
 * is only for the chrome around them.
 */

/** Value of the `lang` attribute on `<html>`. */
export const HTML_LANG = 'de';

/** Passed to Intl for dates and for sorting taxonomy terms. */
export const DATE_LOCALE = 'de-DE';

export const ui = {
  'archive.description': 'Alle Beiträge, sortiert nach Veröffentlichungsdatum.',
  'archive.filter.all': 'Alle',
  'archive.filter.categories': 'Kategorien',
  'archive.filter.empty': 'Keine Beiträge entsprechen diesen Filtern.',
  'archive.filter.label': 'Archiv filtern',
  'archive.filter.tags': 'Tags',
  'archive.results.prefix': 'Zeige',
  'archive.results.suffix': 'Beiträge',
  'archive.title': 'Archiv',
  'dock.back': 'Zurück',
  'dock.display': 'Anzeigeeinstellungen',
  'dock.display.close': 'Anzeigeeinstellungen schließen',
  'dock.display.reset': 'Standardbreite wiederherstellen',
  'dock.display.width': 'Seitenbreite',
  'dock.home': 'Startseite',
  'dock.top': 'Nach oben',
  'gallery.close': 'Schließen',
  'gallery.next': 'Nächstes Bild',
  'gallery.previous': 'Vorheriges Bild',
  'gallery.viewer': 'Bildbetrachter',
  'home.featuredProjects': 'Ausgewählte Projekte',
  'home.recentPosts': 'Neueste Beiträge',
  'home.viewAll': 'Alle anzeigen',
  'license.label': 'Lizenz',
  'nav.breadcrumb': 'Brotkrumennavigation',
  'nav.colorMode': 'Farbmodus umschalten',
  'nav.menu': 'Menü',
  'nav.search': 'Suche',
  'nav.theme': 'Design',
  'newsletter.description': 'Neue Beiträge per E-Mail — etwa einmal im Monat, kein Spam, jederzeit abbestellbar.',
  'newsletter.error': 'Bitte gib eine gültige E-Mail-Adresse ein.',
  'newsletter.failed': 'Die Anmeldung hat gerade nicht geklappt. Bitte versuche es später noch einmal.',
  'newsletter.label': 'Newsletter abonnieren',
  'newsletter.placeholder': 'deine@email.de',
  'newsletter.privacy': 'Datenschutz',
  'newsletter.submit': 'Abonnieren',
  'newsletter.success': 'Fast geschafft! Bitte bestätige die Anmeldung über den Link in deinem Postfach.',
  'newsletter.title': 'Newsletter',
  'notFound.action': 'Zurück zur Startseite',
  'notFound.description': 'Die gesuchte Seite existiert nicht.',
  'notFound.title': 'Seite nicht gefunden',
  'postNav.navigation': 'Beitragsnavigation',
  'postNav.next': 'Nächster',
  'postNav.previous': 'Vorheriger',
  'post.readingTime': 'Min. Lesezeit',
  'post.readingTimeLabel': 'Geschätzte Lesezeit',
  'post.updatedDate': 'Aktualisiert',
  'posts.description': 'Notizen, Essays und technische Beiträge.',
  'posts.title': 'Beiträge',
  'projects.description': 'Ausgewählte Projekte, Experimente und Notizen.',
  'projects.title': 'Projekte',
  'related.title': 'Ähnliche Beiträge',
  'search.close': 'Suche schließen',
  'search.empty': 'Tippen, um die Suche zu starten',
  'search.label': 'Suche',
  'search.loading': 'Index wird geladen',
  'search.noResults': 'Keine Ergebnisse gefunden',
  'search.placeholder': 'Inhalte durchsuchen',
  'series.chapterCount': 'Kapitel',
  'series.chapters': 'Kapitel',
  'series.description': 'Geordnete Lesepfade für fokussiertes Lernen.',
  'series.empty': 'Noch keine veröffentlichten Serien.',
  'series.label': 'Serie',
  'series.latestChapter': 'Neuestes Kapitel',
  'series.navigation': 'Serien-Kapitelnavigation',
  'series.nextChapter': 'Nächstes Kapitel',
  'series.previousChapter': 'Vorheriges Kapitel',
  'series.title': 'Serien'
} as const;

export type UiKey = keyof typeof ui;

export function t(key: UiKey) {
  return ui[key];
}
