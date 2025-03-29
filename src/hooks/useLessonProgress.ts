'use client';

import { useEffect, useState, useCallback } from 'react';
import { PrismicDocument } from '@prismicio/client';

export function useLessonProgress() {
  const [lessonLink, setLessonLink] = useState('/modules');
  const [moduleDoc, setModuleDoc] = useState<PrismicDocument | null>(null);
  const [lessonDoc, setLessonDoc] = useState<PrismicDocument | null>(null);

  useEffect(() => {
    const stored = localStorage.getItem('currentLesson');
    if (!stored) return;

    try {
      const { module, lesson } = JSON.parse(stored) as {
        module?: PrismicDocument;
        lesson?: PrismicDocument;
      };

      if (module && lesson && module.uid && lesson.uid) {
        setModuleDoc(module);
        setLessonDoc(lesson);
        setLessonLink(`/modules/${module.uid}/${lesson.uid}`);
      }
    } catch {
      // fallback remains "/modules"
    }
  }, []);

  const saveLessonDocs = useCallback((module: PrismicDocument, lesson: PrismicDocument | null) => {
    if (!lesson) {
      localStorage.removeItem('currentLesson');
      setLessonLink('/modules');
      setModuleDoc(null);
      setLessonDoc(null);
    } else {
      const data = { module, lesson };
      localStorage.setItem('currentLesson', JSON.stringify(data));
      setLessonLink(`/modules/${module.uid}/${lesson.uid}`);
      setModuleDoc(module);
      setLessonDoc(lesson);
    }
  }, []);

  const removeLesson = useCallback(() => {
    localStorage.removeItem('currentLesson');
    setLessonLink('/modules');
    setModuleDoc(null);
    setLessonDoc(null);
  }, []);

  return {
    lessonLink,
    saveLessonDocs,
    removeLesson,
    moduleDoc,
    lessonDoc,
  };
}
