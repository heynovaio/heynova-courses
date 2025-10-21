"use client";

import { FC } from "react";
import { SliceComponentProps } from "@prismicio/react";
import { Content } from "@prismicio/client";
import { PrismicRichText } from "@prismicio/react";
import { Container, Section } from "@/components";
import { useFeedbackContext } from "@/providers/FeedbackProvider";

interface OpenEndedContext {
  goToNext?: () => void;
}

export type OpenEndedQuestionProps = SliceComponentProps<
  Content.OpenEndedQuestionSlice,
  OpenEndedContext
>;

const OpenEndedQuestion: FC<OpenEndedQuestionProps> = ({ slice, context }) => {
  let answer = "";
  let setAnswer = (_id: string, _val: string) => {};
  let isSubmitted = false;
  let error = false;
  const isRequired = slice.primary.required_question;

  let contextAvailable = true;
  let globalLabels;
  try {
    const feedback = useFeedbackContext();
    answer =
      typeof feedback.answers[slice.id] === "string"
        ? (feedback.answers[slice.id] as string)
        : "";
    setAnswer = feedback.setAnswer;
    isSubmitted = feedback.submitted;
    error = feedback.errors[slice.id] || false;
    globalLabels = feedback.global;
  } catch (err) {
    contextAvailable = false;
  }

  if (!contextAvailable) return null;

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setAnswer(slice.id, e.target.value);
  };

  return (
    <Section data-slice-type={slice.slice_type}>
      <Container>
        <div className="mb-4">
          <PrismicRichText field={slice.primary.question} />
        </div>

        <textarea
          rows={Math.min(Math.max(answer.split("\n").length, 4), 8)}
          className={`w-full border rounded-md p-3 focus:outline-none
            focus:ring-2 ${error ? "ring-incorrect-quiz-answer border-incorrect-quiz-answer" : "ring-focus border-focus"}
            focus:border-focus
            disabled:bg-gray-100 disabled:text-gray-700 transition-colors duration-150`}
          placeholder="Type your answer here..."
          value={answer}
          onChange={handleChange}
          disabled={isSubmitted}
        />

        {error && (
          <p className="text-incorrect-quiz-answer font-semibold mt-2 text-base">
            {globalLabels?.quiz_answer_required_warning ||
              "Please answer this question before continuing."}
          </p>
        )}

        {isSubmitted && context?.goToNext && (
          <div className="mt-4 text-center">
            <button
              onClick={context.goToNext}
              className="btn btn-primiary text-white font-semibold px-6 py-2 rounded"
            >
              {globalLabels?.next_question || "Next"}
            </button>
            {!isRequired && context?.goToNext && (
              <button
                onClick={context.goToNext}
                className="btn btn-secondary border border-primary font-semibold px-6 py-2 rounded"
              >
                Skip
              </button>
            )}
          </div>
        )}
      </Container>
    </Section>
  );
};

export default OpenEndedQuestion;
