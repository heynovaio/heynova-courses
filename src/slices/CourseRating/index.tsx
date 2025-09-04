"use client";

import { FC, useMemo } from "react";
import { Content } from "@prismicio/client";
import { SliceComponentProps } from "@prismicio/react";
import { Container, Section } from "@/components";
import { PrismicRichText } from "@prismicio/react";
import { useFeedbackContext } from "@/providers/FeedbackProvider";
import { RatingResponse } from "@/hooks/useFeedback";

/**
 * Props for `CourseRating`.
 */
export type CourseRatingProps = SliceComponentProps<Content.CourseRatingSlice>;

/**
 * Component for "CourseRating" Slices.
 */
const CourseRating: FC<CourseRatingProps> = ({ slice }) => {
  let answer: RatingResponse = { id: null, value: null };
  let setAnswer = (_id: string, _val: string | RatingResponse) => {};
  let isSubmitted = false;
  let error = false;

  let contextAvailable = true;
  let globalLabels: any; // or GlobalsDocumentData

  try {
    const feedback = useFeedbackContext();
    const questionId = (slice.primary as any)?.question_id ?? slice.id;

    answer =
      typeof feedback.answers[questionId] !== "string"
        ? (feedback.answers[questionId] as RatingResponse)
        : { id: null, value: null };

    setAnswer = (id: string, val: string | RatingResponse) =>
      feedback.setAnswer(id, val);
    isSubmitted = feedback.submitted;
    error = feedback.errors[questionId] || false;
    globalLabels = feedback.global;
  } catch {
    contextAvailable = false;
  }

  if (!contextAvailable) return null;

  const questionId = (slice.primary as any)?.question_id ?? slice.id;

  const selectedIndex = useMemo(() => {
    if (!answer?.id && !answer?.value) return null;
    const ratings = slice.primary.ratings;

    return ratings.findIndex((r) => r.unique_id === answer.id);
  }, [answer]);

  const handleSelect = (index: number) => {
    if (isSubmitted) return;

    const selectedRating = slice.primary.ratings[index];

    setAnswer(questionId, {
      id: selectedRating.unique_id,
      value: selectedRating.value,
    });
  };

  return (
    <Section
      data-slice-type={slice.slice_type}
      data-slice-variation={slice.variation}
    >
      <Container>
        <div className="mb-4">
          <PrismicRichText field={slice.primary.question} />
        </div>
        <ul className="space-y-5 w-full pl-0">
          {slice.primary.ratings.map((rating, index) => {
            const isSelected = selectedIndex === index;

            if (isSubmitted && !isSelected) {
              return;
            }

            return (
              <li
                key={`${index}-${rating.label}`}
                tabIndex={0}
                role="button"
                aria-pressed={isSelected}
                onClick={() => handleSelect(index)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    handleSelect(index);
                  }
                }}
                className={`w-full rounded-md px-4 py-3 flex items-start gap-4 cursor-pointer shadow-primary-shadow focus:focus focus:outline-1 
                ${
                  isSelected
                    ? "border-[2px] border-blue bg-blue-light"
                    : "border border-blue"
                }`}
              >
                <span
                  className={`
                  w-5 h-5 flex-shrink-0 flex items-center justify-center self-center rounded-full
                  ${
                    isSelected
                      ? "border-2 border-blue bg-blue"
                      : "border-2 border-blue bg-white"
                  }
                `}
                >
                  {isSelected && (
                    <span className="w-2 h-2 bg-white rounded-full block" />
                  )}
                </span>

                {/* Multiline answer */}
                <span className="text-left whitespace-pre-line">
                  {rating.label}
                </span>
              </li>
            );
          })}
        </ul>
        {error && (
          <p className="text-incorrect-quiz-answer font-semibold mt-2 text-base">
            {globalLabels?.quiz_answer_required_warning ||
              "Please answer this question before continuing."}
          </p>
        )}
      </Container>
    </Section>
  );
};

export default CourseRating;
