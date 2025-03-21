import { ImageField } from "@prismicio/client";
import { ResponsiveImage } from "../ResponsiveImage/ResponsiveImage";
import Link from "next/link";

interface TitleBoxProps {
  title: string | undefined;
  subtitle: string | undefined;
  image?: ImageField;
}

export const TitleBox: React.FC<TitleBoxProps> = ({
  title,
  subtitle,
  image = undefined,
}) => {
  return (
    <div className="flex row gap-3 print:hidden items-center">
      <Link href="/" aria-label="Homepage">
        <ResponsiveImage image={image} containerClassName="h-auto w-[80px] rounded-xl" imageHeightClassName="w-[80px] basis"/>
      </Link>
      <div>
        <p className="font-bold">{subtitle}</p>
        <h1>{title}</h1>
      </div>
    </div>
  );
};
