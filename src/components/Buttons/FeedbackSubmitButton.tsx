import { useFeedbackContext } from "@/providers/FeedbackProvider";

export const FeedbackSubmitButton = ({}) => {
  const { submitted, handleSubmitFeedback, global } = useFeedbackContext();
  if (submitted) {
    return (
      <p className="font-bold text-center mt-4">
        {global?.answer_submitted || "You're answers have been submitted!"}
      </p>
    );
  }

  return (
    <button
      onClick={handleSubmitFeedback}
      className="bg-primary text-white font-semibold px-6 py-2 rounded hover:bg-secondary transition"
    >
      {global?.submit_answer || "Submit"}
    </button>
  );
};
