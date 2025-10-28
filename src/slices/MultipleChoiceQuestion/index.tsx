"use client";

import { Container, Section } from "@/components";
import { PrismicRichText } from "@prismicio/react";
import { FC, useEffect, useState } from "react";
import { Content } from "@prismicio/client";
import { SliceComponentProps } from "@prismicio/react";
import { useQuiz } from "@/hooks/useQuiz";
import { GlobalsDocumentData } from "../../../prismicio-types";

interface QuizQuestionContext {
  goToNext?: () => void;
  handleScore?: (
    isCorrect: boolean,
    questionIndex: number,
    isRequired: boolean,
    wasAnswered: boolean,
    wasSkipped?: boolean
  ) => void;
  currentIndex?: number;
  quizId?: string;
  total: number;
  quizCompleted: boolean;
  global: GlobalsDocumentData;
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
  const globalLabels = context?.global ?? {};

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

  const totalQuestions = context?.total;
  const isLastQuestion = context?.currentIndex === totalQuestions - 1;
  const allAnswered = answers.length === totalQuestions;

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
    context?.handleScore?.(
      isCorrect,
      context?.currentIndex ?? 0,
      isRequired,
      true // wasAnswered
    );
  };

  const allCorrect =
    submitted &&
    (isSingleAnswer
      ? selected !== null && selected === correctIndexes[0]
      : selectedMultiple.length > 0 &&
        correctIndexes.every((i) => selectedMultiple.includes(i)) &&
        selectedMultiple.every((i) => correctIndexes.includes(i)));

  const isRequired = slice.primary.required_question;

  return (
    <Section
      data-slice-type={slice.slice_type}
      data-slice-variation={slice.variation}
    >
      <Container>
        <div className="mb-4">
          {!isRequired ? (
            <span className="flex flex-row gap-2">
              <PrismicRichText field={slice.primary.question} />
              {!isRequired && <p>(Optional)</p>}
            </span>
          ) : (
            <PrismicRichText field={slice.primary.question} />
          )}
        </div>

        <p className="mb-4">
          {isSingleAnswer
            ? globalLabels?.choose_one_answer || "Choose only ONE best answer."
            : globalLabels?.choose_multiple_answers || "Choose all that apply."}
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
                className={`w-full rounded-md px-4 py-3 flex items-start gap-4 cursor-pointer shadow-primary-shadow focus:focus focus:outline-1 
                ${
                  submitted
                    ? isCorrect &&
                      (isSelected || (isSingleAnswer && selected !== index))
                      ? "border-[3px] border-correct-quiz-answer bg-correct-quiz-answer-light"
                      : isIncorrect
                        ? "border-[3px] border-incorrect-quiz-answer bg-incorrect-quiz-answer-light"
                        : !isSingleAnswer && isCorrect && !isSelected
                          ? "border-[3px] border-incorrect-quiz-answer bg-incorrect-quiz-answer-light"
                          : "border border-blue"
                    : isSelected
                      ? "border-[2px] border-blue bg-blue-light"
                      : "border border-blue"
                }`}
              >
                {/* Icon wrapper: square, doesn’t stretch, centers vertically */}
                <span
                  className={`
                  w-5 h-5 flex-shrink-0 flex items-center justify-center self-center
                  ${isSingleAnswer ? "rounded-full" : "rounded"}
                  ${
                    submitted
                      ? isCorrect &&
                        (isSelected || (isSingleAnswer && selected !== index))
                        ? "border-2 border-correct-quiz-answer bg-correct-quiz-answer"
                        : isIncorrect
                          ? "border-2 border-incorrect-quiz-answer bg-incorrect-quiz-answer"
                          : isMissed
                            ? "border-2 border-incorrect-quiz-answer bg-incorrect-quiz-answer"
                            : "border-2 border-blue bg-white"
                      : isSelected
                        ? "border-2 border-blue bg-blue"
                        : "border-2 border-blue bg-white"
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

                {/* Multiline answer */}
                <span className="text-left whitespace-pre-line">
                  {answer.answer}
                </span>
              </li>
            );
          })}
        </ul>

        {submitted && (
          <div className="mb-4">
            {allCorrect ? (
              <p className="text-700 font-medium">
                {globalLabels?.correct_quiz_answer_feedback ||
                  "Great job! You selected all the correct answers."}
              </p>
            ) : (
              <div className="text-700 font-medium">
                <p className="mb-2">
                  {globalLabels?.incorrect_quiz_answer_feedback ||
                    "Your answer is incorrect. The correct answers are:"}
                </p>
                <ul className="list-disc list-inside">
                  {correctAnswers.map((a, i) => (
                    <li key={i}>
                      <span className="font-bold">{a.text}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}

        {submitted && context?.goToNext && (
          <div className="mt-4 text-center">
            <button
              onClick={context.goToNext}
              className="btn btn-primary text-white font-semibold px-6 py-2 rounded"
            >
              {isLastQuestion && allAnswered && !context?.quizCompleted
                ? globalLabels.complete_quiz || "Complete Quiz"
                : isLastQuestion && allAnswered && context?.quizCompleted
                  ? globalLabels.next || "Next"
                  : globalLabels.next_question || "Next Question"}
            </button>
          </div>
        )}

        {!submitted && (
          <div className="mt-6 text-center flex justify-center gap-4">
            <button
              onClick={handleSubmit}
              disabled={
                (isSingleAnswer && selected === null) ||
                (!isSingleAnswer && selectedMultiple.length === 0)
              }
              className="btn btn-primary text-white font-semibold px-6 py-2 rounded disabled:bg-primary grow"
            >
              {globalLabels.submit_answer || "Submit"}
            </button>

            {!isRequired && context?.goToNext && (
              <button
                onClick={() => {
                  context?.handleScore?.(
                    false,
                    context?.currentIndex ?? 0,
                    isRequired,
                    false, // wasAnswered
                    true // wasSkipped
                  );
                  context?.goToNext?.();
                }}
                className="btn btn-secondary border border-primary font-semibold px-6 py-2 rounded"
              >
                {globalLabels.skip_question || "Skip"}
              </button>
            )}
          </div>
        )}
      </Container>
    </Section>
  );
};

export default QuizQuestions;
