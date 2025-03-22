import React from "react";

interface ContactItemProps {
  isLink?: boolean;
  href?: string;
  icon: React.ReactNode;
  content: React.ReactNode;
}

export const ContactItem: React.FC<ContactItemProps> = ({
  isLink = false,
  href,
  icon,
  content,
}) => {
  return (
    <>
      {isLink ? (
        <a
          href={href}
          className="flex items-center gap-2 link-dark-bg focus pl-2"
        >
          {icon}
          {content}
        </a>
      ) : (
        <div className="flex items-center gap-2 pl-2">
          {icon}
          {content}
        </div>
      )}
    </>
  );
};
