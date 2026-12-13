import Link from "next/link";
import { ArrowRight, Check, PartyPopper, QrCode, Radio, Sparkles, Users, Zap } from "lucide-react";
import Reveal from "@/components/Reveal";
import ScrollEffects from "@/components/ScrollEffects";

export default function HomePage() {
  return (
    <>
      <ScrollEffects />
      <header className="shell header">
        <Link href="/" className="brand">
          <span className="brand-mark"><PartyPopper size={18}/></span>
          Owambe<span style={{color:"var(--orange)"}}> Polls</span>
        </Link>
        <nav className="nav" aria-label="Main navigation">
          <a href="#how">How it works</a>
          <Link href="/login">Log in</Link>
          <Link href="/dashboard" className="btn primary">Start a poll <ArrowRight size={15}/></Link>
        </nav>
      </header>
      <main>
        <section className="shell hero">
          <div className="hero-grid">
            <Reveal className="hero-copy">
              <span className="eyebrow"><i className="dot"/> THE PARTY HAS A SAY</span>
              <h1 className="display" style={{marginTop:22}}>Owambe<br/><em>Polls.</em></h1>
              <p>Make a poll. Show the QR code. Watch the votes roll in.</p>
              <div className="hero-actions">
                <Link href="/dashboard" className="btn primary">Start a poll <ArrowRight size={16}/></Link>
                <a href="#how" className="btn light">See how it works</a>
              </div>
              <div className="hero-note"><Check size={14} style={{display:"inline",color:"var(--green)"}}/> <b style={{color:"var(--green)"}}>No guest sign-ups.</b> Just scan, vote and vibe.</div>
            </Reveal>
            <div className="hero-visual-wrap">
            <div className="hero-visual" aria-label="A live poll preview">
              <div className="orbit"/>
              <div className="orbit orbit-inner"/>
              <div className="float float-a"><QrCode size={15} style={{display:"inline",color:"var(--orange)"}}/> One scan. Everyone's in.</div>
              <div className="float float-b"><Radio size={15} style={{display:"inline",color:"var(--orange)"}}/> Votes are rolling in</div>
              <div className="float float-c party-moment-card">
                  <img
                    src="https://upload.wikimedia.org/wikipedia/commons/7/75/Ladies_in_a_wedding_party_in_Lagos_-Nigeria.jpg"
                    alt="Guests dressed for a Nigerian wedding celebration in Lagos"
                    loading="lazy"
                  />
                  <span className="party-moment-caption"><Sparkles size={14}/> Made for the moment</span>
                  <span className="party-photo-credit">Photo: Fachab · CC BY-SA 4.0</span>
                </div>
              <div className="poll-demo">
                <div className="demo-top">TONIGHT'S BIG QUESTION <span className="live"><i/> LIVE NOW</span></div>
                <div className="demo-q">Which sound should take over the dance floor?</div>
                {[["🎧","Afrobeats",64],["🥁","Amapiano",23],["🪘","Old-school Naija",13]].map(([emoji,label,n])=>(
                  <div className="demo-option" key={String(label)}>
                    <div className="emoji">{emoji}</div>
                    <div className="demo-track">
                      <div className="demo-label"><span>{label}</span><span>{n}%</span></div>
                      <div className="track"><div className="fill" style={{width:n+"%"}}/></div>
                    </div>
                  </div>
                ))}
                <div className="demo-foot"><span>128 people have voted</span><span>Updated just now</span></div>
              </div>
            </div>
            </div>
          </div>
          <Reveal className="trust-strip" delay={260}>
            <span><Users size={16}/> Built for the whole room</span>
            <span><Zap size={16}/> Live results, no refresh</span>
            <span><QrCode size={16}/> QR-ready in seconds</span>
          </Reveal>
        </section>
        <section className="steps" id="how">
          <div className="shell">
            <Reveal><span className="eyebrow"><i className="dot"/> THREE STEPS. ALL THE ENERGY.</span>
            <h2 className="section-title">From “what should we do?” to “the crowd has spoken.”</h2></Reveal>
            <div className="steps-grid">
              <Reveal><article className="step"><span className="step-num">01 / CREATE</span><h3>Set the question</h3><p>Pick a question, add your options and make it yours. Your poll is ready in seconds.</p></article></Reveal>
              <Reveal delay={100}><article className="step"><span className="step-num">02 / SHARE</span><h3>Put it out there</h3><p>Share a link or throw the QR code on a projector. No accounts, no long forms, no wahala.</p></article></Reveal>
              <Reveal delay={200}><article className="step"><span className="step-num">03 / WATCH</span><h3>Let the room decide</h3><p>See votes land in real time. The results move as the room makes its choice.</p></article></Reveal>
            </div>
          </div>
        </section>
        <section className="shell"><Reveal className="cta-wrap"><div className="cta"><div><span className="eyebrow">YOUR NEXT BIG MOMENT</span><h2>Big moments deserve a bigger say.</h2></div><Link href="/dashboard" className="btn primary">Start a poll <ArrowRight size={16}/></Link><div className="cta-glow"/></div></Reveal></section>
      </main>
      <footer className="footer"><div className="shell footer-row"><Link href="/" className="brand">Owambe<span style={{color:"var(--orange)"}}> Polls</span></Link><span>Made for the moments that bring everybody together. © {new Date().getFullYear()} Owambe Polls</span></div></footer>
    </>
  );
}
