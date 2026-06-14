import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteHeader, SiteFooter } from "@/components/SiteShell";
import { Award, Clapperboard, Sparkles, Film, Layers, Mic } from "lucide-react";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About — Sohanur Rahman" },
      { name: "description", content: "Video editor & motion designer based in Dhaka, working worldwide with brands and creators." },
      { property: "og:title", content: "About Sohanur Rahman" },
      { property: "og:description", content: "Story-first editor turning raw footage into cinematic experiences." },
    ],
  }),
  component: About,
});

function About() {
  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader />

      <section className="reveal relative z-10 px-6 md:px-10 py-16 border-b border-border">
        <div className="animate-bounce-in max-w-4xl">
          <p className="text-xs uppercase tracking-[0.16em] text-accent font-bold mb-2">About</p>
          <h1 className="text-italic-bold text-5xl md:text-7xl mb-6">
            Story-first <span className="text-accent">editor</span>.
          </h1>
          <p className="text-muted-foreground text-lg leading-relaxed">
            I'm <strong className="text-accent">Sohanur Rahman</strong> — a video editor and motion designer based in Dhaka. For 3+ years I've cut everything from intimate brand films to high-velocity short-form reels, with one principle: every cut earns its place.
          </p>
        </div>
      </section>

      <section className="reveal relative z-10 px-6 md:px-10 py-16 border-b border-border">
        <p className="text-xs uppercase tracking-[0.16em] text-accent font-bold mb-2">What I do</p>
        <h2 className="text-italic-bold text-3xl md:text-5xl mb-10">
          Crafts I <span className="text-accent">obsess</span> over.
        </h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {[
            { icon: Film, t: "Cinematic Editing", d: "Pacing, rhythm, narrative arc — turning rushes into stories." },
            { icon: Sparkles, t: "Motion Graphics", d: "Titles, lower-thirds, transitions and FX that elevate the cut." },
            { icon: Layers, t: "Color Grading", d: "DaVinci Resolve workflows for a consistent cinematic look." },
            { icon: Clapperboard, t: "Short-form Reels", d: "Hook-driven edits for TikTok, Reels, and YouTube Shorts." },
            { icon: Mic, t: "Sound Design", d: "Music selection, SFX layering, dialogue cleanup." },
            { icon: Award, t: "Brand Films", d: "Story-driven films that make brands feel human." },
          ].map((c, i) => (
            <div key={i} className={`bg-surface border border-border border-l-2 border-l-accent p-6 animate-fade-up stagger-${(i % 5) + 1} bouncy`}>
              <c.icon size={24} className="text-accent mb-3" />
              <h4 className="font-bold uppercase tracking-wide text-sm">{c.t}</h4>
              <p className="text-sm text-muted-foreground mt-2">{c.d}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="reveal relative z-10 px-6 md:px-10 py-16 border-b border-border">
        <p className="text-xs uppercase tracking-[0.16em] text-accent font-bold mb-2">Stack</p>
        <h2 className="text-italic-bold text-3xl md:text-5xl mb-10">Tools of the <span className="text-accent">trade</span>.</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { n: "Premiere Pro", p: "98%" },
            { n: "After Effects", p: "92%" },
            { n: "DaVinci Resolve", p: "88%" },
            { n: "Photoshop", p: "85%" },
          ].map((s, i) => (
            <div key={i} className={`bg-surface border border-border p-5 animate-fade-up stagger-${i + 1} bouncy`}>
              <div className="flex justify-between items-center mb-2">
                <span className="text-xs font-bold uppercase tracking-wider">{s.n}</span>
                <span className="text-accent text-lg font-black italic">{s.p}</span>
              </div>
              <div className="h-0.5 bg-surface-2 overflow-hidden">
                <div className="h-full bg-accent" style={{ width: s.p }} />
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="reveal relative z-10 px-6 md:px-10 py-20 text-center">
        <h2 className="text-italic-bold text-3xl md:text-5xl mb-6">
          Ready to <span className="text-accent">start</span>?
        </h2>
        <Link to="/book" className="bouncy bg-accent text-accent-foreground font-bold text-sm uppercase tracking-[0.1em] px-8 py-4 rounded-sm inline-block">
          Book a project
        </Link>
      </section>

      <SiteFooter />
    </div>
  );
}
