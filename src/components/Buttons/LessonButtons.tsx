import { useLesson } from "@/providers/LessonProvider";
import React from "react";
import { FaCheck } from "react-icons/fa";

export const LessonButtons = () => {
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

  // TODO: This doesn't work... I can console log the UID and its correct, but when I do it here, it doesn't work
  const activeModuleUid = `/modules?moduleId=${activeLesson?.data.module.uid}`;

  return (
    <div className="flex flex-wrap md:gap-12 gap-5 justify-center">
      <button
        onClick={handleToggleCompletion}
        className="flex justify-center items-center gap-2 btn btn-outline-secondary border-primary text-primary hover:text-black hover:border-black transition duration-500"
      >
        <FaCheck />
        {activeLesson?.completed ? "Completed" : "Mark as Complete"}
      </button>

      {/* Goes to next lesson in Module else it is hidden */}
      {lessons && activeLessonIndex !== lessons.length - 1 ? (
        <a className="btn btn-primary" href={nextLesson?.uid}>
          Next Lesson
        </a>
      ) : (
        <a className="btn btn-secondary" href={activeModuleUid}>
          Back to Modules
        </a>
      )}
    </div>
  );
};

export default LessonButtons;
