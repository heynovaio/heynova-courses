import { ImageField } from "@prismicio/client";
import { ResponsiveImage } from "../ResponsiveImage/ResponsiveImage";

interface TitleBoxProps {
  title: string;
  subtitle: string;
  image?: ImageField;
}

export const TitleBox: React.FC<TitleBoxProps> = ({
  title,
  subtitle,
  image = undefined,
}) => {
  return (
    <div className="flex flex row ">
      <ResponsiveImage image={image} />
      <div>
        <p>{subtitle}</p>
        <h1>{title}</h1>
      </div>
    </div>
  );
};
