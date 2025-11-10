"use client";

import { SliceZone } from "@prismicio/react";
import React, { useState, useRef, useCallback } from "react";
import {
  LessonButtons,
  LessonHero,
  LessonTitleBox,
  Loading,
  QuizLessonButtons,
  QuizPaginator,
  QuizTitleBox,
  FeedbackSubmitButton,
} from "@/components";
import { components } from "@/slices";
import { GlobalsDocumentData } from "../../prismicio-types";
import { useLesson } from "@/providers/LessonProvider";
import { PrintButton } from "./Buttons/PrintButton";
import { AudioButton } from "./Buttons/AudioButton";
import { isFilled } from "@prismicio/client";
import { FeedbackProvider } from "@/providers/FeedbackProvider";
import { ReflectionProvider } from "@/providers/ReflectionProvider";
import { ReflectionSubmitButton } from "./Buttons/ReflectionSubmitButton";

interface ActiveLessonProps {
  context: {
    lang: string;
    anchorIds: { id: string; label: string; lessonUid: string }[];
    global: GlobalsDocumentData;
  };
}

const ActiveLesson: React.FC<ActiveLessonProps> = ({ context }) => {
  const { global, anchorIds, lang } = context;
  const { activeLesson, completionPercentage, isLoading } = useLesson();
  const [quizResults, setQuizResults] = useState<
    ("correct" | "incorrect" | "unanswered" | "skipped")[]
  >([]);

  const [quizIndex, setQuizIndex] = useState(0);
  const [feedbackSessionKey, setFeedbackSessionKey] = useState(0);
  const [reflectionSessionKey, setReflectionSessionKey] = useState(0);

  const moduleTitle = isFilled.contentRelationship(activeLesson?.data.module)
    ? (activeLesson?.data.module as any).data?.title || ""
    : "";

  const isQuizPage = activeLesson?.type === "lesson_quiz_page";
  const isLessonPage = activeLesson?.type === "lesson_page";
  const isFeedbackPage = activeLesson?.type === "lesson_feedback_page";

  const quizRetryHandlerRef = useRef<() => void>(() => {
    console.warn("Retry handler not yet registered");
  });

  const onQuizRetry = useCallback(() => {
    quizRetryHandlerRef.current?.();
  }, []);

  const requiredQuestionIds =
    activeLesson?.data.slices
      .filter((slice) => {
        const validTypes = [
          "course_rating",
          "open_ended_question",
          "reflection_question",
        ];
        if (!validTypes.includes(slice.slice_type)) return false;

        // @ts-expect-error TODO: this is sketch figure this out properly
        return slice.primary?.required_question === true;
      })
      .map((slice) => slice.id) ?? [];

  return (
    <div>
      <div>
        {!isQuizPage && (
          <LessonTitleBox
            title={`${moduleTitle}`}
            progress={Math.round(completionPercentage || 0)}
            showProgressBar={true}
            global={global}
          />
        )}
        {isQuizPage && (
          <QuizTitleBox
            global={global}
            title={
              activeLesson.data.meta_title ||
              activeLesson.data.title ||
              moduleTitle
            }
            requiredScore={
              activeLesson.data.minimum_score_required
                ? activeLesson.data.minimum_score_required
                : 0
            }
            scoreTypeAsPercentage={activeLesson.data.score_type}
            quizResults={quizResults}
            onNavigateToQuestion={(i) => setQuizIndex(i)}
            currentIndex={quizIndex}
          />
        )}
      </div>
      <div className="md:px-6 bg-white pb-4 pt-4">
        {isLessonPage && (
          <div className="bg-white flex flex-row md:justify-start justify-center gap-2 p-4">
            {activeLesson?.data.audio_button && <AudioButton />}
            <PrintButton />
          </div>
        )}

        {isLoading ? (
          <Loading text={global.loading} fullHeight={true} />
        ) : (
          <div className="bg-white flex items-center justify-center flex-col w-full">
            {" "}
            {isLessonPage && (
              <ReflectionProvider
                global={global}
                key={reflectionSessionKey}
                requiredQuestionIds={requiredQuestionIds}
              >
                <LessonHero page={activeLesson?.data} />
                <SliceZone
                  slices={activeLesson?.data.slices}
                  components={components}
                  context={context}
                />
                {activeLesson?.data.slices?.some(
                  (slice) => slice.slice_type === "reflection_question"
                ) && (
                    <div className="mt-6 text-center">
                      <ReflectionSubmitButton />
                    </div>
                  )}
              </ReflectionProvider>
            )}
            {isFeedbackPage && (
              <div className="w-full max-w-xl mx-auto">
                <FeedbackProvider
                  global={global}
                  key={feedbackSessionKey}
                  requiredQuestionIds={requiredQuestionIds}
                >
                  <LessonHero page={activeLesson?.data} />
                  <SliceZone
                    slices={activeLesson?.data.slices}
                    components={components}
                    context={context}
                  />
                  <div className="mt-6 text-center">
                    <FeedbackSubmitButton />
                  </div>
                </FeedbackProvider>
              </div>
            )}
            {isQuizPage && (
              <QuizPaginator
                slices={activeLesson?.data.slices || []}
                onQuizUpdate={(data) => setQuizResults(data.quizResults)}
                quizIndex={quizIndex}
                setQuizIndex={setQuizIndex}
                onQuizRetryRequested={(handler) => {
                  quizRetryHandlerRef.current = handler;
                }}
                global={global}
              />
            )}
          </div>
        )}
      </div>
      {isQuizPage ? (
        <QuizLessonButtons global={global} onQuizRetry={onQuizRetry} />
      ) : (
        <LessonButtons
          global={global}
          onRestartFeedback={() => setFeedbackSessionKey((prev) => prev + 1)}
          onRestartReflection={() =>
            setReflectionSessionKey((prev) => prev + 1)
          }
        />
      )}{" "}
    </div>
  );
};

export default ActiveLesson;
