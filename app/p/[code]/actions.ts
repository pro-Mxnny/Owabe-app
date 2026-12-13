"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export type VoteState = { error?: string; success?: boolean };

export async function vote(
  code: string,
  _previous: VoteState,
  formData: FormData,
): Promise<VoteState> {
  const optionId = String(formData.get("option_id") || "");
  if (!optionId) return { error: "Choose an option before submitting your vote." };

  const supabase = await createClient();
  const { data: poll, error: pollError } = await supabase
    .from("polls")
    .select("id,is_open")
    .eq("code", code)
    .maybeSingle();

  if (pollError || !poll) return { error: "This poll could not be found." };
  if (!poll.is_open) return { error: "This poll is closed." };

  const cookieStore = await cookies();
  let voterId = cookieStore.get("voter_id")?.value;

  if (!voterId || !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(voterId)) {
    voterId = crypto.randomUUID();
    cookieStore.set("voter_id", voterId, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 365,
    });
  }

  const { error } = await supabase.from("votes").insert({
    poll_id: poll.id,
    option_id: optionId,
    voter_id: voterId,
  });

  if (error?.code === "23505") return { error: "You've already voted on this poll." };
  if (error?.code === "42501") return { error: "This poll is closed." };
  if (error?.code === "23503" || error?.code === "23514") {
    return { error: "That option doesn't belong to this poll. Refresh and try again." };
  }
  if (error) return { error: "Your vote couldn't be recorded. Please try again." };

  revalidatePath(`/p/${code}`);
  return { success: true };
}
