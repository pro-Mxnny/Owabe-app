"use client";

import { useActionState, useMemo } from "react";
import { vote, type VoteState } from "@/app/p/[code]/actions";
import VideoPreview from "@/components/VideoPreview";
import ConfettiCelebration from "@/components/ConfettiCelebration";
import LiveResults from "@/components/LiveResults";
import type { PollResult } from "@/lib/utils";
import { CheckCircle2 } from "lucide-react";

type Option = {
  id: string;
  label: string;
  media_url: string | null;
  thumbnail_url: string | null;
};

export default function VotePanel({
  code,
  pollId,
  options,
  initialResults,
  isOpen,
  alreadyVoted,
}: {
  code: string;
  pollId: string;
  options: Option[];
  initialResults: PollResult[];
  isOpen: boolean;
  alreadyVoted: boolean;
}) {
  const action = useMemo(() => vote.bind(null, code), [code]);
  const [state, formAction, pending] = useActionState(action, {} as VoteState);
  const showResults = Boolean(state.success) || alreadyVoted || !isOpen;

  if (showResults) {
    return (
      <div style={{textAlign:"center"}}>
        {state.success && (
          <>
            <ConfettiCelebration active/>
            <div style={{fontSize:32,color:"var(--green)"}}><CheckCircle2 size={40}/></div>
            <span className="eyebrow">YOUR VOTE IS IN</span>
            <h2 style={{fontSize:28,letterSpacing:"-.05em"}}>You made your voice count.</h2>
            <p className="muted" style={{fontSize:13,marginBottom:25}}>Thank you for bringing your energy to the room.</p>
          </>
        )}
        {!state.success && alreadyVoted && isOpen && (
          <>
            <span className="eyebrow">YOU'RE ALREADY IN</span>
            <h2 style={{fontSize:25,letterSpacing:"-.05em",margin:"12px 0 6px"}}>You've already voted.</h2>
            <p className="muted" style={{fontSize:13,marginBottom:22}}>Here's how the room is voting so far.</p>
          </>
        )}
        {!isOpen && (
          <>
            <span className="eyebrow">POLL CLOSED</span>
            <h2 style={{fontSize:25,letterSpacing:"-.05em",margin:"12px 0 6px"}}>Voting is closed.</h2>
            <p className="muted" style={{fontSize:13,marginBottom:22}}>Here are the final results from the room.</p>
          </>
        )}
        <LiveResults pollId={pollId} initialResults={initialResults}/>
      </div>
    );
  }

  return (
    <form action={formAction}>
      <div className="vote-list">
        {options.map((option,index)=>(
          <div className="vote-row" key={option.id}>
            <button className="vote-submit" type="submit" name="option_id" value={option.id} disabled={pending}>
              <span className="vote-letter">{String.fromCharCode(65+index)}</span>
              <span>{option.label}</span>
            </button>
            {option.media_url && <VideoPreview src={option.media_url} poster={option.thumbnail_url} label={option.label}/>}
          </div>
        ))}
      </div>
      {state.error && <p className="error" role="alert">{state.error}</p>}
      <p className="note">{pending ? "Sending your vote..." : "Tap one option to cast your vote. One vote per browser."}</p>
    </form>
  );
}
