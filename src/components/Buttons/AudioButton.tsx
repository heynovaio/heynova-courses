import { IoMdCloudDownload } from "react-icons/io";
interface AudioButtonProps {}

export const AudioButton: React.FC<AudioButtonProps> = ({}) => {
  return (
    <button className="btn btn-outline w-fit">
      <span className="flex items-center gap-2">
        <IoMdCloudDownload size={20} />
        Play Audio
      </span>
    </button>
  );
};
