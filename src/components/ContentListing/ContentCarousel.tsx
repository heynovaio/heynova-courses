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
}

export const ContentCarousel: React.FC<ContentCarouselProps> = ({
  cards,
  title,
  body,
}) => {
  const slides = cards.map((card) => ({
    title: card.title,
    body: card.body,
    image: card.image,
    imageStyle: card.image_style,
    button: card.button,
  }));

  return (
    <div>
      <PrismicRichText field={title} />
      <PrismicRichText field={body} />
      <Carousel slides={slides} slidesPerView={3} buttonColorClass="#055A6B" />
    </div>
  );
};
