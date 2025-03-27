"use client";
import { useLesson } from "@/providers/LessonProvider";
import { FilledContentRelationshipField } from "@prismicio/client";
import Link from "next/link";
import React from "react";
import { GlobalsDocumentData } from "../../../prismicio-types";
import { FaRedo } from "react-icons/fa";

interface LessonButtonsProps {
  global: GlobalsDocumentData;
}

export const LessonButtons: React.FC<LessonButtonsProps> = ({ global }) => {
  const {
    activeLesson,
    lessons,
    nextLesson,
    completeLesson,
    incompleteLesson,
  } = useLesson();

  const activeLessonIndex = lessons?.findIndex(
    (lesson) => lesson.uid === activeLesson?.uid
  );

  const isLastLesson = lessons && activeLessonIndex === lessons.length - 1;
  const moduleUID = (activeLesson?.data.module as FilledContentRelationshipField)?.uid;
  const destinationHref = isLastLesson
    ? `/modules?module=${(moduleUID || "")}`
    : `/modules/${moduleUID}/${nextLesson?.uid}`;

  const buttonLabel = isLastLesson
    ? global.back_to_modules || "Back to Modules"
    : global.next_lesson || "Next Lesson";

  const handleClick = async (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (activeLesson && !activeLesson.completed) {
      e.preventDefault();
      completeLesson();
      window.location.href = destinationHref; 
    }
  };

  return (
    <div className="flex flex-wrap bg-black px-10 py-7 justify-center print:hidden">
      {activeLesson?.completed && (
        <button
          onClick={incompleteLesson}
          className="mr-auto"
        >
          <FaRedo className="inline-block transition duration-500 text-white hover:rotate-90 hover:scale-11" />
        </button>
      )}
      <Link
        href={destinationHref}
        onClick={handleClick}
        className="btn btn-primary transition duration-500 ml-auto"
      >
        {buttonLabel}
      </Link>

      
    </div>
  );
};

export default LessonButtons;
