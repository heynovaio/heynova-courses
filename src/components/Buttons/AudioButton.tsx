"use client";
import { useLabels } from "@/providers/LabelProvider";
import { IoMdCloudDownload } from "react-icons/io";
interface AudioButtonProps {}

export const AudioButton: React.FC<AudioButtonProps> = ({}) => {
  const { play_audio } = useLabels();
  return (
    <button className="btn btn-outline w-fit">
      <span className="flex items-center gap-2">
        <IoMdCloudDownload size={20} />
        {play_audio || "Play Audio"}
      </span>
    </button>
  );
};
