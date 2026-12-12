/**
 * Obsidian callouts, rendered the way Obsidian renders them.
 *
 *   > [!tip] Ein eigener Titel
 *   > Der Text der Box.
 *
 * The syntax is GitHub's alert syntax with three additions Obsidian makes: the
 * type is case-insensitive and comes from a much longer list, the rest of the
 * first line is a custom title, and a trailing `+` or `-` makes the box
 * foldable — open and closed respectively.
 *
 * Colours reuse the five alert tokens the theme already defines rather than
 * introducing one per callout type, so a new theme does not have to know about
 * any of this. The icon is attached in CSS, keyed off `data-callout`.
 */

/**
 * Every Obsidian type, mapped onto the colour it borrows and the title shown
 * when the author writes none. Titles are German because the rendered site is.
 *
 * One deliberate difference from Obsidian: `caution` keeps GitHub's red rather
 * than becoming an alias of the amber `warning`, because the theme's
 * `--color-caution` token is red and existing posts were written against it.
 */
const calloutTypes = new Map(Object.entries({
  note: { color: 'note', title: 'Notiz' },
  info: { color: 'note', title: 'Info' },
  todo: { color: 'note', title: 'To-do' },
  abstract: { color: 'tip', title: 'Zusammenfassung' },
  summary: { color: 'tip', title: 'Zusammenfassung', as: 'abstract' },
  tldr: { color: 'tip', title: 'Zusammenfassung', as: 'abstract' },
  tip: { color: 'tip', title: 'Tipp' },
  hint: { color: 'tip', title: 'Tipp', as: 'tip' },
  success: { color: 'tip', title: 'Erledigt' },
  check: { color: 'tip', title: 'Erledigt', as: 'success' },
  done: { color: 'tip', title: 'Erledigt', as: 'success' },
  important: { color: 'important', title: 'Wichtig' },
  example: { color: 'important', title: 'Beispiel' },
  question: { color: 'warning', title: 'Frage' },
  help: { color: 'warning', title: 'Frage', as: 'question' },
  faq: { color: 'warning', title: 'Frage', as: 'question' },
  warning: { color: 'warning', title: 'Warnung' },
  attention: { color: 'warning', title: 'Warnung', as: 'warning' },
  caution: { color: 'caution', title: 'Vorsicht' },
  failure: { color: 'caution', title: 'Fehlgeschlagen' },
  fail: { color: 'caution', title: 'Fehlgeschlagen', as: 'failure' },
  missing: { color: 'caution', title: 'Fehlgeschlagen', as: 'failure' },
  danger: { color: 'caution', title: 'Achtung' },
  error: { color: 'caution', title: 'Achtung', as: 'danger' },
  bug: { color: 'caution', title: 'Bug' },
  quote: { color: 'quote', title: 'Zitat' },
  cite: { color: 'quote', title: 'Zitat', as: 'quote' }
}));

const MARKER = /^\s*\[!([\w-]+)\]([+-]?)[ \t]*/;

/**
 * Take the nodes up to the first line break out of a paragraph. Those are the
 * callout's title — everything the author wrote after `[!tip]` on that line —
 * and they may be inline elements rather than plain text.
 */
function takeFirstLine(paragraph) {
  const taken = [];

  while (paragraph.children.length) {
    const node = paragraph.children[0];

    if (node.type === 'element' && node.tagName === 'br') {
      paragraph.children.shift();
      return taken;
    }

    if (node.type === 'text') {
      const index = node.value.indexOf('\n');
      if (index !== -1) {
        const head = node.value.slice(0, index);
        if (head) taken.push({ type: 'text', value: head });
        node.value = node.value.slice(index + 1);
        if (!node.value) paragraph.children.shift();
        return taken;
      }
    }

    taken.push(paragraph.children.shift());
  }

  return taken;
}

/**
 * Turn the newlines inside a callout into real line breaks.
 *
 * Markdown folds the lines of a block into one paragraph, so `> Zeile eins`
 * followed by `> Zeile zwei` arrives as a single text node with a `\n` in it and
 * renders as one run-on line. Obsidian keeps those lines apart, and a callout is
 * usually written as short lines that are meant to stay short — a quotation, an
 * address, the steps of a check — so the break is preserved here.
 *
 * Code keeps its own whitespace rules and is left alone.
 */
function preserveLineBreaks(node) {
  if (!Array.isArray(node.children)) return;
  if (node.type === 'element' && (node.tagName === 'pre' || node.tagName === 'code')) return;

  const children = [];

  for (const child of node.children) {
    // Whitespace-only text between two block elements is the serialiser's
    // indentation, not a line the author typed. Breaking on it would put a
    // stray <br> either side of every nested callout.
    if (child.type !== 'text' || !child.value.includes('\n') || !child.value.trim()) {
      preserveLineBreaks(child);
      children.push(child);
      continue;
    }

    const lines = child.value.split('\n');
    lines.forEach((line, index) => {
      if (index > 0) children.push({ type: 'element', tagName: 'br', properties: {}, children: [] });
      if (line) children.push({ type: 'text', value: line });
    });
  }

  node.children = children;
}

/** `> [!note]` on its own leaves an empty text node behind, not a title. */
function isBlank(nodes) {
  return nodes.every((node) => node.type === 'text' && !node.value.trim());
}

function transform(blockquote) {
  const paragraph = blockquote.children?.find(
    (item) => item.type === 'element' && item.tagName === 'p'
  );
  const marker = paragraph?.children?.[0];
  if (marker?.type !== 'text') return;

  const match = marker.value.match(MARKER);
  if (!match) return;

  const callout = calloutTypes.get(match[1].toLowerCase());
  if (!callout) return;

  const type = callout.as || match[1].toLowerCase();
  const fold = match[2];

  marker.value = marker.value.slice(match[0].length);
  const customTitle = takeFirstLine(paragraph);

  // A callout whose first line held nothing but the marker leaves an empty
  // paragraph behind; one written on a single line leaves none of its body.
  if (paragraph.children.length === 0) {
    blockquote.children = blockquote.children.filter((item) => item !== paragraph);
  }

  blockquote.properties ||= {};
  blockquote.properties.className = ['markdown-alert', `markdown-alert-${callout.color}`];
  blockquote.properties.dataCallout = type;

  for (const child of blockquote.children) preserveLineBreaks(child);

  const title = {
    type: 'element',
    tagName: fold ? 'summary' : 'p',
    properties: { className: ['markdown-alert-title'] },
    children: isBlank(customTitle) ? [{ type: 'text', value: callout.title }] : customTitle
  };

  if (fold) {
    blockquote.properties.className.push('markdown-alert-foldable');
    blockquote.children = [{
      type: 'element',
      tagName: 'details',
      properties: fold === '+' ? { open: true } : {},
      children: [title, ...blockquote.children]
    }];
    return;
  }

  blockquote.children.unshift(title);
}

function visit(node) {
  if (!Array.isArray(node.children)) return;

  for (const child of node.children) {
    if (child.type === 'element' && child.tagName === 'blockquote') transform(child);
    visit(child);
  }
}

export function rehypeAlerts() {
  return (tree) => visit(tree);
}
