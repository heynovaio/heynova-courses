import { useLesson } from "@/providers/LessonProvider";
import { FilledContentRelationshipField } from "@prismicio/client";
import Link from "next/link";
import React from "react";
import { FaCheck } from "react-icons/fa";
import { GlobalsDocumentData } from "../../../prismicio-types";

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

  const handleToggleCompletion = () => {
    if (activeLesson) {
      if (activeLesson.completed) {
        incompleteLesson();
      } else {
        completeLesson();
      }
    }
  };

  const activeModuleUid = `/modules?module=${(activeLesson?.data.module as FilledContentRelationshipField).uid}`;

  // Truncate lessonTitle to 20 characters and add ellipsis if needed
  const lessonTitle =
    (activeLesson?.data.title || "Lesson").length > 20
      ? `${(activeLesson?.data.title || "Lesson").slice(0, 17)}...`
      : activeLesson?.data.title || "Lesson";

  return (
    <div className="flex flex-wrap bg-black px-10 py-7 md:gap-12 gap-5 justify-between print:hidden">
      <button
        onClick={handleToggleCompletion}
        className="flex justify-center items-center gap-2 btn btn-secondary hover:border-black transition duration-500"
      >
        {activeLesson?.completed ? (
          <>
            <FaCheck /> {lessonTitle} {global.completed || "is Complete!"}
          </>
        ) : (
          <>
            <FaCheck />
            Mark <strong>{lessonTitle}</strong> complete
          </>
        )}
      </button>

      {lessons && activeLessonIndex !== lessons.length - 1 ? (
        <Link className="btn btn-primary" href={nextLesson?.uid || "#"}>
          {global.next_lesson || "Next Lesson"}
        </Link>
      ) : (
        <Link className="btn btn-secondary" href={activeModuleUid}>
          {global.back_to_modules || "Back to Modules"}
        </Link>
      )}
    </div>
  );
};

export default LessonButtons;
