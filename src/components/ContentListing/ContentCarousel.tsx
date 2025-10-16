"use client";
import { RichTextField, ImageField, LinkField } from "@prismicio/client";
import { Carousel } from "../Carousel/Carousel";
import { PrismicRichText } from "@prismicio/react";

interface ContentCarouselCard {
  title?: RichTextField;
  body?: RichTextField;
  image?: ImageField;
  button?: LinkField;
  image_style?: boolean;
}

interface ContentCarouselProps {
  cards: ContentCarouselCard[];
  title?: RichTextField;
  body?: RichTextField;
  numCols?: number;
}

export const ContentCarousel: React.FC<ContentCarouselProps> = ({
  cards,
  title,
  body,
  numCols,
}) => {
  const slides = cards.map((card) => ({
    title: card.title,
    body: card.body,
    image: card.image,
    imageStyle: card.image_style,
    button: card.button,
  }));

  const parsed = Number(numCols);
  const clamped = Number.isFinite(parsed) && parsed > 0 ? Math.min(Math.max(parsed, 1), 5) : 3;
  const columns = clamped as 1 | 2 | 3 | 4 | 5;

  return (
    <div>
      <PrismicRichText field={title} />
      <PrismicRichText field={body} />
      <Carousel slides={slides} slidesPerView={columns} buttonColorClass="#055A6B" />
    </div>
  );
};
