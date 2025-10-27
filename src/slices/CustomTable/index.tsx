import React, { FC } from "react";
import { Content } from "@prismicio/client";
import { Container, Section } from "@/components";
import { components } from "@/utils";
import { SliceComponentProps, PrismicRichText } from "@prismicio/react";

/**
 * Props for `CustomTable`.
 */
export type CustomTableProps = SliceComponentProps<Content.CustomTableSlice>;

type Span = { start: number; end: number; type: string; data?: any };

function clamp(n: number, min: number, max: number) {
  return Math.max(min, Math.min(max, n));
}

// Keep spans that intersect [start, end); clamp to that range and shift to 0-based
function sliceSpans(spans: Span[] = [], start: number, end: number): Span[] {
  return (spans || [])
    .map((s) => {
      const st = clamp(s.start, start, end);
      const en = clamp(s.end, start, end);
      if (en <= st) return null;
      return { ...s, start: st - start, end: en - start };
    })
    .filter(Boolean) as Span[];
}

// Render a string with Prismic spans applied (strong/em/hyperlink/label)
function normalizeHref(url: string) {
  if (!url) return url;
  const hasScheme = /^(https?:|mailto:|tel:|\/\/)/i.test(url);
  const looksLikeEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(url);
  if (!hasScheme && looksLikeEmail) return `mailto:${url}`;
  return url;
}

function renderTextWithSpans(text: string, spans: Span[] = []) {
  const len = text.length;
  if (!len) return null;

  const points = new Set<number>([0, len]);
  for (const s of spans) {
    points.add(clamp(s.start, 0, len));
    points.add(clamp(s.end, 0, len));
  }
  const cuts = Array.from(points).sort((a, b) => a - b);

  // Ensure consistent nesting order (outer inner)
  const order = (t: string) =>
    (({ hyperlink: 0, strong: 1, em: 2, label: 3 }) as Record<string, number>)[
      t
    ] ?? 99;

  const out: React.ReactNode[] = [];
  for (let i = 0; i < cuts.length - 1; i++) {
    const a = cuts[i],
      b = cuts[i + 1];
    if (b <= a) continue;
    const slice = text.slice(a, b);
    if (!slice) continue;

    const active = spans
      .filter((s) => s.start <= a && s.end >= b)
      .sort((x, y) => order(x.type) - order(y.type));

    let node: React.ReactNode = slice;
    for (const s of active) {
      if (s.type === "hyperlink" && s.data?.url) {
        node = (
          <a
            href={normalizeHref(s.data?.url || "")}
            target="_blank"
            rel="noopener noreferrer"
            className="underlined-link"
          >
            {node}
          </a>
        );
      } else if (s.type === "strong") {
        node = <strong>{node}</strong>;
      } else if (s.type === "em") {
        node = <em>{node}</em>;
      } else if (s.type === "label" && s.data?.label) {
        node = <span className={s.data.label}>{node}</span>;
      }
    }
    out.push(<React.Fragment key={`${a}-${b}`}>{node}</React.Fragment>);
  }
  return out;
}

function CellContent({ blocks }: { blocks: any[] | undefined }) {
  if (!blocks || blocks.length === 0) return null;

  type RichNode = React.ReactNode;
  const paragraphs: RichNode[] = [];
  const listItems: RichNode[] = [];
  const trailingNotes: RichNode[] = [];

  // Aggregate consecutive non-dash lines into the current bullet item
  let currentBulletParts: React.ReactNode[] | null = null;
  let bulletKey = 0;

  const flushBullet = () => {
    if (currentBulletParts && currentBulletParts.length > 0) {
      const parts = currentBulletParts;
      listItems.push(
        <span key={`li-agg-${bulletKey++}`}>
          {parts.map((n, i) => (
            <React.Fragment key={i}>{n}</React.Fragment>
          ))}
        </span>
      );
    }
    currentBulletParts = null;
  };

  const appendToBullet = (node: React.ReactNode) => {
    if (!currentBulletParts) currentBulletParts = [];
    // add a space between previous content and this segment when both are inline text
    if (currentBulletParts.length > 0) {
      currentBulletParts.push(" ");
    }
    currentBulletParts.push(node);
  };

  // Walk each paragraph block and split on newlines, tracking absolute offsets
  for (const b of blocks) {
    const text = String(b?.text || "");
    const spans: Span[] = (b?.spans as any[]) || [];
    if (b?.type !== "paragraph" && !text) continue;

    let offset = 0;
    const parts = text.split(/\r?\n/);
    for (let i = 0; i < parts.length; i++) {
      const line = parts[i];
      const start = offset;
      const end = start + line.length;

      const raw = text.slice(start, end);
      const trimmed = raw.trim();

      // Blank line ends a bullet aggregation and does not add a paragraph
      if (!trimmed) {
        flushBullet();
        offset = end + 1;
        continue;
      }

      if (trimmed === "Secondary Text") {
        flushBullet();
        trailingNotes.push(trimmed);
        offset = end + 1;
        continue;
      }

      const isBullet = trimmed.startsWith("- ");

      if (isBullet) {
        // Start a new bullet; first flush any previous one
        flushBullet();
        const bulletPrefixLen = 2; // "- "
        const bulletAbsStart = start + raw.indexOf("- ") + bulletPrefixLen;
        const node = renderTextWithSpans(
          raw.slice(raw.indexOf("- ") + bulletPrefixLen),
          sliceSpans(spans || [], bulletAbsStart, end)
        );
        appendToBullet(node);
      } else {
        // Continuation line: if we are inside a bullet, append; otherwise treat as paragraph
        const node = renderTextWithSpans(
          raw,
          sliceSpans(spans || [], start, end)
        );
        if (currentBulletParts) {
          appendToBullet(node);
        } else {
          paragraphs.push(
            <span key={`pseg-${start}-${end}`}>{node}</span>
          );
        }
      }

      // advance offset past this line + newline (if any)
      offset = end + 1;
    }
  }

  // Flush any trailing bullet
  flushBullet();

  return (
    <div
      className="flex flex-col gap-y-2 break-words"
      style={{ overflowWrap: "anywhere", wordBreak: "break-word" as any }}
    >
      {paragraphs.map((node, i) => (
        <p key={`p-${i}`} className="leading-relaxed m-1">
          {node}
        </p>
      ))}

      {listItems.length > 0 && (
        <ul className="list-disc pl-6 space-y-1 m-0">
          {listItems.map((node, i) => (
            <li key={`li-${i}`}>{node}</li>
          ))}
        </ul>
      )}

      {trailingNotes.map((n, i) => (
        <p key={`n-${i}`} className="italic text-sm text-gray-600 m-0">
          {n}
        </p>
      ))}
    </div>
  );
}

function cellHasBullets(blocks?: any[]): boolean {
  if (!blocks) return false;
  for (const b of blocks) {
    const txt = typeof b?.text === "string" ? b.text : "";
    if (!txt) continue;
    if (
      txt.split(/\r?\n/).some((line: string) => line.trim().startsWith("- "))
    ) {
      return true;
    }
  }
  return false;
}

function headerTextFromCell(cell: any): string {
  const blocks = cell?.content ?? [];
  for (const b of blocks) {
    if (b?.type === "paragraph" && b?.text) return String(b.text);
    if (b?.text) return String(b.text);
  }
  return "";
}

function computeColumnProportions(
  headRows: any[] = [],
  bodyRows: any[] = [],
  { minPct = 10, gamma = 1 }: { minPct?: number; gamma?: number } = {}
): number[] {
  // column count
  const colCount =
    headRows?.[0]?.cells?.length ??
    Math.max(0, ...(bodyRows || []).map((r: any) => r?.cells?.length ?? 0));
  if (!colCount) return [];

  // if 10% * cols >= 100, fall back to equal widths
  if (minPct * colCount >= 100) {
    return Array(colCount).fill(100 / colCount);
  }

  // collect weights from max line length
  const maxLineLenFromCell = (cell: any) => {
    const blocks = cell?.content ?? [];
    let maxLen = 0;
    for (const b of blocks) {
      const txt = (b?.text ?? "").toString();
      if (!txt) continue;
      for (const line of txt.split(/\r?\n/)) {
        const n = line.trim().length;
        if (n > maxLen) maxLen = n;
      }
    }
    return maxLen;
  };

  const weights = Array(colCount).fill(0);
  const considerRow = (row: any) =>
    (row?.cells ?? []).forEach((cell: any, i: number) => {
      const w = Math.pow(maxLineLenFromCell(cell), gamma); // gamma=1 => linear
      weights[i] = Math.max(weights[i], w); // use max line per column
    });

  (headRows || []).forEach(considerRow);
  (bodyRows || []).forEach(considerRow);

  // if everything is empty, equal widths
  const sumW = weights.reduce((a, b) => a + b, 0);
  if (sumW === 0) return Array(colCount).fill(100 / colCount);

  // give everyone the floor, then distribute the remainder by weight
  const remaining = 100 - minPct * colCount;
  const base = Array(colCount).fill(minPct);
  const proportions = base.map((b, i) => b + (weights[i] / sumW) * remaining);

  // tidy rounding so the sum is exactly 100
  const rounded = proportions.map((p) =>
    Math.max(minPct, Math.round(p * 100) / 100)
  );
  const diff = 100 - rounded.reduce((a, b) => a + b, 0);
  if (Math.abs(diff) >= 0.01) {
    // nudge the last column to make the sum exactly 100
    rounded[rounded.length - 1] =
      Math.round((rounded[rounded.length - 1] + diff) * 100) / 100;
  }
  return rounded;
}

const CustomTable: FC<CustomTableProps> = ({ slice }) => {
  const title = slice.primary?.title;
  const description = slice.primary?.description;
  const tableColor =
    slice.primary?.table_color?.trim() || "var(--color-complementary)";
  const disableTopMargin = slice.primary?.disable_top_margin || false;
  const disableBottomMargin = slice.primary?.disable_bottom_margin || false;

  const headRows = slice.primary?.table_data?.head?.rows ?? [];
  const bodyRows = slice.primary?.table_data?.body?.rows ?? [];
  const headerCells = headRows?.[0]?.cells ?? [];

  // Minimum characters per column
  const MIN_CHARS = 20;

  const colCount = Math.max(headerCells.length, 1);
  const proportions = slice.primary?.equal_column_widths
    ? Array(colCount).fill(100 / colCount)
    : computeColumnProportions(headRows, bodyRows, {
        minPct: 12.5,
        gamma: 1,
      });

  return (
    <Section
      data-slice-type={slice.slice_type}
      data-slice-variation={slice.variation}
      className={`${disableTopMargin ? "mt-0" : "mt-8"} ${
        disableBottomMargin ? "mb-0" : "mb-8"
      }`}
    >
      <Container>
        {title && (
          <div className="mb-4">
            <PrismicRichText field={title} components={components} />
          </div>
        )}

        {description && (
          <div className="mb-6 text-gray-800">
            <PrismicRichText field={description as any} />
          </div>
        )}

        <div
          className="w-full rounded-2xl shadow overflow-hidden"
          style={{ border: `2px solid ${tableColor}` }}
        >
          <div
            className="overflow-x-auto overflow-y-hidden"
            style={{
              WebkitOverflowScrolling: "touch",
              overscrollBehaviorX: "contain",
            }}
          >
            <table
              className="border-collapse table-fixed"
              style={{ width: `max(100%, calc(${colCount} * ${MIN_CHARS}ch))` }}
            >
              {/* NEW: drive column widths here */}
              <colgroup>
                {proportions.map((pct, i) => (
                  <col key={i} style={{ width: `${pct}%` }} />
                ))}
              </colgroup>

              <thead style={{ backgroundColor: tableColor }}>
                <tr>
                  {headerCells.map((cell: any, idx: number) => (
                    <th
                      key={cell.key}
                      className="text-left px-4 py-3 font-medium text-gray-900 align-top break-words"
                      style={{
                        minWidth: `${MIN_CHARS}ch`, // keep your floor
                        borderRight:
                          idx !== headerCells.length - 1
                            ? `1px solid ${tableColor}`
                            : undefined,
                      }}
                      scope="col"
                    >
                      {headerTextFromCell(cell)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {bodyRows.map((row: any) => (
                  <tr key={row.key}>
                    {(row.cells ?? []).map((cell: any, ci: number) => {
                      const isFirstCol = ci === 0;
                      const hasBullets = cellHasBullets(cell?.content);
                      const rowHasBullets = (row.cells ?? []).some((c: any) =>
                        cellHasBullets(c?.content)
                      );
                      const isVerticalHeader =
                        !headerCells?.length && isFirstCol;

                      return (
                        <td
                          key={cell.key || ci}
                          className={`px-4 py-4 break-words ${
                            !rowHasBullets
                              ? "align-top"
                              : isFirstCol && !hasBullets
                              ? "align-middle"
                              : "align-top"
                          } ${isVerticalHeader ? "font-medium text-gray-900" : ""}`}
                          style={{
                            minWidth: `${MIN_CHARS}ch`,
                            borderRight:
                              ci !== (row.cells?.length ?? 0) - 1
                                ? `1px solid ${tableColor}`
                                : undefined,
                            borderTop: `1px solid ${tableColor}`,
                            backgroundColor: isVerticalHeader
                              ? tableColor
                              : undefined,
                          }}
                        >
                          <CellContent blocks={cell?.content} />
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </Container>
    </Section>
  );
};

export default CustomTable;
