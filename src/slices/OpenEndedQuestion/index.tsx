"use client";

import { FC, useState } from "react";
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
  let contextAvailable = true;

  // Define fallbacks
  let answer = "";
  let setAnswer = (_id: string, _val: string) => {};
  let submittedFromContext = false;

  try {
    const feedback = useFeedbackContext();
    answer = feedback.answers[slice.id] || "";
    setAnswer = feedback.setAnswer;
    submittedFromContext = feedback.submitted;
  } catch (err) {
    contextAvailable = false;
  }

  const [localAnswer, setLocalAnswer] = useState("");
  const [localSubmitted, setLocalSubmitted] = useState(false);

  const isSubmitted = contextAvailable ? submittedFromContext : localSubmitted;
  const value = contextAvailable ? answer : localAnswer;

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const val = e.target.value;
    contextAvailable ? setAnswer(slice.id, val) : setLocalAnswer(val);
  };

  const handleLocalSubmit = () => {
    if (localAnswer.trim()) {
      setLocalSubmitted(true);
      console.log("Submitted answer:", localAnswer);
    }
  };

  return (
    <Section data-slice-type={slice.slice_type}>
      <Container>
        <div className="mb-4">
          <PrismicRichText field={slice.primary.question} />
        </div>

        <textarea
          className="w-full border border-focus rounded-md p-3 min-h-[150px]
             focus:outline-none focus:ring-2 focus:ring-focus focus:border-focus
             disabled:bg-gray-100 disabled:text-gray-700"
          placeholder={"Type your answer here..."}
          value={value}
          onChange={handleChange}
          disabled={isSubmitted}
        />

        {isSubmitted && context?.goToNext && (
          <div className="mt-4 text-center">
            <button
              onClick={context.goToNext}
              className="bg-blue-600 text-white font-semibold px-6 py-2 rounded hover:bg-blue-700"
            >
              Next
            </button>
          </div>
        )}

        {!contextAvailable && !isSubmitted && (
          <div className="mt-4 text-center">
            <button
              onClick={handleLocalSubmit}
              disabled={!localAnswer.trim()}
              className="bg-secondary text-white font-semibold px-6 py-2 rounded
                hover:enabled:bg-secondary-dark
                disabled:bg-secondary-light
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

export default OpenEndedQuestion;
