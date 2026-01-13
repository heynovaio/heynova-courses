import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { AuthProvider } from "@/providers/AuthProvider";
import { cookies } from "next/headers";

export default async function ProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();

  const jar = await cookies();
  const landingPath = jar.get("landing_next")?.value ?? "/";

  const { data, error } = await supabase.auth.getClaims();
  if (error || !data?.claims) {
    redirect(`/auth/login?next=${encodeURIComponent(landingPath)}`);
  }

  const userId = data.claims.sub;

  return (
    <AuthProvider initialUserId={userId} initialUserType="" landingPath={landingPath}>
      {children}
    </AuthProvider>
  );
}
