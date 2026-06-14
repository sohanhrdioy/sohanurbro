import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useServerFn } from "@tanstack/react-start";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { isAdmin, listVideosPublic, upsertVideo, deleteVideo } from "@/lib/videos.functions";
import { SiteHeader, SiteFooter } from "@/components/SiteShell";
import { toast } from "sonner";
import { Plus, Trash2, Edit3, LogOut, Star } from "lucide-react";
import { youtubeThumb } from "@/lib/portfolio";

export const Route = createFileRoute("/admin")({
  ssr: false,
  head: () => ({ meta: [{ title: "Admin — Sohanur Rahman" }, { name: "robots", content: "noindex" }] }),
  component: Admin,
});

type Video = Awaited<ReturnType<typeof listVideosPublic>>[number];

function emptyForm(): Partial<Video> {
  return { title: "", description: "", video_url: "", thumbnail_url: "", category: "", display_order: 0, featured: false };
}

function Admin() {
  const navigate = useNavigate();
  const qc = useQueryClient();
  const checkAdmin = useServerFn(isAdmin);
  const save = useServerFn(upsertVideo);
  const remove = useServerFn(deleteVideo);
  const [ready, setReady] = useState(false);
  const [editing, setEditing] = useState<Partial<Video> | null>(null);

  useEffect(() => {
    (async () => {
      const { data } = await supabase.auth.getSession();
      if (!data.session) { navigate({ to: "/auth" }); return; }
      try {
        const admin = await checkAdmin();
        if (!admin) {
          toast.error("Your account doesn't have admin access. Ask the owner to grant it.");
          navigate({ to: "/" });
          return;
        }
        setReady(true);
      } catch {
        navigate({ to: "/auth" });
      }
    })();
  }, [navigate, checkAdmin]);

  const videosQuery = useQuery({
    queryKey: ["videos", "admin"],
    queryFn: () => listVideosPublic(),
    enabled: ready,
  });

  const signOut = async () => {
    await supabase.auth.signOut();
    navigate({ to: "/" });
  };

  const onSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing?.title || !editing?.video_url) {
      toast.error("Title and video URL are required");
      return;
    }
    try {
      await save({ data: {
        id: editing.id,
        title: editing.title,
        description: editing.description ?? null,
        video_url: editing.video_url,
        thumbnail_url: editing.thumbnail_url ?? null,
        category: editing.category ?? null,
        display_order: editing.display_order ?? 0,
        featured: editing.featured ?? false,
      } });
      toast.success(editing.id ? "Updated" : "Added");
      setEditing(null);
      qc.invalidateQueries({ queryKey: ["videos"] });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Save failed");
    }
  };

  const onDelete = async (id: string) => {
    if (!confirm("Delete this video?")) return;
    try {
      await remove({ data: { id } });
      toast.success("Deleted");
      qc.invalidateQueries({ queryKey: ["videos"] });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Delete failed");
    }
  };

  if (!ready) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-muted-foreground text-sm">Checking access…</p>
      </div>
    );
  }

  const videos = videosQuery.data ?? [];

  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader />
      <section className="relative z-10 px-6 md:px-10 py-12 flex-1">
        <div className="flex justify-between items-center mb-8 animate-bounce-in">
          <div>
            <p className="text-xs uppercase tracking-[0.16em] text-accent font-bold mb-1">Admin</p>
            <h1 className="text-italic-bold text-4xl md:text-5xl">Manage <span className="text-accent">videos</span>.</h1>
          </div>
          <div className="flex gap-2 flex-wrap">
            <button onClick={() => setEditing(emptyForm())} className="bouncy bg-accent text-accent-foreground font-bold text-xs uppercase tracking-wider px-5 py-3 rounded-sm inline-flex items-center gap-2">
              <Plus size={14} /> Add Video
            </button>
            <button onClick={signOut} className="bouncy border border-border hover:border-accent hover:text-accent font-bold text-xs uppercase tracking-wider px-4 py-3 rounded-sm inline-flex items-center gap-2">
              <LogOut size={14} /> Sign out
            </button>
          </div>
        </div>

        {videos.length === 0 ? (
          <p className="text-muted-foreground text-sm">No videos yet. Click "Add Video" to start.</p>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {videos.map((v) => {
              const thumb = v.thumbnail_url || youtubeThumb(v.video_url);
              return (
                <div key={v.id} className="bg-surface border border-border bouncy">
                  <div className="aspect-video bg-surface-2 overflow-hidden relative">
                    {thumb && <img src={thumb} alt={v.title} className="w-full h-full object-cover" />}
                    {v.featured && (
                      <span className="absolute top-2 left-2 bg-red-hot text-white text-[0.6rem] font-black uppercase tracking-wider px-2 py-1 rounded-sm flex items-center gap-1">
                        <Star size={10} /> Featured
                      </span>
                    )}
                  </div>
                  <div className="p-4">
                    {v.category && <span className="text-[0.65rem] uppercase tracking-wider text-accent-2 font-bold">{v.category}</span>}
                    <h3 className="font-bold italic mt-1">{v.title}</h3>
                    <p className="text-[0.7rem] text-muted-foreground truncate mt-1">{v.video_url}</p>
                    <div className="flex gap-2 mt-3">
                      <button onClick={() => setEditing(v)} className="bouncy flex-1 border border-border hover:border-accent hover:text-accent text-xs uppercase tracking-wider px-3 py-2 rounded-sm inline-flex items-center justify-center gap-1">
                        <Edit3 size={12} /> Edit
                      </button>
                      <button onClick={() => onDelete(v.id)} className="bouncy border border-border hover:border-red-hot hover:text-red-hot text-xs uppercase tracking-wider px-3 py-2 rounded-sm">
                        <Trash2 size={12} />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {editing && (
        <div className="fixed inset-0 z-50 bg-background/95 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-up" onClick={() => setEditing(null)}>
          <form onClick={(e) => e.stopPropagation()} onSubmit={onSave} className="w-full max-w-lg bg-surface border border-border p-6 space-y-3 animate-bounce-in max-h-[90vh] overflow-y-auto">
            <h3 className="text-xl font-black italic">{editing.id ? "Edit" : "Add"} <span className="text-accent">video</span></h3>
            <FieldA label="Title *"><input required value={editing.title ?? ""} onChange={(e) => setEditing({ ...editing, title: e.target.value })} className={inp} /></FieldA>
            <FieldA label="Video URL * (YouTube or Vimeo)"><input required placeholder="https://www.youtube.com/watch?v=..." value={editing.video_url ?? ""} onChange={(e) => setEditing({ ...editing, video_url: e.target.value })} className={inp} /></FieldA>
            <FieldA label="Thumbnail URL (optional — YouTube auto-detects)"><input value={editing.thumbnail_url ?? ""} onChange={(e) => setEditing({ ...editing, thumbnail_url: e.target.value })} className={inp} /></FieldA>
            <FieldA label="Category (e.g. Brand Film, Reel)"><input value={editing.category ?? ""} onChange={(e) => setEditing({ ...editing, category: e.target.value })} className={inp} /></FieldA>
            <FieldA label="Description"><textarea rows={3} value={editing.description ?? ""} onChange={(e) => setEditing({ ...editing, description: e.target.value })} className={`${inp} resize-y`} /></FieldA>
            <div className="grid grid-cols-2 gap-3">
              <FieldA label="Display order"><input type="number" value={editing.display_order ?? 0} onChange={(e) => setEditing({ ...editing, display_order: Number(e.target.value) })} className={inp} /></FieldA>
              <label className="flex items-end gap-2 text-sm pb-2 cursor-pointer">
                <input type="checkbox" checked={!!editing.featured} onChange={(e) => setEditing({ ...editing, featured: e.target.checked })} className="w-4 h-4 accent-[oklch(0.82_0.10_295)]" />
                Featured
              </label>
            </div>
            <div className="flex gap-2 pt-2">
              <button type="submit" className="bouncy flex-1 bg-accent text-accent-foreground font-bold text-xs uppercase tracking-wider px-5 py-3 rounded-sm">Save</button>
              <button type="button" onClick={() => setEditing(null)} className="bouncy border border-border hover:border-accent hover:text-accent text-xs uppercase tracking-wider px-5 py-3 rounded-sm">Cancel</button>
            </div>
            <p className="text-[0.65rem] text-muted-foreground pt-2 border-t border-border">
              Tip: Paste any YouTube link (watch, embed, shorts, youtu.be) or Vimeo URL — it'll embed automatically.
            </p>
          </form>
        </div>
      )}

      <SiteFooter />
      <div className="hidden"><Link to="/">home</Link></div>
    </div>
  );
}

const inp = "w-full bg-background border border-border focus:border-accent outline-none px-3 py-2 text-sm rounded-sm";
function FieldA({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="block text-[0.65rem] uppercase tracking-[0.12em] text-muted-foreground font-bold mb-1">{label}</span>
      {children}
    </label>
  );
}
