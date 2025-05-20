"use client";

import { SliceZone } from "@prismicio/react";
import { useState, useEffect } from "react";
import { components } from "@/slices";
import { LessonQuizPageDocumentDataSlicesSlice } from "../../../prismicio-types";
import { useLesson } from "@/providers/LessonProvider";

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
}> = ({ slices, onQuizUpdate, quizIndex, setQuizIndex }) => {
  const [score, setScore] = useState(0);

  const questionSlices = slices.filter(
    (s) => s.slice_type === "quiz_questions"
  );
  const totalQuestions = questionSlices.length;

  const [quizResults, setQuizResults] = useState<QuizResult[]>(
    Array(totalQuestions).fill("unanswered")
  );

  const { activeLesson } = useLesson();

  const scoreTypeAsPercentage =
    activeLesson?.type === "lesson_quiz_page" &&
    Boolean((activeLesson.data as any)?.score_type);

  const requiredScore =
    activeLesson?.type === "lesson_quiz_page"
      ? ((activeLesson.data as any).minimum_score_required ?? 0)
      : 0;

  const goToNext = () => {
    const nextIndex = quizIndex + 1;

    // If not on last question yet, go to next
    if (nextIndex < totalQuestions) {
      setQuizIndex(nextIndex);
    } else if (!allAnswered) {
      // Jump to first unanswered question if there are any
      const firstUnansweredIndex = quizResults.findIndex(
        (res) => res === "unanswered"
      );
      if (firstUnansweredIndex !== -1) {
        setQuizIndex(firstUnansweredIndex);
      }
    } else {
      // All answered: show results
      setQuizIndex(totalQuestions); // will trigger quiz_results slice render
    }
  };

  const goToIndex = (i: number) => {
    if (i >= 0 && i < totalQuestions) {
      setQuizIndex(i);
    }
  };

  const handleScore = (isCorrect: boolean, questionIndex: number) => {
    setQuizResults((prev) => {
      const updated = prev.map((result, i) =>
        i === questionIndex ? (isCorrect ? "correct" : "incorrect") : result
      );

      // Count the correct answers in the updated array
      const newScore = updated.filter((r) => r === "correct").length;
      setScore(newScore);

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
  };

  useEffect(() => {
    onQuizUpdate?.({
      score,
      total: totalQuestions,
      quizResults,
    });
  }, [score, quizResults]);

  useEffect(() => {
    if (quizIndex === totalQuestions && quizResults.includes("unanswered")) {
      const firstUnansweredIndex = quizResults.findIndex(
        (res) => res === "unanswered"
      );
      setQuizIndex(firstUnansweredIndex);
    }
  }, [quizIndex, quizResults, totalQuestions]);

  // Determine which slice to render
  const currentSlice =
    quizIndex < totalQuestions
      ? questionSlices[quizIndex]
      : allAnswered
        ? slices.find((s) => s.slice_type === "quiz_results")
        : questionSlices[totalQuestions - 1]; // fallback to last question if not all answered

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
