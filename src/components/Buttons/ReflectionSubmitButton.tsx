import { useReflectionContext } from "@/providers/ReflectionProvider";

export const ReflectionSubmitButton = ({}) => {
  const { submitted, handleSubmitReflection, global } = useReflectionContext();
  if (submitted) {
    return (
      <p className="font-bold text-center mt-4">
        {global?.answer_submitted || "You're answers have been submitted!"}
      </p>
    );
  }

  return (
    <button
      onClick={handleSubmitReflection}
      className="btn btn-primary text-white font-semibold px-6 py-2 rounded transition"
    >
      {global?.submit_answer || "Submit"}
    </button>
  );
};
