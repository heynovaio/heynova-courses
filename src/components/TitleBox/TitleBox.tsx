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
    <div className="flex flex row gap-3 print:hidden">
      <ResponsiveImage image={image} imageHeightClassName="h-[90px]" />
      <div>
        <p>{subtitle}</p>
        <h1>{title}</h1>
      </div>
    </div>
  );
};
