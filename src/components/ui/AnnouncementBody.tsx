/* ══════════════════════════════════════════════════════════════════════════
   AnnouncementBody — το κείμενο μιας ανακοίνωσης από το Sanity (Βήμα 10)
   ──────────────────────────────────────────────────────────────────────────
   Παράγραφοι, λίστες, έντονα, πλάγια, σύνδεσμοι, και το συνημμένο PDF.
   Μόνο React elements, ποτέ innerHTML· οι σύνδεσμοι είναι ήδη φιλτραρισμένοι
   σε http(s)/mailto από το scripts/sanity-snapshot.mjs. Χωρίς `body` (παλιές
   ανακοινώσεις) δείχνει το απλό `text`.
   ══════════════════════════════════════════════════════════════════════════ */

import type { ReactNode } from "react";

import { formatFileSize, type Announcement, type TextBlock } from "@/data/announcements";

function spans(block: TextBlock) {
  return block.children.map((span, i) => {
    let node: ReactNode = span.text;
    if (span.marks.includes("em")) node = <em>{node}</em>;
    if (span.marks.includes("strong")) node = <strong className="font-semibold">{node}</strong>;
    const link = block.markDefs.find((m) => span.marks.includes(m._key));
    if (link) {
      const external = link.href.startsWith("http");
      node = (
        <a
          href={link.href}
          className="underline decoration-1 underline-offset-[3px] hover:decoration-2"
          {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
        >
          {node}
        </a>
      );
    }
    return <span key={span._key || i}>{node}</span>;
  });
}

export function AnnouncementBody({
  item,
  className = "",
  onNight = false,
}: {
  item: Pick<Announcement, "text" | "body" | "attachment">;
  className?: string;
  onNight?: boolean;
}) {
  const blocks = item.body ?? [];
  const groups: { list?: "bullet" | "number"; blocks: TextBlock[] }[] = [];
  for (const block of blocks) {
    const last = groups.at(-1);
    if (block.listItem && last?.list === block.listItem) last.blocks.push(block);
    else groups.push({ list: block.listItem, blocks: [block] });
  }

  return (
    <div className={`grid gap-y-3 ${className}`}>
      {blocks.length === 0 && item.text && <p>{item.text}</p>}
      {groups.map((group, i) => {
        if (!group.list) return group.blocks.map((b, j) => <p key={b._key || `${i}-${j}`}>{spans(b)}</p>);
        const List = group.list === "number" ? "ol" : "ul";
        return (
          <List key={i} className={`grid gap-y-1.5 pl-5 ${group.list === "number" ? "list-decimal" : "list-disc"}`}>
            {group.blocks.map((b, j) => (
              <li key={b._key || j}>{spans(b)}</li>
            ))}
          </List>
        );
      })}
      {item.attachment && (
        <p>
          <a
            href={item.attachment.url}
            target="_blank"
            rel="noopener noreferrer"
            className={`font-semibold underline decoration-1 underline-offset-[3px] hover:decoration-2 ${
              onNight ? "text-night-ink" : "text-ihu-green-dark"
            }`}
          >
            Συνημμένο αρχείο
          </a>{" "}
          <span className="whitespace-nowrap opacity-75">(PDF, {formatFileSize(item.attachment.size)})</span>
        </p>
      )}
    </div>
  );
}
