/**
 * Obsidian's `==Hervorhebung==`, rendered as `<mark>`.
 *
 * Markdown has no highlight syntax, so `==Text==` reaches the page as literal
 * equals signs. Obsidian treats it as a first-class mark, and it is the natural
 * way to pick a sentence out of a callout, so it is supported here — everywhere,
 * not only in callouts, because a syntax that works in one block and not the
 * next is worse than one that does not work at all.
 *
 * Runs on the parsed tree rather than the raw source, which means `==` inside
 * inline code or a fenced block is never touched: those are their own node
 * types and carry a `value` instead of children.
 */

/** Stands in for a `==` while a run of inline nodes is being paired up. */
const MARKER = Symbol('highlight-delimiter');

/**
 * Split the text children on `==`, leaving other inline nodes — emphasis, a
 * link, inline code — in place. Pairing has to happen across them, so that
 * `==Text mit **Fettdruck** darin==` is one highlight rather than two stray
 * delimiters either side of a bold word.
 */
function tokenize(children) {
  const tokens = [];

  for (const child of children) {
    if (child.type !== 'text') {
      tokens.push(child);
      continue;
    }

    child.value.split('==').forEach((part, index) => {
      if (index > 0) tokens.push(MARKER);
      if (part) tokens.push({ type: 'text', value: part });
    });
  }

  return tokens;
}

/**
 * `emphasis` carrying an `hName` is the documented way to reach a tag mdast has
 * no node for; the type is never seen in the output.
 */
function highlight(children) {
  return {
    type: 'emphasis',
    data: { hName: 'mark', hProperties: { className: ['markdown-highlight'] } },
    children
  };
}

function pair(tokens) {
  const children = [];
  let index = 0;

  while (index < tokens.length) {
    if (tokens[index] !== MARKER) {
      children.push(tokens[index]);
      index += 1;
      continue;
    }

    const close = tokens.indexOf(MARKER, index + 1);

    // An unmatched delimiter is what the author typed, so it stays as it is.
    if (close === -1) {
      children.push({ type: 'text', value: '==' });
      index += 1;
      continue;
    }

    const inner = tokens.slice(index + 1, close);

    // `====` highlights nothing; leave both delimiters alone.
    if (inner.length === 0) {
      children.push({ type: 'text', value: '====' });
      index = close + 1;
      continue;
    }

    children.push(highlight(inner));
    index = close + 1;
  }

  return children;
}

function visit(node) {
  if (!Array.isArray(node.children)) return;

  for (const child of node.children) visit(child);

  if (node.children.some((child) => child.type === 'text' && child.value.includes('=='))) {
    node.children = pair(tokenize(node.children));
  }
}

export function remarkHighlight() {
  return (tree) => visit(tree);
}
