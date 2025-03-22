import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import supabase from "@/utils/supabaseClient";
import { useAuth } from "@/providers/AuthProvider";

export type Progress = {
  user_id: string;
  lesson_id: string;
  module_id: string;
  completed: boolean;
};

export const useProgress = () => {
  const { userId } = useAuth();
  const queryClient = useQueryClient();

  const { data: progressData, isLoading } = useQuery({
    queryKey: ["progress", userId],
    queryFn: async () => {
      if (!userId) return [];
      const { data, error } = await supabase
        .from("orientation_progress")
        .select("*")
        .eq("user_id", userId);

      if (error) {
        console.error("Error fetching progress:", error);
        throw new Error("Failed to fetch progress");
      }
      return data;
    },
    enabled: !!userId,
  });

  const completeLesson = useMutation({
    mutationFn: async ({
      lessonId,
      moduleId,
    }: {
      lessonId: string;
      moduleId: string;
    }) => {
      if (!userId) return;
      const { error } = await supabase.from("orientation_progress").upsert(
        {
          user_id: userId,
          lesson_id: lessonId,
          module_id: moduleId,
          completed: true,
        },
        { onConflict: "user_id,lesson_id" }, // Checks for existing records, if there are existing records, it will update to true
      );

      if (error) {
        console.error("Error marking lesson as complete:", error);
        throw new Error("Failed to mark lesson as completed");
      }
    },
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ["progress", userId] }),
  });

  const incompleteLesson = useMutation({
    mutationFn: async ({
      lessonId,
      moduleId,
    }: {
      lessonId: string;
      moduleId: string;
    }) => {
      if (!userId) return;
      const { error } = await supabase.from("orientation_progress").upsert(
        {
          user_id: userId,
          lesson_id: lessonId,
          module_id: moduleId,
          completed: false,
        },
        { onConflict: "user_id,lesson_id" },
      );

      if (error) {
        console.error("Error marking lesson as incomplete:", error);
        throw new Error("Failed to mark lesson as incomplete");
      }
    },
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ["progress", userId] }),
  });

  return {
    progressData: progressData || [],
    isLoading,
    completeLesson: completeLesson.mutate,
    incompleteLesson: incompleteLesson.mutate,
  };
};
