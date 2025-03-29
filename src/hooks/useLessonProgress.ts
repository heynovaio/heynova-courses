'use client';

import { useEffect, useState, useCallback } from 'react';
import { PrismicDocument } from '@prismicio/client';

export function useLessonProgress() {
  const [lessonDoc, setLessonDoc] = useState<PrismicDocument | null>(null);

  useEffect(() => {
    const stored = localStorage.getItem('currentLesson');
    if (!stored) return;

    try {
      const lesson = JSON.parse(stored) as PrismicDocument;

      if (lesson && lesson.uid) {
        setLessonDoc(lesson);
      }
    } catch (error) {
      console.error('Error parsing lesson from localStorage:', error);
    }
  }, []);

  const saveLessonDoc = useCallback(( lesson: PrismicDocument | null) => {
    console.log('in here', lesson);
    if (!lesson) {
      localStorage.removeItem('currentLesson');
      setLessonDoc(null);
    } else {
      localStorage.setItem('currentLesson', JSON.stringify(lesson));
      setLessonDoc(lesson);
    }
  }, []);

  const removeLesson = useCallback(() => {
    localStorage.removeItem('currentLesson');
    setLessonDoc(null);
  }, []);

  return {
    saveLessonDoc,
    removeLesson,
    lessonDoc,
  };
}
