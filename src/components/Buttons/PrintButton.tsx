"use client";
import { useLabels } from "@/providers/LabelProvider";
import { IoMdCloudDownload, IoMdPrint } from "react-icons/io";
interface PrintButtonProps {}

export const PrintButton: React.FC<PrintButtonProps> = ({}) => {
  const { print_lesson } = useLabels();
  return (
    <button className="btn btn-outline w-fit" onClick={() => window.print()}>
      <span className="flex items-center gap-2">
        <IoMdPrint size={20} />
        {print_lesson || "Print"}
      </span>
    </button>
  );
};
