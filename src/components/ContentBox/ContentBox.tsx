import { PrismicRichText } from "@prismicio/react";
import React, { ReactNode } from "react";
import clsx from "clsx";
import { getWidthClassNames, WidthProp } from "@/utils";
import { RichTextField } from "@prismicio/client";

interface ContentBoxProps {
  children?: ReactNode;
  title: string | RichTextField;
  content?: ReactNode;
  titleGap?: string;
  buttons?: ReactNode[];
  width?: WidthProp;
  containerClassName?: string;
}
export const ContentBox: React.FC<ContentBoxProps> = ({
  children,
  title,
  titleGap = "gap-2",
  content,
  buttons,
  width = "full",
  containerClassName,
  ...props
}) => {
  const widthClassName = getWidthClassNames(width);

  function hasMeaningfulNode(node: React.ReactNode): boolean {
    if (node === null || node === undefined || node === false) return false;
    if (typeof node === "string") return node.trim().length > 0;
    if (typeof node === "number") return true;
    if (Array.isArray(node)) return node.some(hasMeaningfulNode);
    if (React.isValidElement(node)) {
      const props: any = (node as any).props || {};
      if (props.dangerouslySetInnerHTML?.__html) {
        return String(props.dangerouslySetInnerHTML.__html).trim().length > 0;
      }
      if (props.children !== undefined) {
        return hasMeaningfulNode(props.children);
      }
      if ("field" in props) {
        const f = (props as any).field as any;
        if (Array.isArray(f)) return f.length > 0;
        return !!f;
      }
      return false;
    }
    return true;
  }

  const hasContent = hasMeaningfulNode(content);
  const buttonsArray = (buttons ?? []).filter(Boolean);
  return (
    <div
      data-test-id="contentbox"
      className={clsx(
        "flex flex-col gap-7 contentBox",
        widthClassName,
        containerClassName,
      )}
      {...props}
    >
      <div className={`flex flex-col w-full ${titleGap}`}>
        {typeof title === "string" ? (
          <h2>{title}</h2>
        ) : (
          <PrismicRichText field={title} />
        )}
        {hasContent && content}
      </div>
      {buttonsArray.length > 0 && <div className="w-full">{buttonsArray}</div>}
      {children}
    </div>
  );
};
