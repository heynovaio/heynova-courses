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
  // If it is a lesson page
  const {
    activeLesson,
    lessons,
    nextLesson,
    completeLesson,
    incompleteLesson,
  } = useLesson();

  // Find active lesson index
  const activeLessonIndex = lessons?.findIndex(
    (lesson) => lesson.uid === activeLesson?.uid,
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

  return (
    <div className="flex flex-wrap bg-black px-10 py-7 md:gap-12 gap-5 justify-center print:hidden">
      <button
        onClick={handleToggleCompletion}
        className="flex justify-center items-center gap-2 btn btn-outline-secondary border-primary text-primary hover:text-black hover:border-black transition duration-500"
      >
        <FaCheck />
        {activeLesson?.completed
          ? global.completed || "Completed"
          : global.mark_as_completed || "Mark as Completed"}
      </button>

      {/* Goes to next lesson in Module else it is hidden */}
      {lessons && activeLessonIndex !== lessons.length - 1 ? (
        <a className="btn btn-primary" href={nextLesson?.uid}>
          {global.next_lesson || "Next Lesson"}
        </a>
      ) : (
        <Link className="btn btn-secondary" href={activeModuleUid}>
          {global.back_to_modules || "Back to Modules"}
        </Link>
      )}
    </div>
  );
};

export default LessonButtons;
