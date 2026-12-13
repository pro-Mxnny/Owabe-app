"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, Copy, Lock, Unlock, MonitorPlay, ExternalLink } from "lucide-react";
import { setPollOpen } from "@/app/dashboard/actions";

type Poll = {
  id: string;
  code: string;
  question: string;
  is_open: boolean;
  created_at: string;
  options: { id: string; label: string }[];
};

export default function PollCard({ poll, totalVotes }: { poll: Poll; totalVotes: number }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(`${location.origin}/p/${poll.code}`);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }

  const toggleVoting = setPollOpen.bind(null, poll.id, !poll.is_open);

  return (
    <article className="poll-card">
      <div className="poll-card-top">
        <h3>{poll.question}</h3>
        <span className={`status ${poll.is_open ? "open" : "closed"}`}>
          {poll.is_open ? "● Open" : "● Closed"}
        </span>
      </div>
      <div className="poll-meta">
        <span>{totalVotes} votes</span>
        <span>{poll.options.length} options</span>
        <span>{new Date(poll.created_at).toLocaleDateString()}</span>
      </div>
      <div className="poll-actions">
        <button type="button" className="btn light" onClick={copy}>
          {copied ? <Check size={13}/> : <Copy size={13}/>} {copied ? "Copied" : "Copy link"}
        </button>
        <Link className="btn dark" href={`/p/${poll.code}/present`}>
          <MonitorPlay size={13}/> Present
        </Link>
        <form action={toggleVoting}>
          <button className="btn light" type="submit">
            {poll.is_open ? <Lock size={13}/> : <Unlock size={13}/>}
            {poll.is_open ? "Close voting" : "Reopen"}
          </button>
        </form>
        <Link className="btn light" href={`/p/${poll.code}`} aria-label="Open guest poll">
          <ExternalLink size={13}/>
        </Link>
      </div>
    </article>
  );
}
