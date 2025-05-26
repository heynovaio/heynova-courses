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

  const lineCount = isSubmitted ? answer.split("\n").length : 1;
  const rows = isSubmitted ? Math.max(10, lineCount) : 10;
  console.log("rows", rows);

  let contextAvailable = true;
  try {
    const feedback = useFeedbackContext();
    answer = feedback.answers[slice.id] || "";
    setAnswer = feedback.setAnswer;
    isSubmitted = feedback.submitted;
    error = feedback.errors[slice.id] || false;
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
          {...(isSubmitted && {
            rows: Math.max(7, answer.split("\n").length),
          })}
          className={`w-full border rounded-md p-3 focus:outline-none
    focus:ring-2 ${error ? "ring-red border-red" : "ring-focus border-focus"}
    focus:border-focus
    disabled:bg-gray-100 disabled:text-gray-700 transition-colors duration-150`}
          placeholder="Type your answer here..."
          value={answer}
          onChange={handleChange}
          disabled={isSubmitted}
        />

        {error && (
          <p className="text-red font-semibold mt-2 text-base">
            {" "}
            Please answer this question before continuing.{" "}
          </p>
        )}

        {isSubmitted && context?.goToNext && (
          <div className="mt-4 text-center">
            <button
              onClick={context.goToNext}
              className="bg-blue text-white font-semibold px-6 py-2 rounded hover:bg-blue"
            >
              Next
            </button>
          </div>
        )}
      </Container>
    </Section>
  );
};

export default OpenEndedQuestion;
