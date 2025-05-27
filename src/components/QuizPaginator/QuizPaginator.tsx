"use client";

import { SliceZone } from "@prismicio/react";
import { useEffect, useState, useRef } from "react";
import { components } from "@/slices";
import { LessonQuizPageDocumentDataSlicesSlice } from "../../../prismicio-types";
import { useLesson } from "@/providers/LessonProvider";
import { useQuiz } from "@/hooks/useQuiz";
import { useQueryClient } from "@tanstack/react-query";

interface QuizPaginatorContext {
  goToNext: () => void;
  goToIndex: (index: number) => void;
  handleScore: (isCorrect: boolean, questionIndex: number) => void;
  score: number;
  total: number;
  passed: boolean;
  requiredScore: number;
  scoreTypeAsPercentage: boolean;
  currentIndex: number;
  quizId: string;
}

type QuizResult = "correct" | "incorrect" | "unanswered";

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
}> = ({
  slices,
  onQuizUpdate,
  quizIndex,
  setQuizIndex,
  onQuizRetryRequested,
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

  useEffect(() => {
    if (
      submission?.is_completed &&
      !quizResults.includes("unanswered") &&
      quizIndex !== totalQuestions &&
      !hasInitialized
    ) {
      setQuizIndex(totalQuestions); // force results screen
    }
  }, [submission?.is_completed, quizResults, totalQuestions, quizIndex]);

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

    if (!hasInitialized.current) {
      hasInitialized.current = true;
      const firstUnanswered = results.findIndex((r) => r === "unanswered");

      if (firstUnanswered !== -1) {
        setQuizIndex(firstUnanswered);
      } else {
        const resultIndex = slices.findIndex(
          (s) => s.slice_type === "quiz_results"
        );
        if (resultIndex !== -1) {
          setQuizIndex(totalQuestions); // go to results
        }
      }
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
        ? Math.round((score / totalQuestions) * 100)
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
      const firstUnansweredIndex = quizResults.findIndex(
        (r) => r === "unanswered"
      );
      if (firstUnansweredIndex !== -1) {
        setQuizIndex(firstUnansweredIndex);
      }
    } else {
      setQuizIndex(totalQuestions);
    }
  };

  const goToIndex = (i: number) => {
    if (i >= 0 && i < totalQuestions) {
      setQuizIndex(i);
    }
  };

  const handleScore = (isCorrect: boolean, questionIndex: number) => {
    setQuizResults((prev) => {
      const updated = [...prev];
      updated[questionIndex] = isCorrect ? "correct" : "incorrect";
      setScore(updated.filter((r) => r === "correct").length);
      return updated;
    });
  };

  const passed = scoreTypeAsPercentage
    ? (score / totalQuestions) * 100 >= requiredScore
    : score >= requiredScore;

  const allAnswered = !quizResults.includes("unanswered");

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
