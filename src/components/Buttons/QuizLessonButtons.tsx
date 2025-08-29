"use client";

import { useLesson } from "@/providers/LessonProvider";
import { FilledContentRelationshipField, asLink } from "@prismicio/client";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { FixedPrismicLink } from "@/components/FixedPrismicLink";
import React from "react";
import { GlobalsDocumentData } from "../../../prismicio-types";
import { useQuiz } from "@/hooks/useQuiz";
import { useLang } from "@/utils/getLang";
import { fixHref } from "@/utils/fixHref";

interface LessonButtonsProps {
  global: GlobalsDocumentData;
  onQuizRetry?: () => void;
}

export const QuizLessonButtons: React.FC<LessonButtonsProps> = ({
  global,
  onQuizRetry,
}) => {
  const {
    activeLesson,
    lessons,
    nextLesson,
    nextModule,
    completeLesson,
    incompleteLesson,
  } = useLesson();

  const router = useRouter();
  const lang = useLang();

  const activeLessonIndex = lessons?.findIndex(
    (lesson) => lesson.uid === activeLesson?.uid
  );

  const isLastLesson = lessons && activeLessonIndex === lessons.length - 1;
  const moduleUID = (
    activeLesson?.data.module as FilledContentRelationshipField
  )?.uid;
  const backToModulesHref = fixHref(
    `/${lang}/modules?module=${moduleUID || ""}`
  );

  const quizId = activeLesson?.uid;
  const { submission } = useQuiz(quizId as string, {
    enabled: !!quizId,
  });

  const isPassingGrade =
    (typeof submission?.score === "number" &&
      typeof submission?.required_passing_score === "number" &&
      submission.score >= submission.required_passing_score) ||
    !submission?.required_passing_score;

  const handleInterceptedClick = async (
    e: React.MouseEvent<HTMLAnchorElement>,
    href: string
  ) => {
    if (activeLesson && !activeLesson.completed) {
      e.preventDefault();

      if (
        submission?.is_completed &&
        activeLesson?.type === "lesson_quiz_page" &&
        (!activeLesson.data.allow_multiple_attempts ||
          (activeLesson.data.allow_multiple_attempts && isPassingGrade))
      ) {
        completeLesson();
      }
      router.push(href);
    }
  };

  if (!submission?.is_completed) {
    return (
      <div className="flex flex-wrap bg-black px-10 py-7 justify-center gap-[2.5rem] print:hidden h-32" />
    );
  }

  const showNextModuleButton = nextModule && isPassingGrade;

  const showNextLessonButton = nextLesson && isPassingGrade;

  return (
    <div className="flex flex-wrap bg-black px-10 py-7 justify-center gap-[2.5rem] print:hidden">
      {/* Try Again if allowed */}
      {submission?.is_completed &&
        activeLesson?.type === "lesson_quiz_page" &&
        activeLesson?.data?.allow_multiple_attempts && (
          <button
            onClick={() => {
              if (onQuizRetry) {
                incompleteLesson();
                onQuizRetry();
              } else {
                console.warn("Retry handler not provided");
              }
            }}
            className="btn px-6 py-3 btn-outline-secondary border-complementary border-2 text-complementary hover:text-secondary hover:border-secondary"
          >
            {"Try Again"}
          </button>
        )}
      {isLastLesson ? (
        <>
          {showNextModuleButton && (
            <Link
              href={fixHref(`/${lang}/modules?module=${nextModule.uid}`)}
              onClick={(e) => {
                const href = fixHref(
                  `/${lang}/modules?module=${nextModule.uid}`
                );
                handleInterceptedClick(e, href);
              }}
              className="btn btn-primary transition duration-500"
            >
              {global.next_module || "Next Module"}
            </Link>
          )}
          <Link
            href={backToModulesHref}
            onClick={(e) => handleInterceptedClick(e, backToModulesHref)}
            className="btn btn-secondary transition duration-500"
          >
            {global.back_to_modules || "Back to Modules"}
          </Link>
        </>
      ) : (
        showNextLessonButton && (
          <FixedPrismicLink
            document={nextLesson}
            className="btn btn-primary transition duration-500"
            onClick={(e) => {
              const href = fixHref(asLink(nextLesson) || "/");
              handleInterceptedClick(e, href);
            }}
          >
            {global.next_lesson || "Next Lesson"}
          </FixedPrismicLink>
        )
      )}
    </div>
  );
};

export default QuizLessonButtons;
