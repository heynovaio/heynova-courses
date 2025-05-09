import { IoMdCloudDownload } from "react-icons/io";
import { LinkField, asLink } from "@prismicio/client";

interface DownloadButtonProps {
  field: LinkField;
  className?: string;
  children?: React.ReactNode;
}

export const DownloadButton: React.FC<DownloadButtonProps> = ({
  field,
  className = "",
  children,
}) => {
  const href = asLink(field);

  if (!href) return null;

  return (
    <a
      href={href}
      download
      target="_blank"
      rel="noopener noreferrer"
      className={`btn btn-outline w-fit no-underline ${className}`}
    >
      <span className="flex items-center gap-2">
        <IoMdCloudDownload size={20} />
        {children ?? "Download"}
      </span>
    </a>
  );
};
