"use client";

import { SliceZone } from "@prismicio/react";
import { useEffect, useState, useRef } from "react";
import { components } from "@/slices";
import { LessonQuizPageDocumentDataSlicesSlice } from "../../../prismicio-types";
import { useLesson } from "@/providers/LessonProvider";
import { useQuiz } from "@/hooks/useQuiz";
import { useQueryClient } from "@tanstack/react-query";
import { GlobalsDocumentData } from "../../../prismicio-types";

interface QuizPaginatorContext {
  goToNext: () => void;
  goToIndex: (index: number) => void;
  handleScore: (
    isCorrect: boolean,
    questionIndex: number,
    isRequired: boolean,
    wasAnswered: boolean,
    wasSkipped?: boolean
  ) => void;
  score: number;
  total: number;
  passed: boolean;
  requiredScore: number;
  scoreTypeAsPercentage: boolean;
  currentIndex: number;
  quizId: string;
  quizCompleted: boolean;
  global: GlobalsDocumentData;
}

type QuizResult = "correct" | "incorrect" | "skipped" | "unanswered";

export const QuizPaginator: React.FC<{
  slices: LessonQuizPageDocumentDataSlicesSlice[];
  onQuizUpdate?: (data: {
    score: number;
    total: number;
    quizResults: QuizResult[];
  }) => void;
  quizIndex: number;
  setQuizIndex: (i: number) => void;
  onQuizRetryRequested?: (callback: () => void) => void;
  global: GlobalsDocumentData;
}> = ({
  slices,
  onQuizUpdate,
  quizIndex,
  setQuizIndex,
  onQuizRetryRequested,
  global,
}) => {
  const queryClient = useQueryClient();
  const questionSlices = slices.filter(
    (s) => s.slice_type === "quiz_questions"
  );
  const totalQuestions = questionSlices.length;

  const { activeLesson } = useLesson();
  const quizId = activeLesson?.uid ?? "";
  const { submission, answers, completeSubmission, createNewSubmission } =
    useQuiz(quizId, {
      enabled: true,
    });

  const [score, setScore] = useState(0);
  const [quizResults, setQuizResults] = useState<QuizResult[]>(
    Array(totalQuestions).fill("unanswered")
  );

  const hasInitialized = useRef(false);

  // Calculate correct/incorrect/unanswered from Supabase answers
  useEffect(() => {
    if (!answers || answers.length === 0) {
      hasInitialized.current = true;
      return;
    }

    const results = questionSlices.map((slice) => {
      const answer = answers.find((a) => a.question_id === slice.id);
      if (!answer?.multiple_choice_response) return "unanswered";

      const selected = answer.multiple_choice_response;
      const correct = slice.primary.answers
        .map((a, i) => (a.is_correct_answer ? i : null))
        .filter((i): i is number => i !== null);

      const isCorrect = slice.primary.select_single_answer
        ? selected[0] === correct[0]
        : selected.length > 0 &&
          correct.every((i) => selected.includes(i)) &&
          selected.every((i) => correct.includes(i));

      return isCorrect ? "correct" : "incorrect";
    });

    setQuizResults(results);
    setScore(results.filter((r) => r === "correct").length);

    // Only initialize after results have been calculated
    if (!hasInitialized.current) {
      const firstUnanswered = results.findIndex((r) => r === "unanswered");

      if (firstUnanswered !== -1) {
        setQuizIndex(firstUnanswered);
      } else {
        setQuizIndex(totalQuestions); // go to results
      }

      hasInitialized.current = true;
    }
  }, [answers]);

  const scoreTypeAsPercentage =
    activeLesson?.type === "lesson_quiz_page" &&
    Boolean((activeLesson.data as any)?.score_type);

  const requiredScore =
    activeLesson?.type === "lesson_quiz_page"
      ? ((activeLesson.data as any).minimum_score_required ?? 0)
      : 0;

  useEffect(() => {
    const allAnswered = !quizResults.includes("unanswered");

    if (allAnswered && submission?.id && !submission.is_completed) {
      const finalScore = scoreTypeAsPercentage
        ? Math.round((score / gradedCount) * 100)
        : score;

      if (currentSlice?.slice_type === "quiz_results") {
        completeSubmission({
          score: finalScore,
          requiredPassingScore: requiredScore,
        });
      }
    }
  }, [
    quizResults,
    score,
    totalQuestions,
    requiredScore,
    scoreTypeAsPercentage,
    completeSubmission,
    submission?.id,
    submission?.is_completed,
  ]);

  const goToNext = () => {
    const nextIndex = quizIndex + 1;

    if (nextIndex < totalQuestions) {
      setQuizIndex(nextIndex);
    } else if (!allAnswered) {
      // Skip over any unanswered questions only
      const firstUnansweredIndex = quizResults.findIndex(
        (r) => r === "unanswered"
      );
      if (firstUnansweredIndex !== -1) {
        setQuizIndex(firstUnansweredIndex);
      }
    } else {
      setQuizIndex(totalQuestions); // go to results
    }
  };

  const goToIndex = (i: number) => {
    if (i >= 0 && i < totalQuestions) {
      setQuizIndex(i);
    }
  };

  const handleScore = (
    isCorrect: boolean,
    questionIndex: number,
    isRequired: boolean,
    wasAnswered: boolean,
    wasSkipped: boolean = false
  ) => {
    setQuizResults((prev) => {
      const updated = [...prev];
      if (wasSkipped) {
        updated[questionIndex] = "skipped";
      } else if (!wasAnswered) {
        updated[questionIndex] = "unanswered";
      } else {
        updated[questionIndex] = isCorrect ? "correct" : "incorrect";
      }
      return updated;
    });
  };

  const gradedCount = questionSlices.filter((slice, i) => {
    const answeredOrRequired =
      quizResults[i] !== "unanswered" && quizResults[i] !== "skipped";
    const isRequired = slice.primary.required_question;
    return isRequired || answeredOrRequired;
  }).length;

  const passed = scoreTypeAsPercentage
    ? gradedCount > 0 && (score / gradedCount) * 100 >= requiredScore
    : score >= requiredScore;

  // Consider skipped as answered
  const allAnswered = !quizResults.some((r) => r === "unanswered");

  const contextWithHelpers: QuizPaginatorContext = {
    goToNext,
    goToIndex,
    handleScore,
    score,
    total: totalQuestions,
    passed,
    requiredScore,
    scoreTypeAsPercentage,
    currentIndex: quizIndex,
    quizId,
    quizCompleted: submission?.is_completed || false,
    global,
  };

  useEffect(() => {
    onQuizUpdate?.({
      score,
      total: totalQuestions,
      quizResults,
    });
  }, [score, quizResults]);

  const currentSlice =
    quizIndex < totalQuestions
      ? questionSlices[quizIndex]
      : allAnswered
        ? slices.find((s) => s.slice_type === "quiz_results")
        : questionSlices[totalQuestions - 1];

  useEffect(() => {
    if (typeof onQuizRetryRequested === "function") {
      onQuizRetryRequested(async () => {
        setScore(0);
        setQuizIndex(0);
        setQuizResults(Array(totalQuestions).fill("unanswered"));
        hasInitialized.current = true;

        const result = await createNewSubmission();
        if (result?.submission?.id) {
          await queryClient.invalidateQueries({
            queryKey: ["quizAnswers", result.submission.id],
          });
        }
      });
    }
  }, [onQuizRetryRequested, createNewSubmission, totalQuestions, queryClient]);

  return (
    <div className="w-full max-w-xl mx-auto">
      <SliceZone
        slices={currentSlice ? [currentSlice] : []}
        components={components}
        context={contextWithHelpers}
      />
    </div>
  );
};
