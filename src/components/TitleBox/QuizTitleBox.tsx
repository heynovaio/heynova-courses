"use client";

import React from "react";
import clsx from "clsx";
import { GlobalsDocumentData } from "../../../prismicio-types";

interface QuizTitleBoxProps {
  global: GlobalsDocumentData;
  title: string;
  requiredScore: number;
  scoreTypeAsPercentage: boolean;
  quizResults?: ("correct" | "incorrect" | "unanswered" | "skipped")[];
  onNavigateToQuestion?: (index: number) => void;
  currentIndex?: number;
}

const CheckIcon = (
  <svg
    className="w-2.5 h-2.5 text-white"
    fill="none"
    stroke="currentColor"
    strokeWidth="3"
    viewBox="0 0 24 24"
  >
    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
  </svg>
);

const XIcon = (
  <svg
    className="w-2.5 h-2.5 text-white"
    fill="none"
    stroke="currentColor"
    strokeWidth="3"
    viewBox="0 0 24 24"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M6 18L18 6M6 6l12 12"
    />
  </svg>
);

export const QuizTitleBox: React.FC<QuizTitleBoxProps> = ({
  global,
  title,
  requiredScore,
  scoreTypeAsPercentage,
  quizResults = [],
  onNavigateToQuestion,
  currentIndex,
}) => {
  const currentCorrect = quizResults.filter((r) => r === "correct").length;

  return (
    <div className="flex w-full bg-complementary p-10 print:p-2">
      <div className="flex flex-col w-full md:gap-2">
        <h2 className="text-xl font-semibold">{title}</h2>

        {quizResults.length > 0 && (
          <>
            {/* Progress Bar */}
            <div className="flex gap-2 mt-4 w-full items-end">
              {quizResults.map((result, i) => (
                <div
                  key={i}
                  onClick={() => onNavigateToQuestion?.(i)}
                  className="flex flex-col items-center flex-1 cursor-pointer group"
                  aria-label={`Question ${i + 1}`}
                >
                  <div className="mb-1 w-5 h-5 flex items-center justify-center">
                    <div
                      className={clsx(
                        "w-5 h-5 rounded-full flex items-center justify-center transition-colors",
                        {
                          "bg-correct-quiz-answer": result === "correct",
                          "bg-incorrect-quiz-answer": result === "incorrect",
                        }
                      )}
                    >
                      {result === "correct"
                        ? CheckIcon
                        : result === "incorrect"
                          ? XIcon
                          : null}
                    </div>
                  </div>
                  <div
                    className={clsx(
                      "h-2 w-full rounded-full transition-colors",
                      {
                        "bg-correct-quiz-answer": result === "correct",
                        "bg-incorrect-quiz-answer": result === "incorrect",
                        "bg-secondary":
                          result === "unanswered" && i === currentIndex,
                        "bg-gray-300":
                          result === "unanswered" && i !== currentIndex,
                      }
                    )}
                  />
                </div>
              ))}
            </div>

            {/* Score Summary */}
            <div className="flex flex-col md:flex-row items-start justify-between gap-6 md:gap-12 mt-5 w-full">
              <div className="text-left w-full">
                <p className="text-lg font-bold mb-1">
                  {global?.your_quiz_score || "Your Score"}:{" "}
                  {`${currentCorrect} / ${quizResults.length}`}
                </p>
              </div>

              {requiredScore > 0 && (
                <div className="text-right w-full">
                  <p className="text-lg font-bold mb-1">
                    {global?.quiz_score_needed || "Score Needed"}:{" "}
                    {scoreTypeAsPercentage
                      ? `${requiredScore}%`
                      : `${requiredScore} / ${quizResults.length}`}
                  </p>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
};
