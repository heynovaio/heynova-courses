import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import supabase from "@/utils/supabaseClient";
import { useAuth } from "@/providers/AuthProvider";
import { table } from "@/utils/supabaseTables";

export type RatingResponse = {
  id: string | null;
  value: string | number | null;
};

type ReflectionSubmission = {
  id: string;
  created_at: string;
  reflection_id: string;
  user_id: string;
  is_completed: boolean;
};

type ReflectionAnswer = {
  id: string;
  created_at: string;
  submission_id: string;
  question_id: string;
  written_response: string | null;
  rating_response: RatingResponse;
};

export const useReflection = (
  reflectionId: string,
  options?: { enabled?: boolean }
) => {
  const { userId } = useAuth();
  const queryClient = useQueryClient();

  const queryKey = ["reflectionSubmission", userId, reflectionId];
  const reflectionSubmissionTable = table("reflection_submission");
  const reflectionSubmissionAnswerTable = table(
    "reflection_submission_answers"
  );

  // Create a new submission manually (e.g., for retry)
  const createNewSubmission = async () => {
    if (!userId || !reflectionId) return null;

    // Step 1: Fetch all existing submissions for the user + quiz
    const { data: existingSubmissions, error: fetchError } = await supabase
      .from(reflectionSubmissionTable)
      .select("*")
      .eq("user_id", userId)
      .eq("reflection_id", reflectionId)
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
      .from(reflectionSubmissionTable)
      .insert({
        user_id: userId,
        reflection_id: reflectionId,
        is_completed: false,
      })
      .select()
      .single();

    if (insertError) {
      console.error(
        "Error creating new reflection submission:",
        insertError.message
      );
      throw new Error(insertError.message);
    }

    // Step 4: Invalidate cache and return the new one
    await queryClient.invalidateQueries({ queryKey });
    return newSubmission;
  };

  const completeSubmission = async ({}: {
    score: number | null;
    requiredPassingScore: number | null;
  }) => {
    if (!submission?.id) return;

    const { error } = await supabase
      .from(reflectionSubmissionTable)
      .update({
        is_completed: true,
      })
      .eq("id", submission.id);

    if (error) {
      console.error("Failed to mark submission as complete:", error.message);
    } else {
      queryClient.invalidateQueries({
        queryKey: ["reflectionSubmission", userId, reflectionId],
      });
    }
  };

  // Fetch (or create) initial submission
  const {
    data: submission,
    isLoading: isLoadingSubmission,
    isError,
    error,
  } = useQuery<ReflectionSubmission | null>({
    queryKey,
    queryFn: async () => {
      if (!userId || !reflectionId) return null;

      const { data, error } = await supabase
        .from(reflectionSubmissionTable)
        .select("*")
        .eq("user_id", userId)
        .eq("reflection_id", reflectionId)
        .order("created_at", { ascending: false });

      if (error) throw new Error(error.message);

      const existing = data.find((s) => !s.is_completed) || data[0];

      if (existing) return existing;

      const { data: newSubmission, error: insertError } = await supabase
        .from(reflectionSubmissionTable)
        .insert({
          user_id: userId,
          reflection_id: reflectionId,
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
    ReflectionAnswer[]
  >({
    queryKey: ["reflectionAnswers", submission?.id],
    queryFn: async () => {
      if (!submission?.id) return [];

      const { data, error } = await supabase
        .from(reflectionSubmissionAnswerTable)
        .select(
          "id, created_at, submission_id, question_id, written_response, rating_response"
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
      ratingResponse,
      writtenResponse,
    }: {
      questionId: string;
      ratingResponse?: RatingResponse;
      writtenResponse?: string;
    }) => {
      if (!submission?.id) {
        throw new Error("Submission not initialized.");
      }

      const { error } = await supabase
        .from(reflectionSubmissionAnswerTable)
        .insert({
          submission_id: submission.id,
          question_id: questionId,
          rating_response: ratingResponse ?? null,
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
          queryKey: ["reflectionAnswers", submission.id],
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
