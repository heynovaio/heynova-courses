"use client";

import {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
} from "react";
import { useLesson } from "@/providers/LessonProvider";
import { useQuiz } from "@/hooks/useQuiz";
import { GlobalsDocumentData } from "../../prismicio-types";

interface FeedbackContextType {
  answers: Record<string, string>;
  setAnswer: (id: string, value: string) => void;
  errors: Record<string, boolean>;
  submitted: boolean;
  setSubmitted: (submitted: boolean) => void;
  handleSubmitFeedback: () => void;
  global: GlobalsDocumentData;
}

const FeedbackContext = createContext<FeedbackContextType | undefined>(
  undefined
);

interface FeedbackProviderProps {
  global: GlobalsDocumentData;
  children: ReactNode;
  requiredQuestionIds: string[];
}

export const FeedbackProvider = ({
  global,
  children,
  requiredQuestionIds,
}: FeedbackProviderProps) => {
  const { activeLesson, completeLesson } = useLesson();
  const quizId = activeLesson?.uid ?? "";

  const {
    submission,
    submitAnswer,
    answers: savedAnswers,
    completeSubmission,
  } = useQuiz(quizId, {
    enabled: !!quizId,
  });

  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [errors, setErrors] = useState<Record<string, boolean>>({});
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (submission?.is_completed) {
      setSubmitted(true);
    }
  }, [submission?.is_completed]);

  // Hydrate from saved answers
  useEffect(() => {
    if (savedAnswers?.length) {
      const hydrated: Record<string, string> = {};

      savedAnswers.forEach((ans) => {
        if (
          ans.question_id &&
          typeof ans.written_response === "string" &&
          !answers[ans.question_id] // don't overwrite manually typed input
        ) {
          hydrated[ans.question_id] = ans.written_response;
        }
      });

      if (Object.keys(hydrated).length > 0) {
        setAnswers((prev) => ({ ...hydrated, ...prev }));
      }
    }
  }, [savedAnswers]);

  const setAnswer = (id: string, value: string) => {
    setAnswers((prev) => ({ ...prev, [id]: value }));
    setErrors((prev) => ({ ...prev, [id]: false }));
  };

  const handleSubmitFeedback = async () => {
    if (!submission?.id) {
      console.warn("No submission available");
      return;
    }

    const newErrors: Record<string, boolean> = {};
    let hasError = false;

    requiredQuestionIds.forEach((questionId) => {
      const answer = answers[questionId];
      if (!answer || answer.trim() === "") {
        newErrors[questionId] = true;
        hasError = true;
      }
    });

    if (hasError) {
      setErrors(newErrors);
      console.warn("Missing answers for:", Object.keys(newErrors));
      return;
    }

    setErrors({});
    setSubmitting(true);

    try {
      await Promise.all(
        requiredQuestionIds.map((questionId) =>
          submitAnswer.mutateAsync({
            questionId,
            writtenResponse: answers[questionId],
          })
        )
      );

      await completeSubmission({
        score: null,
        requiredPassingScore: null,
      });

      setSubmitted(true);

      completeLesson();
    } catch (err) {
      console.error("Submission failed:", err);
      alert("Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <FeedbackContext.Provider
      value={{
        answers,
        setAnswer,
        errors,
        submitted,
        setSubmitted,
        handleSubmitFeedback,
        global,
      }}
    >
      {children}
    </FeedbackContext.Provider>
  );
};

export const useFeedbackContext = () => {
  const context = useContext(FeedbackContext);
  if (!context) {
    throw new Error(
      "useFeedbackContext must be used within a FeedbackProvider"
    );
  }
  return context;
};
