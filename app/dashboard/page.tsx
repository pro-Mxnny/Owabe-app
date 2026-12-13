import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { logOut } from "@/app/actions";
import PollForm from "@/components/PollForm";
import PollCard from "@/components/PollCard";
import Reveal from "@/components/Reveal";
import ScrollEffects from "@/components/ScrollEffects";
import { ArrowUpRight, CircleDot, ListChecks, Radio } from "lucide-react";

export const metadata: Metadata = { title: "Your dashboard" };
export const dynamic = "force-dynamic";

function DashboardFallback() {
  return <main className="shell dashboard"><div className="panel">Opening your event control room…</div></main>;
}

async function DashboardContent({ searchParams }: { searchParams: Promise<{ created?: string; error?: string }> }) {
  const params = await searchParams;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: polls, error } = await supabase
    .from("polls")
    .select("id,code,question,is_open,created_at,options(id,label)")
    .eq("owner_id", user.id)
    .order("created_at", { ascending: false });

  if (error) throw new Error("Your polls could not be loaded.");

  const pollIds = (polls || []).map((poll) => poll.id);
  const results = pollIds.length
    ? await supabase.from("poll_results").select("poll_id,votes").in("poll_id", pollIds)
    : { data: [], error: null };

  if (results.error) throw new Error("Poll counts could not be loaded.");

  const totals = new Map<string, number>();
  for (const row of results.data || []) {
    totals.set(row.poll_id, (totals.get(row.poll_id) || 0) + Number(row.votes || 0));
  }

  const totalVotes = Array.from(totals.values()).reduce((sum, count) => sum + count, 0);
  const openPolls = (polls || []).filter((poll) => poll.is_open).length;

  return (
    <>
    <ScrollEffects />
    <main className="shell dashboard">
      <Reveal className="dash-top">
        <div>
          <span className="eyebrow"><i className="dot"/> YOUR EVENT CONTROL ROOM</span>
          <h1>Let's get the room talking.</h1>
          <p className="muted" style={{fontSize:13}}>Logged in as {user.email}</p>
        </div>
        <div style={{display:"flex",gap:8}}>
          <Link href="/" className="btn light">View home <ArrowUpRight size={14}/></Link>
          <form action={logOut}><button className="btn dark" type="submit">Log out</button></form>
        </div>
      </Reveal>

      {params.created && <p className="success">Poll created. Share the link or put it on the big screen.</p>}
      {params.error === "not-yours" && <p className="error">That poll doesn't exist, or it isn't yours.</p>}

      <div className="dash-stats">
        <Reveal><div className="stat-card"><span className="stat-icon"><ListChecks size={18}/></span><span className="stat-label">TOTAL POLLS</span><strong>{polls?.length || 0}</strong><small>Your questions, all in one place</small></div></Reveal>
        <Reveal delay={90}><div className="stat-card"><span className="stat-icon"><Radio size={18}/></span><span className="stat-label">LIVE POLLS</span><strong>{openPolls}</strong><small>Ready for the room to vote</small></div></Reveal>
        <Reveal delay={180}><div className="stat-card"><span className="stat-icon"><CircleDot size={18}/></span><span className="stat-label">VOTES RECEIVED</span><strong>{totalVotes}</strong><small>Every voice counts</small></div></Reveal>
      </div>
      <div className="dash-grid">
        <Reveal className="dash-form-wrap"><PollForm/></Reveal>
        <Reveal className="dash-polls-wrap" delay={120}><section className="dash-polls">
          <div className="section-kicker"><span className="eyebrow">YOUR LINE-UP</span><span className="live-count"><i/> {openPolls} LIVE</span></div>
          <h2 className="polls-heading">Your polls <span>({polls?.length || 0})</span></h2>
          {polls?.length ? (
            <div className="poll-list">
              {polls.map((poll, index) => (
                <Reveal key={poll.id} delay={Math.min(index * 65, 260)}><PollCard poll={poll as never} totalVotes={totals.get(poll.id) || 0}/></Reveal>
              ))}
            </div>
          ) : (
            <div className="empty">
              <div style={{fontSize:29}}>🎉</div>
              <h3>It's a blank dance floor.</h3>
              <p className="muted" style={{fontSize:12,lineHeight:1.6}}>
                Your first poll is the first spark. Create one and get everybody involved.
              </p>
            </div>
          )}
          <p className="help" style={{marginTop:15}}>Guests can vote without creating an account.</p>
        </section></Reveal>
      </div>
    </main>
    </>
  );
}

export default function DashboardPage({ searchParams }: { searchParams: Promise<{ created?: string; error?: string }> }) {
  return <Suspense fallback={<DashboardFallback/>}><DashboardContent searchParams={searchParams}/></Suspense>;
}
