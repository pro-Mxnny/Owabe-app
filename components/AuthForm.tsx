"use client";

import Link from "next/link";
import { useActionState } from "react";
import { logIn, signUp, type AuthState } from "@/app/auth/actions";
import { ArrowRight, PartyPopper, ShieldCheck, Zap } from "lucide-react";

export default function AuthForm({ mode }: { mode: "login" | "signup" }) {
  const signup = mode === "signup";
  const [state, action, pending] = useActionState(signup ? signUp : logIn, {} as AuthState);

  return (
    <main className="auth-single">
      <Link href="/" className="brand auth-brand">
        <span className="brand-mark"><PartyPopper size={18}/></span>
        Owambe<span style={{color:"var(--gold)"}}> Polls</span>
      </Link>
      <section className="auth-card auth-card-single">
        <span className="eyebrow"><i className="dot"/>{signup ? "YOUR HOST ACCOUNT" : "WELCOME BACK"}</span>
        <h1>{signup ? "Make the moment happen." : "Good to have you back."}</h1>
        <p className="muted auth-intro">{signup ? "Create your host account and bring everybody into the moment." : "Sign in to manage your polls and keep the room in sync."}</p>
        <form action={action}>
          <div className="field"><label htmlFor="email">Email address</label><input id="email" name="email" type="email" autoComplete="email" placeholder="you@example.com" required/></div>
          <div className="field"><label htmlFor="password">Password</label><input id="password" name="password" type="password" minLength={signup ? 8 : 1} autoComplete={signup ? "new-password" : "current-password"} placeholder={signup ? "At least 8 characters" : "Your password"} required/></div>
          {state.error && <p className="error" role="alert">{state.error}</p>}
          {state.message && <p className="success" role="status">{state.message}</p>}
          <button className="btn primary" type="submit" disabled={pending} style={{width:"100%",marginTop:8}}>{pending ? "One moment..." : signup ? "Create account" : "Log in"} <ArrowRight size={15}/></button>
        </form>
        <div className="auth-benefits"><span><ShieldCheck size={15}/> Guest-friendly polls</span><span><Zap size={15}/> Live results</span></div>
        <p className="muted auth-switch">{signup ? "Already hosting?" : "New around here?"} <Link href={signup ? "/login" : "/signup"}>{signup ? "Log in" : "Create an account"}</Link></p>
        <Link href="/" className="auth-back">← Back to home</Link>
      </section>
      <p className="auth-footnote">Made for the moments that bring everybody together.</p>
    </main>
  );
}
