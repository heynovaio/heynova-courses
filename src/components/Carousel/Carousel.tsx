"use client";
import useEmblaCarousel from "embla-carousel-react";
import React, { useEffect, useState } from "react";
import clsx from "clsx";
import { PrevButton, NextButton, usePrevNextButtons } from "./CarouselArrows";
import { ReusableCard } from "../ReusableCard";
import { LinkField, RichTextField, ImageField } from "@prismicio/client";
import { PrismicRichText } from "@prismicio/react";

export type SlideType = {
  title?: RichTextField;
  body?: RichTextField;
  image?: ImageField;
  button?: LinkField;
  imageStyle?: boolean;
};

type SlidesPerViewOptions = 1 | 2 | 3 | 4 | 5;

type CarouselProps = {
  slides: SlideType[];
  slidesPerView?: SlidesPerViewOptions;
  buttonColorClass?: string;
  carouselTitle?: string | RichTextField;
  carouselDescription?: RichTextField;
};

const slideBreakpoints = {
  xs: 1,
  sm: 2,
  md: 3,
  lg: 4,
  xl: 5,
};

export const Carousel: React.FC<CarouselProps> = ({
  slides,
  slidesPerView,
  buttonColorClass,
  carouselTitle,
  carouselDescription,
}) => {
  const maxSlides = slidesPerView || 3;
  const [currentSlidesPerScroll, setCurrentSlidesPerScroll] =
    useState<SlidesPerViewOptions>(maxSlides);

  const [emblaRef, emblaApi] = useEmblaCarousel({
    slidesToScroll: 1,
    containScroll: "keepSnaps",
  });

  const {
    prevBtnDisabled,
    nextBtnDisabled,
    onPrevButtonClick,
    onNextButtonClick,
  } = usePrevNextButtons(emblaApi);

  useEffect(() => {
    const updateSlidesPerView = () => {
      // xs + sm → always 1 slide; md and up → use columns from Prismic (clamped)
      if (window.matchMedia("(min-width: 905px)").matches) {
        setCurrentSlidesPerScroll(
          Math.min(5, maxSlides) as SlidesPerViewOptions
        );
      } else {
        setCurrentSlidesPerScroll(1 as SlidesPerViewOptions);
      }
    };

    updateSlidesPerView();
    window.addEventListener("resize", updateSlidesPerView);
    return () => window.removeEventListener("resize", updateSlidesPerView);
  }, [maxSlides]);

  useEffect(() => {
    if (!emblaApi) return;
    emblaApi.reInit({
      slidesToScroll: 1,
      containScroll: "keepSnaps",
    });
  }, [emblaApi, currentSlidesPerScroll]);

  useEffect(() => {
    const updateSlidesPerView = (): void => {
      // xs + sm → always 1 slide; md and up → use columns from Prismic (clamped)
      if (window.matchMedia("(min-width: 905px)").matches) {
        setCurrentSlidesPerScroll(
          Math.min(5, maxSlides) as SlidesPerViewOptions
        );
      } else {
        setCurrentSlidesPerScroll(1 as SlidesPerViewOptions);
      }
    };

    updateSlidesPerView();
    window.addEventListener("resize", updateSlidesPerView);
    return (): void => {
      window.removeEventListener("resize", updateSlidesPerView);
    };
  }, [maxSlides]);

  const styles = {
    backgroundColor: buttonColorClass || "#3E084B",
  };

  return (
    <div>
      <section className="">
        <div className="flex justify-between items-start mb-4">
          <div>
            {carouselTitle && (
              <div>
                {typeof carouselTitle === "string" ? (
                  <h2 className="mb-1">{carouselTitle}</h2>
                ) : (
                  <PrismicRichText field={carouselTitle} />
                )}
                {carouselDescription && (
                  <PrismicRichText field={carouselDescription} />
                )}
              </div>
            )}
          </div>

          <div
            className={clsx(
              "embla__buttons flex gap-2 p-2",
              currentSlidesPerScroll >= slides.length && "!hidden"
            )}
            style={{ backgroundColor: buttonColorClass || "#3E084B" }}
          >
            <PrevButton
              onClick={onPrevButtonClick}
              disabled={prevBtnDisabled}
              aria-label="Previous Button"
              className={clsx(
                "transition-colors",
                prevBtnDisabled
                  ? "opacity-40 cursor text-gray-400"
                  : "text-white hover:text-gray-200"
              )}
            />
            <NextButton
              onClick={onNextButtonClick}
              disabled={nextBtnDisabled}
              aria-label="Next Button"
              className={clsx(
                "transition-colors",
                nextBtnDisabled
                  ? "opacity-40 cursor text-gray-400"
                  : "text-white hover:text-gray-200"
              )}
            />
          </div>
        </div>

        <div className="embla__viewport" ref={emblaRef}>
          <div className="embla__container">
            {slides.map((slide, index) => (
              <div
                className="embla__slide"
                key={index}
                style={{ flex: `0 0 ${100 / currentSlidesPerScroll}%`, width: "auto" }}
             >
                <ReusableCard
                  title={slide.title}
                  body={slide.body}
                  image={slide.image}
                  imageStyle={slide.imageStyle}
                  button={slide.button}
                />
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
