"use client";
import { useLesson } from "@/providers/LessonProvider";
import { FilledContentRelationshipField, asLink } from "@prismicio/client";
import { useRouter } from "next/navigation";
import Link from "next/link";
import React from "react";
import { GlobalsDocumentData } from "../../../prismicio-types";
import { FaRedo } from "react-icons/fa";
import { useLang } from "@/utils/getLang";
import { useFeedback } from "@/hooks/useFeedback";
import { fixHref } from "@/utils/fixHref";
import { FixedPrismicLink } from "@/components/FixedPrismicLink";
import { useReflection } from "@/hooks/useReflection";

interface LessonButtonsProps {
  global: GlobalsDocumentData;
  onRestartFeedback?: () => void;
  onRestartReflection?: () => void;
}

export const LessonButtons: React.FC<LessonButtonsProps> = ({
  global,
  onRestartFeedback,
  onRestartReflection,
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

  const isQuizPage =
    activeLesson?.type === "lesson_quiz_page" ||
    activeLesson?.type === "lesson_feedback_page";

  const { createNewSubmission } = useFeedback(activeLesson?.uid as string, {
    enabled: isQuizPage,
  });

  const { createNewSubmission: createNewReflectionSubmission } = useReflection(
    activeLesson?.uid as string,
    {
      enabled: !isQuizPage,
    }
  );

  const handleInterceptedClick = async (
    e: React.MouseEvent<HTMLAnchorElement>,
    href: string
  ) => {
    if (activeLesson && !activeLesson.completed) {
      e.preventDefault();

      if (!isQuizPage) {
        completeLesson();
      }

      router.push(href);
    }
  };

  return (
    <div className="flex flex-wrap bg-black px-10 py-7 gap-[2rem] justify-between flex-row-reverse print:hidden">
      {isLastLesson ? (
        <>
          {nextModule && (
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
      )}

      {activeLesson?.completed && (
        <button
          onClick={() => {
            incompleteLesson();
            if (activeLesson.type === "lesson_feedback_page") {
              createNewSubmission().then(() => {
                onRestartFeedback?.();
              });
            }
            if (activeLesson.type === "lesson_page") {
              createNewReflectionSubmission().then(() => {
                onRestartReflection?.();
              });
            }

            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
          className="px-16 mx-1 group"
          title="Redo Lesson"
        >
          <FaRedo className="inline-block transition-transform duration-500 text-white group-hover:rotate-180 group-hover:scale-110 mx-2" />
        </button>
      )}
    </div>
  );
};

export default LessonButtons;
