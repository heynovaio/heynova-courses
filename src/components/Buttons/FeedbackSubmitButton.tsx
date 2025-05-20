import { useFeedbackContext } from "@/providers/FeedbackProvider";

export const FeedbackSubmitButton = () => {
  const { answers, submitted, setSubmitted } = useFeedbackContext();

  const handleSubmit = () => {
    console.log("Submitted all feedback:", answers);
    setSubmitted(true);
  };

  if (submitted) {
    return null;
  }

  return (
    <button
      onClick={handleSubmit}
      className="bg-secondary text-white font-semibold px-6 py-2 rounded"
    >
      Submit
    </button>
  );
};
