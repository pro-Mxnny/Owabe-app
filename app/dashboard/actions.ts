"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export type PollActionState = { error?: string };

export async function createPoll(
  _previous: PollActionState,
  formData: FormData,
): Promise<PollActionState> {
  const question = String(formData.get("question") || "").trim();
  if (!question || question.length > 120) {
    return { error: "Your question must be between 1 and 120 characters." };
  }

  const options: Array<{ label: string; media_url: string | null; thumbnail_url: string | null }> = [];
  for (let i = 0; i < 6; i++) {
    const label = String(formData.get(`option_${i}`) || "").trim();
    const media = String(formData.get(`media_${i}`) || "").trim();
    if (!label) {
      if (media) return { error: `Add a label for option ${i + 1} before adding its preview.` };
      continue;
    }
    if (label.length > 60) return { error: `Option ${i + 1} must be 60 characters or fewer.` };
    if (media) {
      try {
        if (new URL(media).protocol !== "https:") return { error: "Video preview links must use HTTPS." };
      } catch {
        return { error: `Option ${i + 1} has an invalid preview URL.` };
      }
    }
    options.push({ label, media_url: media || null, thumbnail_url: null });
  }

  if (options.length < 2 || options.length > 6) return { error: "Add between two and six voting options." };
  if (new Set(options.map((option) => option.label.toLocaleLowerCase())).size !== options.length) {
    return { error: "Each option must be different. Duplicate options are not allowed." };
  }

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  // One transaction creates the poll and options together. Owner and code are DB defaults.
  const { error } = await supabase.rpc("create_poll_with_options", {
    p_question: question,
    p_options: options,
  });
  if (error) return { error: "We couldn't create that poll. Check the details and try again." };

  revalidatePath("/dashboard");
  redirect("/dashboard?created=1");
}

export async function setPollOpen(pollId: string, isOpen: boolean, _formData?: FormData) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  // RLS is the authority for ownership; the action does not perform an owner check.
  const { data, error } = await supabase
    .from("polls")
    .update({ is_open: isOpen })
    .eq("id", pollId)
    .select("id");

  if (error || !data?.length) redirect("/dashboard?error=not-yours");
  revalidatePath("/dashboard");
  revalidatePath("/p/[code]", "page");
  revalidatePath("/p/[code]/present", "page");
}
