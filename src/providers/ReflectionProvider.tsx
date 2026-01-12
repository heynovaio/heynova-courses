"use client";

import {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
} from "react";
import { useLesson } from "@/providers/LessonProvider";
import { useReflection, RatingResponse } from "@/hooks/useReflection";
import { GlobalsDocumentData } from "../../prismicio-types";

interface ReflectionContextType {
  answers: Record<string, string | RatingResponse>;
  setAnswer: (id: string, value: string | RatingResponse) => void;
  errors: Record<string, boolean>;
  submitted: boolean;
  setSubmitted: (submitted: boolean) => void;
  handleSubmitReflection: () => void;
  global: GlobalsDocumentData;
}

const ReflectionContext = createContext<ReflectionContextType | undefined>(
  undefined
);

interface ReflectionProviderProps {
  global: GlobalsDocumentData;
  children: ReactNode;
  requiredQuestionIds: string[];
}

export const ReflectionProvider = ({
  global,
  children,
  requiredQuestionIds,
}: ReflectionProviderProps) => {
  const { activeLesson, completeLesson } = useLesson();
  const reflectionId = activeLesson?.uid ?? "";

  const {
    submission,
    submitAnswer,
    answers: savedAnswers,
    completeSubmission,
  } = useReflection(reflectionId, {
    enabled: !!reflectionId,
  });

  const [answers, setAnswers] = useState<
    Record<string, string | RatingResponse>
  >({});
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
      const hydrated: Record<string, string | RatingResponse> = {};

      savedAnswers.forEach((ans) => {
        if (
          ans.question_id &&
          typeof ans.written_response === "string" &&
          !answers[ans.question_id] // don't overwrite manually typed input
        ) {
          hydrated[ans.question_id] = ans.written_response;
        } else if (
          ans.question_id &&
          ans.rating_response &&
          !answers[ans.question_id] // don't overwrite manually typed input
        ) {
          hydrated[ans.question_id] = ans.rating_response;
        }
      });

      if (Object.keys(hydrated).length > 0) {
        setAnswers((prev) => ({ ...hydrated, ...prev }));
      }
    }
  }, [savedAnswers]);

  const setAnswer = (id: string, value: string | RatingResponse) => {
    setAnswers((prev) => ({ ...prev, [id]: value }));
    setErrors((prev) => ({ ...prev, [id]: false }));
  };

  const handleSubmitReflection = async () => {
    if (!submission?.id) {
      console.warn("No submission available");
      return;
    }

    const newErrors: Record<string, boolean> = {};
    let hasError = false;

    requiredQuestionIds.forEach((questionId) => {
      const answer = answers[questionId];
      if (!answer || (typeof answer == "string" && answer.trim() === "")) {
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

      const questionIdsToSubmit = [
        ...new Set([
          ...requiredQuestionIds,
          ...Object.keys(answers),
        ]),
      ];

      if (questionIdsToSubmit.length === 0) {
        console.warn("No questions to submit");
        return;
      }

      await Promise.all(
        questionIdsToSubmit.map((questionId) =>
          submitAnswer.mutateAsync({
            questionId,
            writtenResponse:
              typeof answers[questionId] === "string"
                ? (answers[questionId] as string)
                : undefined,
            ratingResponse:
              typeof answers[questionId] !== "string"
                ? (answers[questionId] as RatingResponse)
                : undefined,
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
    <ReflectionContext.Provider
      value={{
        answers,
        setAnswer,
        errors,
        submitted,
        setSubmitted,
        handleSubmitReflection,
        global,
      }}
    >
      {children}
    </ReflectionContext.Provider>
  );
};

export const useReflectionContext = () => {
  const context = useContext(ReflectionContext);
  if (!context) {
    throw new Error(
      "useReflectionContext must be used within a ReflectionProvider"
    );
  }
  return context;
};
