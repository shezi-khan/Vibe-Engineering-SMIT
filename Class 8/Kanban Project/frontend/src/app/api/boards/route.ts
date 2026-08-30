import { createServerSupabaseClient } from "@/lib/supabase/config";

export async function GET() {
  const supabase = await createServerSupabaseClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { data: boards, error } = await supabase
    .from("boards")
    .select("*")
    .or(`owner_id.eq.${user.id},id.in.(select board_id from board_members where user_id=${user.id})`)
    .order("updated_at", { ascending: false });

  if (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }

  return Response.json(boards ?? []);
}
