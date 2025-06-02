"use client";

import { FC } from "react";
import { SliceComponentProps } from "@prismicio/react";
import { Content } from "@prismicio/client";
import { Container, Section, ResponsiveImage } from "@/components";
import { GlobalsDocumentData } from "../../../prismicio-types";

interface QuizResultsContext {
  score: number;
  total: number;
  passed: boolean;
  requiredScore: number;
  scoreTypeAsPercentage: boolean;
  global: GlobalsDocumentData;
}

export type QuizResultsProps = SliceComponentProps<
  Content.QuizResultsSlice,
  QuizResultsContext
>;

const QuizResults: FC<QuizResultsProps> = ({ slice, context }) => {
  const score = context?.score;
  const total = context?.total;
  const passed = context?.passed ?? false;
  const requiredScore = context?.requiredScore;
  const scoreTypeAsPercentage = context?.scoreTypeAsPercentage;
  const globalLabels = context?.global;

  const scoreColorClass = passed
    ? "text-correct-quiz-answer"
    : "text-incorrect-quiz-answer";

  const imageToShow = passed
    ? slice.primary.image
    : slice.primary.try_again_image;

  return (
    <Section data-slice-type={slice.slice_type}>
      <Container>
        <div className="min-h-[70vh] flex flex-col items-center justify-center text-center space-y-10">
          {imageToShow?.url && (
            <ResponsiveImage
              image={imageToShow}
              containerClassName="max-h-[700px] w-full md:w-1/2 flex justify-center object-fill rounded-[10px] overflow-hidden drop-shadow-primary-shadow"
            />
          )}

          {/* Headline */}
          <h2 className="text-xl font-bold mb-2">
            {passed
              ? slice.primary.success_message || "You passed!"
              : slice.primary.try_again_message || "Keep practicing!"}
          </h2>

          {/* Score */}
          <div className="flex flex-col md:flex-row items-center justify-center gap-6 md:gap-12">
            <div className="text-center">
              <p className="text-lg font-medium mb-1">
                {globalLabels.your_quiz_score || "Your Score"}:
              </p>
              <p className={`text-4xl font-extrabold ${scoreColorClass}`}>
                {scoreTypeAsPercentage
                  ? `${Math.round((score / total) * 100)}%`
                  : `${score} / ${total}`}
              </p>
            </div>

            {requiredScore > 0 && (
              <>
                <div className="hidden md:block w-px bg-gray-300 self-stretch" />
                <div className="text-center">
                  <p className="text-lg font-medium mb-1">
                    {globalLabels.quiz_score_needed || "Score Needed"}:
                  </p>
                  <p className="text-4xl font-extrabold text-correct-quiz-answer">
                    {scoreTypeAsPercentage
                      ? `${requiredScore}%`
                      : `${requiredScore} / ${total}`}
                  </p>
                </div>
              </>
            )}
          </div>

          {/* Subtext */}
          <p className="text-md font-medium max-w-prose">
            {passed
              ? slice.primary.success_subtext
              : slice.primary.try_again_subtext}
          </p>
        </div>
      </Container>
    </Section>
  );
};

export default QuizResults;
