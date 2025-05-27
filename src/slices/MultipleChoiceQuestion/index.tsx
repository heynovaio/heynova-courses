"use client";

import { Container, Section } from "@/components";
import { PrismicRichText } from "@prismicio/react";
import { FC, useEffect, useState } from "react";
import { Content } from "@prismicio/client";
import { SliceComponentProps } from "@prismicio/react";
import { useQuiz } from "@/hooks/useQuiz";

interface QuizQuestionContext {
  goToNext?: () => void;
  handleScore?: (isCorrect: boolean, questionIndex: number) => void;
  currentIndex?: number;
  quizId?: string;
}

export type QuizQuestionsProps = SliceComponentProps<
  Content.QuizQuestionsSlice,
  QuizQuestionContext
>;

const CheckIcon = (
  <svg
    className="w-3 h-3 text-white"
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
    className="w-3 h-3 text-white"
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

const QuizQuestions: FC<QuizQuestionsProps> = ({ slice, context }) => {
  const quizId = context?.quizId ?? "";
  const questionId = slice.id;
  const isSingleAnswer = slice.primary.select_single_answer;

  const { submitAnswer, answers } = useQuiz(quizId);

  const [selected, setSelected] = useState<number | null>(null);
  const [selectedMultiple, setSelectedMultiple] = useState<number[]>([]);
  const [submitted, setSubmitted] = useState(false);

  const correctAnswers = slice.primary.answers
    .map((a, i) => (a.is_correct_answer ? { i, text: a.answer } : null))
    .filter((a): a is { i: number; text: string } => a !== null);

  const correctIndexes = correctAnswers.map((a) => a.i);

  const existingAnswer = answers.find((a) => a.question_id === questionId);

  useEffect(() => {
    if (existingAnswer?.multiple_choice_response) {
      const selectedIndexes = existingAnswer.multiple_choice_response;
      if (isSingleAnswer) {
        setSelected(selectedIndexes[0] ?? null);
      } else {
        setSelectedMultiple(selectedIndexes);
      }
      setSubmitted(true);
    } else {
      // No answer exists — reset state to refresh
      setSelected(null);
      setSelectedMultiple([]);
      setSubmitted(false);
    }
  }, [existingAnswer?.multiple_choice_response, isSingleAnswer]);

  const handleSelect = (index: number) => {
    if (submitted) return;
    if (isSingleAnswer) {
      setSelected(index);
    } else {
      setSelectedMultiple((prev) =>
        prev.includes(index)
          ? prev.filter((i) => i !== index)
          : [...prev, index]
      );
    }
  };

  const handleSubmit = () => {
    const selectedIndexes = isSingleAnswer
      ? selected !== null
        ? [selected]
        : []
      : selectedMultiple.map(Number);

    const isCorrect = isSingleAnswer
      ? selected !== null && selected === correctIndexes[0]
      : selectedIndexes.length > 0 &&
        correctIndexes.every((i) => selectedIndexes.includes(i)) &&
        selectedIndexes.every((i) => correctIndexes.includes(i));

    submitAnswer.mutate({
      questionId: slice.id,
      multipleChoiceResponse: selectedIndexes,
    });

    setSubmitted(true);
    context?.handleScore?.(isCorrect, context?.currentIndex ?? 0);
  };

  const allCorrect =
    submitted &&
    (isSingleAnswer
      ? selected !== null && selected === correctIndexes[0]
      : selectedMultiple.length > 0 &&
        correctIndexes.every((i) => selectedMultiple.includes(i)) &&
        selectedMultiple.every((i) => correctIndexes.includes(i)));

  return (
    <Section
      data-slice-type={slice.slice_type}
      data-slice-variation={slice.variation}
    >
      <Container>
        <div className="mb-4">
          <PrismicRichText field={slice.primary.question} />
        </div>

        <p className="mb-4">
          {isSingleAnswer
            ? "Choose only ONE best answer."
            : "Choose all that apply."}
        </p>

        <ul className="space-y-5 w-full pl-0">
          {slice.primary.answers.map((answer, index) => {
            const isCorrect = correctIndexes.includes(index);
            const isSelected = isSingleAnswer
              ? selected === index
              : selectedMultiple.includes(index);
            const isIncorrect = submitted && isSelected && !isCorrect;
            const isMissed =
              !isSingleAnswer && submitted && isCorrect && !isSelected;
            const isMissedInSingle =
              isSingleAnswer && submitted && isCorrect && selected !== index;

            return (
              <li
                key={`${index}-${answer.answer}`}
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
                className={`h-12 w-full rounded-md px-4 flex items-center gap-3 cursor-pointer shadow-primary-shadow focus:outline focus:outline-2 focus:outline-blue
                ${
                  submitted
                    ? isCorrect &&
                      (isSelected || (isSingleAnswer && selected !== index))
                      ? "border-[3px] border-green bg-green-light"
                      : isIncorrect
                        ? "border-[3px] border-red bg-red-light"
                        : !isSingleAnswer && isCorrect && !isSelected
                          ? "border-[3px] border-red bg-red-light"
                          : "border border-blue"
                    : isSelected
                      ? "border-[2px] border-blue bg-blue-light"
                      : "border border-blue"
                }`}
              >
                <input
                  type={isSingleAnswer ? "radio" : "checkbox"}
                  name={`question-${slice.id}`}
                  checked={isSelected}
                  onChange={() => handleSelect(index)}
                  disabled={submitted}
                  tabIndex={-1}
                  className="sr-only"
                />

                <span
                  className={`
                    w-4 h-4 border-2 flex items-center justify-center
                    ${isSingleAnswer ? "rounded-full" : "rounded-none"}
                    ${
                      submitted
                        ? isCorrect && (isSelected || isMissedInSingle)
                          ? "border-green bg-green"
                          : isIncorrect
                            ? "border-red bg-red"
                            : isMissed
                              ? "border-red bg-red"
                              : "border-blue"
                        : isSelected
                          ? "border-blue bg-blue"
                          : "border-blue"
                    }
                  `}
                >
                  {(isSelected || (submitted && (isCorrect || isIncorrect))) &&
                    (submitted ? (
                      isCorrect ? (
                        CheckIcon
                      ) : isIncorrect ? (
                        XIcon
                      ) : null
                    ) : isSingleAnswer ? (
                      <span className="w-2 h-2 bg-white rounded-full block" />
                    ) : (
                      CheckIcon
                    ))}
                </span>

                <span>{answer.answer}</span>
              </li>
            );
          })}
        </ul>

        {submitted && (
          <div className="mb-4">
            {allCorrect ? (
              <p className="text-700 font-medium">
                Great job! You selected all the correct answers.
              </p>
            ) : (
              <p className="text-700 font-medium">
                This answer is incorrect
                {!isSingleAnswer && " or you missed an answer"}. The correct
                answer
                {correctAnswers.length > 1 ? "s are" : " is"}{" "}
                {correctAnswers.map((a, i) => (
                  <span key={a.i}>
                    <span className="font-bold">"{a.text}"</span>
                    {i < correctAnswers.length - 2 ? ", " : ""}
                    {i === correctAnswers.length - 2 ? " and " : ""}
                  </span>
                ))}
                .
              </p>
            )}
          </div>
        )}

        {submitted && context?.goToNext && (
          <div className="mt-4 text-center">
            <button
              onClick={context.goToNext}
              className="bg-blue text-white font-semibold px-6 py-2 rounded hover:bg-blue"
            >
              Next
            </button>
          </div>
        )}

        {!submitted && (
          <div className="mt-6 text-center">
            <button
              onClick={handleSubmit}
              disabled={
                (isSingleAnswer && selected === null) ||
                (!isSingleAnswer && selectedMultiple.length === 0)
              }
              className="bg-blue text-white font-semibold px-6 py-2 rounded
                hover:enabled:bg-secondary-dark
                disabled:bg-blue
                disabled:opacity-50"
            >
              Submit
            </button>
          </div>
        )}
      </Container>
    </Section>
  );
};

export default QuizQuestions;
