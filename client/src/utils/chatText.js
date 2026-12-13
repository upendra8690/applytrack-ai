// Turns the copilot's plain-text reply into blocks for safe rendering (no HTML is ever injected):
// paragraphs, "- " or "* " bullet lists, and **bold** spans inside either.

export function parseChatText(text) {
  const blocks = [];
  let paragraph = [];
  let list = null;

  const flushParagraph = () => {
    if (paragraph.length) blocks.push({ type: 'p', text: paragraph.join(' ') });
    paragraph = [];
  };
  const flushList = () => {
    if (list) blocks.push({ type: 'ul', items: list });
    list = null;
  };

  for (const raw of String(text ?? '').split(/\r?\n/)) {
    const line = raw.trim();
    const bullet = /^(?:[-*•]|\d+[.)])\s+(.*)$/.exec(line);
    if (!line) {
      flushParagraph();
      flushList();
    } else if (bullet) {
      flushParagraph();
      (list ??= []).push(bullet[1]);
    } else {
      flushList();
      paragraph.push(line.replace(/^#+\s*/, ''));
    }
  }
  flushParagraph();
  flushList();
  return blocks;
}

// Splits "**bold** text" into [{ bold: true, text: 'bold' }, { bold: false, text: ' text' }].
export function splitBold(text) {
  return String(text)
    .split(/(\*\*[^*]+\*\*)/g)
    .filter(Boolean)
    .map((part) =>
      part.startsWith('**') && part.endsWith('**') && part.length > 4
        ? { bold: true, text: part.slice(2, -2) }
        : { bold: false, text: part }
    );
}

const MAX_TURNS = 20;
const MAX_CHARS = 4000;
const MAX_TOTAL = 24000;

// The newest turns that fit the API's limits (20 turns, 4,000 characters each, 24,000 in total),
// starting with a user turn.
export function trimHistory(turns) {
  let kept = turns
    .slice(-MAX_TURNS)
    .map((turn) => ({ role: turn.role, content: turn.content.trim().slice(0, MAX_CHARS) }))
    .filter((turn) => turn.content);
  while (kept.reduce((sum, turn) => sum + turn.content.length, 0) > MAX_TOTAL && kept.length > 1) {
    kept = kept.slice(1);
  }
  while (kept.length && kept[0].role !== 'user') kept = kept.slice(1);
  return kept;
}
