import React, { FC } from "react";
import { Content } from "@prismicio/client";
import { Container, Section } from "@/components";
import { components } from "@/utils";
import { SliceComponentProps, PrismicRichText } from "@prismicio/react";

/**
 * Props for `CustomTable`.
 */
export type CustomTableProps = SliceComponentProps<Content.CustomTableSlice>;

function CellContent({ blocks }: { blocks: any[] | undefined }) {
  if (!blocks || blocks.length === 0) return null;

  const paragraphs: string[] = [];
  const listItems: string[] = [];
  const trailingNotes: string[] = [];

  const pushLine = (raw: string) => {
    const line = raw.trim();
    if (!line) return;
    if (line === "Secondary Text") {
      trailingNotes.push(line);
      return;
    }
    if (line.startsWith("- ")) {
      listItems.push(line.replace(/^\-\s+/, "").trim());
    } else {
      paragraphs.push(line);
    }
  };

  blocks.forEach((b) => {
    if (b?.type === "paragraph") {
      String(b.text || "")
        .split(/\r?\n/)
        .forEach(pushLine);
    } else if (b?.text) {
      pushLine(String(b.text));
    }
  });

  return (
    <div
      className="space-y-2 break-words"
      style={{ overflowWrap: "anywhere", wordBreak: "break-word" as any }}
    >
      {paragraphs.map((p, i) => (
        <p key={`p-${i}`} className="leading-relaxed">
          {p}
        </p>
      ))}
      {listItems.length > 0 && (
        <ul className="list-disc pl-6 space-y-1">
          {listItems.map((li, i) => (
            <li key={`li-${i}`}>{li}</li>
          ))}
        </ul>
      )}
      {trailingNotes.map((n, i) => (
        <p key={`n-${i}`} className="italic text-sm text-gray-600">
          {n}
        </p>
      ))}
    </div>
  );
}

function headerTextFromCell(cell: any): string {
  const blocks = cell?.content ?? [];
  for (const b of blocks) {
    if (b?.type === "paragraph" && b?.text) return String(b.text);
    if (b?.text) return String(b.text);
  }
  return "";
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
  const MIN_COL_CH = `${MIN_CHARS}ch`;
  const colCount = Math.max(headerCells.length, 1);

  console.log("MIN_COL_CH", MIN_COL_CH);

  return (
    <Section
      data-slice-type={slice.slice_type}
      data-slice-variation={slice.variation}
      className={`${slice.primary?.disable_top_margin ? "mt-0" : "mt-8"} ${
        slice.primary?.disable_bottom_margin ? "mb-0" : "mb-8"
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
              style={{
                width: `max(100%, calc(${colCount} * ${MIN_CHARS}ch))`,
              }}
            >
              <thead style={{ backgroundColor: tableColor }}>
                <tr>
                  {headerCells.map((cell: any, idx: number) => (
                    <th
                      key={cell.key}
                      className="text-left px-4 py-3 font-medium text-gray-900 align-top break-words"
                      style={{
                        minWidth: `${MIN_CHARS}ch`,
                        width: `${100 / colCount}%`,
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
                    {(row.cells ?? []).map((cell: any, ci: number) => (
                      <td
                        key={cell.key || ci}
                        className="px-4 py-4 align-top break-words"
                        style={{
                          minWidth: `${MIN_CHARS}ch`,
                          width: `${100 / colCount}%`,
                          borderRight:
                            ci !== (row.cells?.length ?? 0) - 1
                              ? `1px solid ${tableColor}`
                              : undefined,
                          borderTop: `1px solid ${tableColor}`,
                        }}
                      >
                        <CellContent blocks={cell?.content} />
                      </td>
                    ))}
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
