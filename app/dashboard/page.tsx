import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { logOut } from "@/app/actions";
import PollForm from "@/components/PollForm";
import PollCard from "@/components/PollCard";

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

  return (
    <main className="shell dashboard">
      <div className="dash-top">
        <div>
          <span className="eyebrow"><i className="dot"/> YOUR EVENT CONTROL ROOM</span>
          <h1>Let's get the room talking.</h1>
          <p className="muted" style={{fontSize:13}}>Logged in as {user.email}</p>
        </div>
        <div style={{display:"flex",gap:8}}>
          <Link href="/" className="btn light">View home</Link>
          <form action={logOut}><button className="btn dark" type="submit">Log out</button></form>
        </div>
      </div>

      {params.created && <p className="success">Poll created. Share the link or put it on the big screen.</p>}
      {params.error === "not-yours" && <p className="error">That poll doesn't exist, or it isn't yours.</p>}

      <div className="dash-grid">
        <PollForm/>
        <section>
          <span className="eyebrow">YOUR LINE-UP</span>
          <h2 style={{fontSize:24,letterSpacing:"-.05em",margin:"8px 0 16px"}}>
            Your polls <span style={{color:"var(--orange)"}}>({polls?.length || 0})</span>
          </h2>
          {polls?.length ? (
            <div className="poll-list">
              {polls.map((poll) => (
                <PollCard key={poll.id} poll={poll as never} totalVotes={totals.get(poll.id) || 0}/>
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
        </section>
      </div>
    </main>
  );
}

export default function DashboardPage({ searchParams }: { searchParams: Promise<{ created?: string; error?: string }> }) {
  return <Suspense fallback={<DashboardFallback/>}><DashboardContent searchParams={searchParams}/></Suspense>;
}
