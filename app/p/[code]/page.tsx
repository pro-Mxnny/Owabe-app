import type { Metadata } from "next";
import { connection } from "next/server";
import { cookies } from "next/headers";
import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import VotePanel from "@/components/VotePanel";
import type { PollResult } from "@/lib/utils";
import { PartyPopper, ShieldCheck } from "lucide-react";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ code: string }> }): Promise<Metadata> {
  const { code } = await params;
  return { title: `Vote · ${code}` };
}

export default async function PublicPoll({ params }: { params: Promise<{ code: string }> }) {
  await connection();

  const { code } = await params;
  const cookieStore = await cookies();
  const voterId = cookieStore.get("voter_id")?.value;
  const validVoterId = Boolean(
    voterId && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(voterId),
  );

  // The server attaches the HttpOnly cookie's value as a request header.
  // RLS uses that header to allow this request to read only its own vote row.
  const supabase = await createClient(validVoterId ? { "x-voter-id": voterId! } : {});
  const { data: poll, error } = await supabase
    .from("polls")
    .select("id,code,question,is_open,options(id,label,position,media_url,thumbnail_url)")
    .eq("code", code)
    .maybeSingle();

  if (error || !poll) notFound();

  const options = [...poll.options].sort((a, b) => a.position - b.position);
  const { data: results, error: resultsError } = await supabase
    .from("poll_results")
    .select("poll_id,option_id,label,position,votes")
    .eq("poll_id", poll.id)
    .order("position");

  if (resultsError) throw new Error("Poll results could not be loaded.");

  let alreadyVoted = false;
  if (validVoterId) {
    const { data } = await supabase.rpc("has_voted", { p_poll_id: poll.id });
    alreadyVoted = data === true;
  }

  return (
    <main className="public-wrap">
      <div className="shell">
        <div className="public-top">
          <Link href="/" className="brand">
            <span className="brand-mark"><PartyPopper size={18}/></span>
            Owambe<span style={{color:"var(--orange)"}}> Polls</span>
          </Link>
          <span className={`status ${poll.is_open ? "open" : "closed"}`}>
            {poll.is_open ? "● Voting is open" : "● Voting closed"}
          </span>
        </div>
        <article className="public-card">
          <span className="eyebrow"><i className="dot"/> HAVE YOUR SAY</span>
          <h1>{poll.question}</h1>
          <p className="public-sub">Choose the option that gets your vote. No account needed — just you and the moment.</p>
          <VotePanel
            code={code}
            pollId={poll.id}
            options={options}
            initialResults={(results || []) as PollResult[]}
            isOpen={poll.is_open}
            alreadyVoted={alreadyVoted}
          />
          <div style={{borderTop:"1px solid var(--line)",marginTop:28,paddingTop:16,display:"flex",justifyContent:"center",gap:7,color:"#73809c",fontSize:10}}>
            <ShieldCheck size={13}/> Your vote is private. Results never reveal who voted.
          </div>
        </article>
        <p className="note">Powered by <b>Owambe Polls</b> · Make the moment count.</p>
      </div>
    </main>
  );
}
