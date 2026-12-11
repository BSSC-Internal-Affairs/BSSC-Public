import { Fragment } from "react";

// Formatting is a small Markdown subset stored as plain text. It is rendered to React elements only
// (never HTML), so nothing typed by a member can inject markup:
//   **bold**  *italic*  __underline__  ~~strike~~  `code`  [text](https://link)
//   "## " heading, "- " bullet, "1. " numbered
const INLINE = /\*\*(.+?)\*\*|__(.+?)__|~~(.+?)~~|`([^`]+)`|\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)|\*(.+?)\*/;

export function Inline({ text }: { text: string }) {
  const out: React.ReactNode[] = [];
  let rest = text;
  let key = 0;
  while (rest) {
    const m = INLINE.exec(rest);
    if (!m) { out.push(rest); break; }
    if (m.index) out.push(rest.slice(0, m.index));
    const k = key++;
    if (m[1] !== undefined) out.push(<strong key={k} className="font-semibold text-slate-900"><Inline text={m[1]} /></strong>);
    else if (m[2] !== undefined) out.push(<u key={k}><Inline text={m[2]} /></u>);
    else if (m[3] !== undefined) out.push(<s key={k}><Inline text={m[3]} /></s>);
    else if (m[4] !== undefined) out.push(<code key={k} className="rounded bg-slate-100 px-1 py-0.5 text-[13px] text-slate-800">{m[4]}</code>);
    else if (m[5] !== undefined) out.push(<a key={k} href={m[6]} target="_blank" rel="noopener noreferrer" className="text-bssc-purple underline">{m[5]}</a>);
    else out.push(<em key={k}><Inline text={m[7]} /></em>);
    rest = rest.slice(m.index + m[0].length);
  }
  return <>{out.map((n, i) => <Fragment key={i}>{n}</Fragment>)}</>;
}

const BULLET = /^\s*-\s+(.*)$/;
const NUMBER = /^\s*\d+\.\s+(.*)$/;
const HEADING = /^\s*#{1,3}\s+(.*)$/;

// `special` lets a caller take over single lines (the ticket description turns link lines into buttons).
export function RichText({ text, className, special }: { text: string; className?: string; special?: (line: string, i: number) => React.ReactNode | null }) {
  const lines = text.replace(/\r\n/g, "\n").split("\n");
  const blocks: React.ReactNode[] = [];
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const custom = special?.(line, i);
    if (custom) { blocks.push(<Fragment key={i}>{custom}</Fragment>); continue; }
    const list = BULLET.test(line) ? { re: BULLET, ordered: false } : NUMBER.test(line) ? { re: NUMBER, ordered: true } : null;
    if (list) {
      const items: string[] = [];
      let j = i;
      while (j < lines.length && list.re.test(lines[j]) && !special?.(lines[j], j)) { items.push(lines[j].match(list.re)![1]); j++; }
      const Tag = list.ordered ? "ol" : "ul";
      blocks.push(
        <Tag key={i} className={`flex flex-col gap-1 pl-5 ${list.ordered ? "list-decimal" : "list-disc"}`}>
          {items.map((it, n) => <li key={n} className="break-words"><Inline text={it} /></li>)}
        </Tag>,
      );
      i = j - 1;
      continue;
    }
    const h = line.match(HEADING);
    if (h) { blocks.push(<p key={i} className="mt-1 text-[15px] font-semibold break-words text-slate-900"><Inline text={h[1]} /></p>); continue; }
    blocks.push(line.trim() ? <p key={i} className="break-words whitespace-pre-wrap"><Inline text={line} /></p> : <div key={i} className="h-1.5" />);
  }
  return <div className={className ?? "flex flex-col gap-1.5 text-sm leading-[19px] text-slate-700"}>{blocks}</div>;
}
