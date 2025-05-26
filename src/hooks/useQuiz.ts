import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import supabase from "@/utils/supabaseClient";
import { useAuth } from "@/providers/AuthProvider";
import { table } from "@/utils/supabaseTables";

type QuizSubmission = {
  id: string;
  created_at: string;
  quiz_id: string;
  user_id: string;
  score: number | null;
  required_passing_score: number | null;
  is_completed: boolean;
};

type QuizAnswer = {
  created_at: string;
  submission_id: string;
  question_id: string;
  multiple_choice_response: number[] | null;
  written_response: string | null;
};

export const useQuiz = (quizId: string, options?: { enabled?: boolean }) => {
  const { userId } = useAuth();
  const queryClient = useQueryClient();

  const queryKey = ["quizSubmission", userId, quizId];
  const quizSubmissionTable = table("quiz_submission");
  const quizSubmissionAnswerTable = table("quiz_submission_answers");

  // Create a new submission manually (e.g., for retry)
  const createNewSubmission = async () => {
    if (!userId || !quizId) return null;

    // Step 1: Fetch all existing submissions for the user + quiz
    const { data: existingSubmissions, error: fetchError } = await supabase
      .from(quizSubmissionTable)
      .select("*")
      .eq("user_id", userId)
      .eq("quiz_id", quizId)
      .order("created_at", { ascending: false });

    if (fetchError) {
      console.error("Error fetching existing submissions:", fetchError.message);
      throw new Error(fetchError.message);
    }

    // Step 2: Return the latest incomplete one if it exists
    const incomplete = existingSubmissions?.find((s) => !s.is_completed);
    if (incomplete) {
      console.info("Using existing incomplete submission.");
      return incomplete;
    }

    // Step 3: Create a new submission
    const { data: newSubmission, error: insertError } = await supabase
      .from(quizSubmissionTable)
      .insert({
        user_id: userId,
        quiz_id: quizId,
        is_completed: false,
      })
      .select()
      .single();

    if (insertError) {
      console.error("Error creating new quiz submission:", insertError.message);
      throw new Error(insertError.message);
    }

    // Step 4: Invalidate cache and return the new one
    await queryClient.invalidateQueries({ queryKey });
    return newSubmission;
  };

  const completeSubmission = async ({
    score,
    requiredPassingScore,
  }: {
    score: number | null;
    requiredPassingScore: number | null;
  }) => {
    if (!submission?.id) return;

    const { error } = await supabase
      .from(quizSubmissionTable)
      .update({
        score,
        required_passing_score: requiredPassingScore,
        is_completed: true,
      })
      .eq("id", submission.id);

    if (error) {
      console.error("Failed to mark submission as complete:", error.message);
    } else {
      queryClient.invalidateQueries({
        queryKey: ["quizSubmission", userId, quizId],
      });
    }
  };

  // Fetch (or create) initial submission
  const {
    data: submission,
    isLoading: isLoadingSubmission,
    isError,
    error,
  } = useQuery<QuizSubmission | null>({
    queryKey,
    queryFn: async () => {
      if (!userId || !quizId) return null;

      const { data, error } = await supabase
        .from(quizSubmissionTable)
        .select("*")
        .eq("user_id", userId)
        .eq("quiz_id", quizId)
        .order("created_at", { ascending: false });

      if (error) throw new Error(error.message);

      const existing = data.find((s) => !s.is_completed) || data[0];
      if (existing) return existing;

      const { data: newSubmission, error: insertError } = await supabase
        .from(quizSubmissionTable)
        .insert({
          user_id: userId,
          quiz_id: quizId,
          is_completed: false,
        })
        .select()
        .single();

      if (insertError) throw new Error(insertError.message);

      return newSubmission;
    },
    enabled: options?.enabled ?? true,
    staleTime: Infinity,
  });

  // Fetch all answers tied to the current submission
  const { data: answers = [], isLoading: isLoadingAnswers } = useQuery<
    QuizAnswer[]
  >({
    queryKey: ["quizAnswers", submission?.id],
    queryFn: async () => {
      if (!submission?.id) return [];

      const { data, error } = await supabase
        .from(quizSubmissionAnswerTable)
        .select(
          "created_at, submission_id, question_id, multiple_choice_response, written_response"
        )
        .eq("submission_id", submission.id);

      if (error) throw new Error(error.message);
      return data;
    },
    enabled: !!submission?.id,
  });

  // Submit an answer for the current submission
  const submitAnswer = useMutation({
    mutationFn: async ({
      questionId,
      multipleChoiceResponse,
      writtenResponse,
    }: {
      questionId: string;
      multipleChoiceResponse?: number[];
      writtenResponse?: string;
    }) => {
      if (!submission?.id) {
        throw new Error("Submission not initialized.");
      }

      const { error } = await supabase.from(quizSubmissionAnswerTable).insert({
        submission_id: submission.id,
        question_id: questionId,
        multiple_choice_response: multipleChoiceResponse ?? null,
        written_response: writtenResponse ?? null,
      });

      if (error) {
        console.error("Error submitting answer:", error);
        throw new Error(error.message);
      }
    },
    onSuccess: () => {
      if (submission?.id) {
        queryClient.invalidateQueries({
          queryKey: ["quizAnswers", submission.id],
        });
      }
    },
  });

  return {
    submission,
    answers,
    isLoading: isLoadingSubmission || isLoadingAnswers,
    isError,
    error,
    submitAnswer,
    createNewSubmission,
    completeSubmission,
  };
};
