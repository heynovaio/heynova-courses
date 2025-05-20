"use client";

import { createContext, useContext, useState, ReactNode } from "react";

interface FeedbackContextType {
  answers: Record<string, string>;
  setAnswer: (id: string, value: string) => void;
  submitted: boolean;
  setSubmitted: (submitted: boolean) => void;
}

const FeedbackContext = createContext<FeedbackContextType | undefined>(
  undefined
);

export const FeedbackProvider = ({ children }: { children: ReactNode }) => {
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);

  const setAnswer = (id: string, value: string) => {
    setAnswers((prev) => ({ ...prev, [id]: value }));
  };

  return (
    <FeedbackContext.Provider
      value={{ answers, setAnswer, submitted, setSubmitted }}
    >
      {children}
    </FeedbackContext.Provider>
  );
};

export const useFeedbackContext = () => {
  const context = useContext(FeedbackContext);
  if (!context) {
    throw new Error(
      "useFeedbackContext must be used within a FeedbackProvider"
    );
  }
  return context;
};
