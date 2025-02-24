import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
);

/**
 * Fetch user progress dynamically (client-side)
 */
export const useUserProgress = (userId?: string) => {
  return useQuery({
    queryKey: ["progress", userId],
    queryFn: async () => {
      if (!userId) return null;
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
    enabled: !!userId, // ✅ Fetch only when user is logged in
  });
};

/**
 * Mark a lesson as completed using React Query Mutation.
 */
export const useCompleteLesson = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      userId,
      moduleId,
      lessonId,
    }: {
      userId: string;
      moduleId: string;
      lessonId: string;
    }) => {
      const { data, error } = await supabase
        .from("orientation_progress")
        .upsert(
          {
            user_id: userId,
            module_id: moduleId,
            lesson_id: lessonId,
            completed: true,
          },
          { onConflict: "user_id,lesson_id" },
        );

      if (error) {
        console.error("Error updating progress:", error);
        throw new Error("Failed to update progress");
      }

      return data;
    },
    onSuccess: (_, { userId }) => {
      queryClient.invalidateQueries({ queryKey: ["progress", userId] });
    },
  });
};
