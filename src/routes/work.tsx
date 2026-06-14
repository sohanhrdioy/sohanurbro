import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery, queryOptions } from "@tanstack/react-query";
import { listVideosPublic } from "@/lib/videos.functions";
import { SiteHeader, SiteFooter } from "@/components/SiteShell";
import { toEmbedUrl, youtubeThumb } from "@/lib/portfolio";
import { Play, Film } from "lucide-react";
import { useState, useMemo } from "react";

const videosQO = queryOptions({
  queryKey: ["videos", "public"],
  queryFn: () => listVideosPublic(),
});

export const Route = createFileRoute("/work")({
  head: () => ({
    meta: [
      { title: "Work — Sohanur Rahman" },
      { name: "description", content: "Full video portfolio: brand films, reels, cinematic edits and motion graphics." },
      { property: "og:title", content: "Work — Sohanur Rahman" },
      { property: "og:description", content: "Selected video editing & motion design portfolio." },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(videosQO),
  component: WorkPage,
});

function WorkPage() {
  const { data: videos } = useSuspenseQuery(videosQO);
  const [active, setActive] = useState<string | null>(null);
  const [filter, setFilter] = useState<string>("All");

  const categories = useMemo(() => {
    const set = new Set<string>();
    videos.forEach((v) => v.category && set.add(v.category));
    return ["All", ...Array.from(set)];
  }, [videos]);

  const shown = filter === "All" ? videos : videos.filter((v) => v.category === filter);
  const activeVideo = videos.find((v) => v.id === active);

  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader />

      <section className="reveal relative z-10 px-6 md:px-10 py-16 border-b border-border">
        <div className="animate-bounce-in">
          <p className="text-xs uppercase tracking-[0.16em] text-accent font-bold mb-2">Portfolio</p>
          <h1 className="text-italic-bold text-5xl md:text-7xl mb-4">
            The <span className="text-accent">Work</span>.
          </h1>
          <p className="text-muted-foreground max-w-xl text-lg">
            A growing library of edits, brand films, motion graphics, and short-form reels.
          </p>
        </div>

        {categories.length > 1 && (
          <div className="flex gap-2 flex-wrap mt-8">
            {categories.map((c) => (
              <button
                key={c}
                onClick={() => setFilter(c)}
                className={`bouncy text-[0.7rem] uppercase tracking-[0.12em] font-bold px-4 py-2 rounded-sm border ${
                  filter === c
                    ? "bg-accent text-accent-foreground border-accent"
                    : "border-border text-muted-foreground hover:text-accent hover:border-accent"
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        )}
      </section>

      <section className="reveal relative z-10 px-6 md:px-10 py-16 flex-1">
        {shown.length === 0 ? (
          <div className="border border-dashed border-border rounded-sm p-16 text-center text-muted-foreground max-w-xl mx-auto">
            <Film className="mx-auto mb-3 text-accent/40" size={48} />
            <p className="mb-2 text-lg">No videos yet</p>
            <p className="text-sm">Videos will appear here soon.</p>
          </div>
        ) : (
          <div className="grid grid-cols-3 gap-1 md:gap-2">
            {shown.map((v, i) => {
              const thumb = v.thumbnail_url || youtubeThumb(v.video_url);
              return (
                <button
                  key={v.id}
                  onClick={() => setActive(v.id)}
                  className={`group relative aspect-square overflow-hidden bg-surface-2 bouncy animate-fade-up stagger-${(i % 5) + 1}`}
                  aria-label={v.title}
                >
                  {thumb ? (
                    <img src={thumb} alt={v.title} className="absolute inset-0 w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                  ) : (
                    <div className="absolute inset-0 flex items-center justify-center text-accent/30"><Play size={36} /></div>
                  )}
                  {v.featured && (
                    <span className="absolute top-2 left-2 z-10 bg-red-hot text-white text-[0.55rem] font-black uppercase tracking-wider px-1.5 py-0.5 rounded-sm">
                      ★
                    </span>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-background/95 via-background/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-2 md:p-3">
                    <div className="flex items-center justify-center absolute inset-0">
                      <div className="w-10 h-10 md:w-14 md:h-14 rounded-full bg-accent/95 flex items-center justify-center animate-pop">
                        <Play size={18} className="text-accent-foreground ml-0.5" />
                      </div>
                    </div>
                    <div className="relative">
                      {v.category && <span className="text-[0.55rem] uppercase tracking-[0.12em] text-accent-2 font-bold">{v.category}</span>}
                      <h3 className="text-xs md:text-sm font-bold italic text-foreground line-clamp-1">{v.title}</h3>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

        )}
      </section>

      {/* Modal */}
      {activeVideo && (() => {
        const url = activeVideo.video_url;
        const isVertical = /shorts\/|reel\/|reels\//i.test(url);
        const embed = toEmbedUrl(url);
        return (
          <div
            className="fixed inset-0 z-50 bg-background/95 backdrop-blur-sm flex items-center justify-center p-3 md:p-6 animate-fade-up"
            onClick={() => setActive(null)}
          >
            <div
              className={`w-full animate-bounce-in flex flex-col ${isVertical ? "max-w-[420px]" : "max-w-5xl"}`}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex justify-between items-center mb-3">
                <h3 className="text-base md:text-xl font-bold italic truncate pr-3">{activeVideo.title}</h3>
                <button onClick={() => setActive(null)} className="bouncy text-xs uppercase tracking-wider text-muted-foreground hover:text-accent shrink-0">
                  Close ✕
                </button>
              </div>
              <div className={`bg-black border border-border w-full ${isVertical ? "aspect-[9/16] max-h-[80vh] mx-auto" : "aspect-video"}`} style={isVertical ? { maxWidth: "min(100%, calc(80vh * 9/16))" } : undefined}>
                {embed ? (
                  <iframe src={embed} className="w-full h-full" allow="autoplay; fullscreen; picture-in-picture" allowFullScreen />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-muted-foreground">
                    <a href={url} target="_blank" rel="noopener noreferrer" className="text-accent underline">Open video ↗</a>
                  </div>
                )}
              </div>
              {activeVideo.description && <p className="text-sm text-muted-foreground mt-3 max-w-3xl">{activeVideo.description}</p>}
            </div>
          </div>
        );
      })()}


      <SiteFooter />
    </div>
  );
}
