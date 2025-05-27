import { useFeedbackContext } from "@/providers/FeedbackProvider";

export const FeedbackSubmitButton = () => {
  const { submitted, handleSubmitFeedback } = useFeedbackContext();

  if (submitted) {
    return (
      <p className="font-bold text-center mt-4">
        You're answers have been submitted!
      </p>
    );
  }

  return (
    <button
      onClick={handleSubmitFeedback}
      className="bg-primary text-white font-semibold px-6 py-2 rounded hover:bg-secondary transition"
    >
      Submit
    </button>
  );
};
