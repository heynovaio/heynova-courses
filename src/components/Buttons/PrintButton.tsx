"use client";
import { IoMdCloudDownload, IoMdPrint } from "react-icons/io";
interface PrintButtonProps {}

export const PrintButton: React.FC<PrintButtonProps> = ({}) => {
  return (
    <button className="btn btn-outline w-fit" onClick={() => window.print()}>
      <span className="flex items-center gap-2">
        <IoMdPrint size={20} />
        {/** TODO: Replace with label translation */}
        Print Lesson
      </span>
    </button>
  );
};
