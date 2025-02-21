import { PrismicRichText } from "@prismicio/react";
import React, { ReactNode } from "react";
import clsx from "clsx";
import { getWidthClassNames, WidthProp } from "@/utils";
import { RichTextField } from "@prismicio/client";

interface ContentBoxProps {
  children?: ReactNode;
  title: string | RichTextField;
  content?: ReactNode;
  buttons?: ReactNode[];
  width?: WidthProp;
  containerClassName?: string;
}
export const ContentBox: React.FC<ContentBoxProps> = ({
  children,
  title,
  content,
  buttons,
  width = "full",
  containerClassName,
  ...props
}) => {
  const widthClassName = getWidthClassNames(width);
  return (
    <div
      data-test-id="contentbox"
      className={clsx(
        "flex flex-col gap-2 contentBox",
        widthClassName,
        containerClassName
      )}
      {...props}
    >
      {typeof title === "string" ? (
        <h2 className="mb-0">{title}</h2>
      ) : (
        <PrismicRichText field={title} />
      )}
      <div className="section-content">{content}</div>
      {buttons && buttons.length > 0 && (
        <div className="section-buttons">{buttons}</div>
      )}
      {children}
    </div>
  );
};
