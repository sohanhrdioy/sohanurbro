import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useSuspenseQuery, queryOptions } from "@tanstack/react-query";
import { listVideosPublic } from "@/lib/videos.functions";
import { SiteHeader, SiteFooter } from "@/components/SiteShell";
import { CountUp, SplitText, ProgressBar } from "@/components/Animated";
import { FloatingLogos } from "@/components/FloatingLogos";
import { toEmbedUrl, youtubeThumb } from "@/lib/portfolio";
import { ArrowRight, Play, Sparkles, Film, Layers, Clapperboard } from "lucide-react";
import profileAsset from "@/assets/profile.jpg.asset.json";

const videosQO = queryOptions({
  queryKey: ["videos", "public"],
  queryFn: () => listVideosPublic(),
});

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Sohanur Rahman — Visual Storytelling & Motion" },
      { name: "description", content: "Cinematic video editing, brand films, and reels that convert. Dhaka-based editor working worldwide." },
      { property: "og:title", content: "Sohanur Rahman — Video Editor & Motion Designer" },
      { property: "og:description", content: "Cinematic edits. Brand films. Reels that convert." },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(videosQO),
  component: Index,
});

function Index() {
  const navigate = useNavigate();
  const { data: videos } = useSuspenseQuery(videosQO);
  const featured = videos.slice(0, 3);

  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader />

      <section className="reveal relative z-10 min-h-[92vh] flex items-center justify-center px-6 md:px-10 py-16 border-b border-border overflow-hidden">
        <FloatingLogos />
        <div className="space-y-7 animate-bounce-in w-full max-w-3xl md:max-w-5xl md:scale-[1.3] md:origin-center md:mx-auto md:text-center md:items-center md:flex md:flex-col">
          <div className="flex items-center gap-2 flex-wrap md:justify-center">
            <span className="text-[0.65rem] uppercase tracking-[0.14em] font-bold border border-foreground/15 px-3 py-1.5 rounded-sm">
              Visual Storytelling &
            </span>
            <span className="text-[0.65rem] uppercase tracking-[0.14em] font-bold bg-red-hot text-white px-3 py-1.5 rounded-sm animate-pulse-soft">
              Motion
            </span>
          </div>
          <div className="flex items-center gap-3 sm:gap-5 md:gap-7 flex-nowrap md:justify-center">
            <div
              onDoubleClick={() => navigate({ to: "/admin" })}
              title="Double-click for admin"
              className="relative w-[clamp(110px,26vw,180px)] aspect-square shrink-0 animate-bounce-in stagger-2 cursor-pointer select-none"
            >
              <svg className="absolute inset-0 w-full h-full animate-spin-slow" viewBox="0 0 340 340" fill="none">
                <circle cx="170" cy="170" r="165" stroke="oklch(0.82 0.10 295)" strokeWidth="2" strokeDasharray="6 12" strokeOpacity="0.35" />
                <circle cx="170" cy="5" r="6" fill="oklch(0.82 0.10 295)" opacity="0.8" />
                <circle cx="170" cy="335" r="6" fill="oklch(0.82 0.10 295)" opacity="0.8" />
                <circle cx="5" cy="170" r="6" fill="oklch(0.82 0.10 295)" opacity="0.8" />
                <circle cx="335" cy="170" r="6" fill="oklch(0.82 0.10 295)" opacity="0.8" />
              </svg>
              <div className="absolute inset-2 rounded-full border border-accent-2 glow-accent" />
              <div className="absolute inset-[10px] rounded-full overflow-hidden border-2 border-background bg-surface-2 animate-float">
                <img src={profileAsset.url} alt="Sohanur Rahman" className="w-full h-full object-cover pointer-events-none" />
              </div>
              <span className="absolute left-1/2 -translate-x-1/2 -bottom-3 inline-flex items-center gap-1.5 text-[0.6rem] uppercase tracking-[0.12em] font-bold bg-background border border-green-400/40 text-green-300 px-2.5 py-1 rounded-full shadow-[0_4px_18px_-4px_rgba(74,222,128,0.45)] whitespace-nowrap z-10">
                <span className="w-1.5 h-1.5 rounded-full bg-green-400 shadow-[0_0_8px_rgba(74,222,128,0.7)] animate-pulse-soft" />
                Available
              </span>
            </div>
            <h1 className="text-italic-bold text-[clamp(1.8rem,6.5vw,4.2rem)] leading-[0.95] min-w-0">
              <span className="name-sweep block">Sohanur</span>
              <span className="name-sweep block">Rahman</span>

            </h1>
          </div>
          <p className="text-muted-foreground text-base md:text-lg max-w-md leading-relaxed">
            Cinematic edits — Brand films — Reels that convert.<br />
            Based in Dhaka. Working worldwide.
          </p>
          <div className="flex flex-wrap gap-3 items-center md:justify-center">
            <Link to="/work" className="bouncy bg-accent text-accent-foreground font-bold text-xs uppercase tracking-[0.1em] px-7 py-3.5 rounded-sm inline-flex items-center gap-2">
              View My Work <ArrowRight size={14} />
            </Link>
            <Link to="/book" className="bouncy border border-border hover:border-accent hover:text-accent font-semibold text-xs uppercase tracking-[0.1em] px-7 py-3.5 rounded-sm">
              Let's Collaborate
            </Link>
          </div>

          <div className="grid grid-cols-3 border border-border md:w-full">
            {[
              { v: 50, suffix: "+", l: "Projects Delivered" },
              { v: 3, suffix: "+", l: "Years Experience" },
              { v: 100, suffix: "%", l: "Satisfaction" },
            ].map((s, i) => (
              <div key={i} className={`bg-surface p-4 ${i < 2 ? "border-r border-border" : ""} flex flex-col gap-1 hover:bg-surface-2 transition-colors relative overflow-hidden group`}>
                <div className="absolute inset-x-0 bottom-0 h-0.5 bg-gradient-to-r from-transparent via-accent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                <CountUp value={s.v} suffix={s.suffix} className="text-2xl md:text-3xl font-black italic text-accent leading-none" />
                <span className="text-[0.65rem] uppercase tracking-[0.1em] text-muted-foreground">{s.l}</span>
              </div>
            ))}
          </div>
        </div>
      </section>


      {/* FEATURED WORK */}
      <section className="reveal relative z-10 px-6 md:px-10 py-20 border-b border-border">
        <p className="text-xs uppercase tracking-[0.16em] text-accent font-bold mb-2">Selected Work</p>
        <SplitText
          text="Recent edits."
          className="text-italic-bold text-3xl md:text-5xl mb-10 block [&>span:nth-child(2)]:text-accent"
        />
        {featured.length === 0 ? (
          <div className="border border-dashed border-border rounded-sm p-12 text-center text-muted-foreground">
            <Film className="mx-auto mb-3 text-accent/40" size={40} />
            <p className="mb-4">No videos yet. Sign in as admin to upload your work.</p>
            <Link to="/work" className="bouncy inline-block text-xs uppercase tracking-wider text-accent">Go to Work →</Link>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-px bg-border border border-border">
            {featured.map((v, i) => {
              const embed = toEmbedUrl(v.video_url);
              const thumb = v.thumbnail_url || youtubeThumb(v.video_url);
              return (
                <a
                  key={v.id}
                  href={v.video_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`bg-surface p-6 flex flex-col gap-3 hover:bg-surface-2 transition-colors cursor-pointer animate-fade-up stagger-${i + 1}`}
                >
                  <div className="aspect-video bg-surface-2 border border-border overflow-hidden relative group">
                    {thumb ? (
                      <img src={thumb} alt={v.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                    ) : embed ? (
                      <iframe src={embed} className="w-full h-full" allowFullScreen />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-accent/20"><Play size={40} /></div>
                    )}
                    <div className="absolute inset-0 bg-background/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                      <Play size={48} className="text-accent" />
                    </div>
                  </div>
                  {v.category && <span className="text-[0.65rem] uppercase tracking-[0.12em] text-accent-2 font-bold">{v.category}</span>}
                  <h3 className="text-lg font-bold italic">{v.title}</h3>
                  {v.description && <p className="text-sm text-muted-foreground line-clamp-2">{v.description}</p>}
                </a>
              );
            })}
          </div>
        )}
        <div className="mt-8">
          <Link to="/work" className="bouncy inline-flex items-center gap-2 text-xs uppercase tracking-wider text-accent font-bold">
            See all work <ArrowRight size={14} />
          </Link>
        </div>
      </section>

      {/* ABOUT TEASER */}
      <section className="reveal relative z-10 px-6 md:px-10 py-20 border-b border-border">
        <div className="grid md:grid-cols-2 gap-12 items-start">
          <div className="animate-fade-up">
            <p className="text-xs uppercase tracking-[0.16em] text-accent font-bold mb-2">About</p>
            <h2 className="text-italic-bold text-3xl md:text-5xl mb-6">
              <SplitText text="Crafting stories in motion." className="block [&>span:nth-child(2)]:text-accent" />
            </h2>
            <p className="text-muted-foreground leading-relaxed mb-6">
              I'm a video editor and motion designer who turns raw footage into <strong className="text-accent">cinematic experiences</strong>. From brand films to short-form social reels, I build edits that hold attention and move people.
            </p>
            {/* Skills infographic */}
            <div className="space-y-4 mb-6 border border-border bg-surface/50 p-5 rounded-sm">
              <p className="text-[0.65rem] uppercase tracking-[0.14em] text-accent-2 font-bold">Craft snapshot</p>
              <ProgressBar label="Editing & Pacing" value={96} delay={0} />
              <ProgressBar label="Motion Graphics" value={88} delay={120} />
              <ProgressBar label="Color Grading" value={92} delay={240} />
              <ProgressBar label="Sound Design" value={80} delay={360} />
            </div>
            <Link to="/about" className="bouncy inline-flex items-center gap-2 text-xs uppercase tracking-wider text-accent font-bold">
              More about me <ArrowRight size={14} />
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {[
              { icon: Film, t: "Cinematic Edits", d: "Pacing, color, story." },
              { icon: Sparkles, t: "Motion Graphics", d: "Titles, transitions, FX." },
              { icon: Layers, t: "Color Grading", d: "Mood through tone." },
              { icon: Clapperboard, t: "Short-form", d: "Reels & TikToks that convert." },
            ].map((c, i) => (
              <div key={i} className={`card-saas border border-border border-l-2 border-l-accent p-4 animate-fade-up stagger-${i + 1} rounded-sm`}>
                <c.icon size={20} className="text-accent mb-2" />
                <h4 className="text-sm font-bold uppercase tracking-wide">{c.t}</h4>
                <p className="text-xs text-muted-foreground mt-1">{c.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="reveal relative z-10 px-6 md:px-10 py-20 text-center border-b border-border">
        <p className="text-xs uppercase tracking-[0.16em] text-accent font-bold mb-2">Got a project?</p>
        <h2 className="text-italic-bold text-3xl md:text-5xl mb-6">
          Let's make something <span className="text-accent">unforgettable</span>.
        </h2>
        <Link to="/book" className="bouncy bg-accent text-accent-foreground font-bold text-sm uppercase tracking-[0.1em] px-8 py-4 rounded-sm inline-flex items-center gap-2">
          Book a project <ArrowRight size={16} />
        </Link>
      </section>

      <SiteFooter />
    </div>
  );
}
