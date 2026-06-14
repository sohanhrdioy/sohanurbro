import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useServerFn } from "@tanstack/react-start";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { isAdmin } from "@/lib/videos.functions";
import { listBookings, updateBookingStatus, deleteBooking, upsertBooking } from "@/lib/bookings.functions";
import { SiteHeader, SiteFooter } from "@/components/SiteShell";
import { toast } from "sonner";
import { Trash2, ArrowLeft, Mail, Phone, Calendar, MessageCircle, Plus, Edit3, AlertCircle } from "lucide-react";
import { buildWhatsAppLink } from "@/lib/portfolio";

export const Route = createFileRoute("/admin/bookings")({
  ssr: false,
  head: () => ({ meta: [{ title: "Bookings — Admin" }, { name: "robots", content: "noindex" }] }),
  component: AdminBookings,
});

const STATUSES = ["new", "contacted", "scheduled", "done", "cancelled"] as const;
const PROJECT_TYPES = ["Brand Film", "Short-form Reel", "YouTube Edit", "Wedding Film", "Motion Graphics", "Other"];
const BUDGETS = ["Under $200", "$200 - $500", "$500 - $1,500", "$1,500+"];

type Booking = {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  project_type: string | null;
  budget: string | null;
  scheduled_date: string | null;
  scheduled_time: string | null;
  message: string | null;
  status: string;
  created_at: string;
};

type EditForm = {
  id?: string;
  name: string;
  email: string;
  phone: string;
  project_type: string;
  budget: string;
  scheduled_date: string;
  scheduled_time: string;
  message: string;
  status: string;
};

const emptyForm = (): EditForm => ({
  name: "", email: "", phone: "", project_type: "", budget: "",
  scheduled_date: "", scheduled_time: "", message: "", status: "new",
});

function AdminBookings() {
  const navigate = useNavigate();
  const qc = useQueryClient();
  const checkAdmin = useServerFn(isAdmin);
  const list = useServerFn(listBookings);
  const updateStatus = useServerFn(updateBookingStatus);
  const remove = useServerFn(deleteBooking);
  const save = useServerFn(upsertBooking);
  const [ready, setReady] = useState(false);
  const [editing, setEditing] = useState<EditForm | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    (async () => {
      const { data } = await supabase.auth.getSession();
      if (!data.session) { navigate({ to: "/auth" }); return; }
      try {
        const admin = await checkAdmin();
        if (!admin) { toast.error("Admin only"); navigate({ to: "/" }); return; }
        setReady(true);
      } catch { navigate({ to: "/auth" }); }
    })();
  }, [navigate, checkAdmin]);

  const q = useQuery({
    queryKey: ["bookings", "admin"],
    queryFn: () => list() as Promise<Booking[]>,
    enabled: ready,
  });

  const onStatus = async (id: string, status: string) => {
    try { await updateStatus({ data: { id, status } }); qc.invalidateQueries({ queryKey: ["bookings"] }); }
    catch (e) { toast.error(e instanceof Error ? e.message : "Failed"); }
  };
  const onDelete = async (id: string) => {
    if (!confirm("Delete this booking?")) return;
    try { await remove({ data: { id } }); toast.success("Deleted"); qc.invalidateQueries({ queryKey: ["bookings"] }); }
    catch (e) { toast.error(e instanceof Error ? e.message : "Failed"); }
  };

  const startEdit = (b: Booking) => setEditing({
    id: b.id,
    name: b.name, email: b.email,
    phone: b.phone ?? "", project_type: b.project_type ?? "",
    budget: b.budget ?? "", scheduled_date: b.scheduled_date ?? "",
    scheduled_time: b.scheduled_time ?? "", message: b.message ?? "",
    status: b.status,
  });

  const onSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    try {
      await save({ data: { ...editing, status: editing.status as typeof STATUSES[number] } });
      toast.success(editing.id ? "Updated" : "Added");
      setEditing(null);
      qc.invalidateQueries({ queryKey: ["bookings"] });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Save failed");
    } finally { setSaving(false); }
  };

  if (!ready) return <div className="min-h-screen flex items-center justify-center"><p className="text-muted-foreground text-sm">Checking access…</p></div>;

  const bookings = q.data ?? [];

  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader />
      <section className="relative z-10 px-6 md:px-10 py-12 flex-1">
        <div className="flex justify-between items-center mb-8 animate-bounce-in flex-wrap gap-3">
          <div>
            <p className="text-xs uppercase tracking-[0.16em] text-accent font-bold mb-1">Admin</p>
            <h1 className="text-italic-bold text-4xl md:text-5xl">Manage <span className="text-accent">bookings</span>.</h1>
            <p className="text-xs text-muted-foreground mt-2">{bookings.length} total</p>
          </div>
          <div className="flex gap-2 flex-wrap">
            <button onClick={() => setEditing(emptyForm())} className="bouncy bg-accent text-accent-foreground font-bold text-xs uppercase tracking-wider px-5 py-3 rounded-sm inline-flex items-center gap-2">
              <Plus size={14} /> Add Booking
            </button>
            <Link to="/admin" className="bouncy border border-border hover:border-accent hover:text-accent font-bold text-xs uppercase tracking-wider px-4 py-3 rounded-sm inline-flex items-center gap-2">
              <ArrowLeft size={14} /> Videos
            </Link>
          </div>
        </div>

        {q.isLoading && <p className="text-muted-foreground text-sm">Loading bookings…</p>}
        {q.isError && (
          <div className="border border-red-hot/40 bg-red-hot/10 text-red-hot p-4 rounded-sm flex items-start gap-3">
            <AlertCircle size={18} className="shrink-0 mt-0.5" />
            <div>
              <p className="font-bold text-sm">Failed to load bookings</p>
              <p className="text-xs opacity-80 mt-1">{q.error instanceof Error ? q.error.message : "Unknown error"}</p>
              <button onClick={() => q.refetch()} className="mt-2 text-xs underline">Retry</button>
            </div>
          </div>
        )}

        {!q.isLoading && !q.isError && bookings.length === 0 ? (
          <div className="border border-dashed border-border p-10 text-center rounded-sm">
            <p className="text-muted-foreground text-sm mb-3">No bookings yet.</p>
            <button onClick={() => setEditing(emptyForm())} className="bouncy bg-accent text-accent-foreground text-xs uppercase tracking-wider font-bold px-4 py-2 rounded-sm inline-flex items-center gap-2">
              <Plus size={14} /> Add First Booking
            </button>
          </div>
        ) : (
          <div className="grid gap-3">
            {bookings.map((b) => (
              <div key={b.id} className="bg-surface border border-border border-l-2 border-l-accent p-4 rounded-sm">
                <div className="flex justify-between items-start gap-4 flex-wrap">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-3 flex-wrap">
                      <h3 className="font-bold italic text-lg">{b.name}</h3>
                      <span className="text-[0.6rem] uppercase tracking-wider bg-accent/15 text-accent px-2 py-0.5 rounded-sm">{b.status}</span>
                      {b.project_type && <span className="text-[0.6rem] uppercase tracking-wider text-accent-2 font-bold">{b.project_type}</span>}
                      {b.budget && <span className="text-[0.65rem] text-muted-foreground">{b.budget}</span>}
                    </div>
                    <div className="mt-2 flex gap-4 flex-wrap text-xs text-muted-foreground">
                      <a href={`mailto:${b.email}`} className="inline-flex items-center gap-1 hover:text-accent"><Mail size={12} />{b.email}</a>
                      {b.phone && <a href={`tel:${b.phone}`} className="inline-flex items-center gap-1 hover:text-accent"><Phone size={12} />{b.phone}</a>}
                      {b.scheduled_date && <span className="inline-flex items-center gap-1"><Calendar size={12} />{b.scheduled_date} {b.scheduled_time}</span>}
                    </div>
                    {b.message && <p className="text-sm text-muted-foreground mt-2 whitespace-pre-wrap">{b.message}</p>}
                    <p className="text-[0.65rem] text-muted-foreground mt-2">{new Date(b.created_at).toLocaleString()}</p>
                  </div>
                  <div className="flex flex-col gap-2 shrink-0 w-32">
                    <select value={b.status} onChange={(e) => onStatus(b.id, e.target.value)} className="bg-background border border-border text-xs px-2 py-1.5 rounded-sm focus:border-accent outline-none">
                      {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                    <button onClick={() => startEdit(b)} className="bouncy border border-border hover:border-accent hover:text-accent text-xs uppercase tracking-wider px-3 py-1.5 rounded-sm inline-flex items-center justify-center gap-1">
                      <Edit3 size={12} /> Edit
                    </button>
                    {b.phone && (
                      <a href={buildWhatsAppLink(`Hi ${b.name}!`)} target="_blank" rel="noopener noreferrer" className="bouncy border border-border hover:border-accent hover:text-accent text-xs uppercase tracking-wider px-3 py-1.5 rounded-sm inline-flex items-center justify-center gap-1">
                        <MessageCircle size={12} /> WhatsApp
                      </a>
                    )}
                    <button onClick={() => onDelete(b.id)} className="bouncy border border-border hover:border-red-hot hover:text-red-hot text-xs uppercase tracking-wider px-3 py-1.5 rounded-sm inline-flex items-center justify-center gap-1">
                      <Trash2 size={12} /> Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {editing && (
        <div className="fixed inset-0 z-50 bg-background/95 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-up" onClick={() => setEditing(null)}>
          <form onClick={(e) => e.stopPropagation()} onSubmit={onSave} className="w-full max-w-lg bg-surface border border-border p-6 space-y-3 animate-bounce-in max-h-[90vh] overflow-y-auto rounded-sm">
            <h3 className="text-xl font-black italic">{editing.id ? "Edit" : "Add"} <span className="text-accent">booking</span></h3>
            <F label="Name *"><input required value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} className={inp} /></F>
            <div className="grid sm:grid-cols-2 gap-3">
              <F label="Email *"><input required type="email" value={editing.email} onChange={(e) => setEditing({ ...editing, email: e.target.value })} className={inp} /></F>
              <F label="Phone"><input value={editing.phone} onChange={(e) => setEditing({ ...editing, phone: e.target.value })} className={inp} placeholder="+880 1XXX" /></F>
            </div>
            <div className="grid sm:grid-cols-2 gap-3">
              <F label="Project Type">
                <select value={editing.project_type} onChange={(e) => setEditing({ ...editing, project_type: e.target.value })} className={inp}>
                  <option value="">—</option>
                  {PROJECT_TYPES.map((p) => <option key={p}>{p}</option>)}
                </select>
              </F>
              <F label="Budget">
                <select value={editing.budget} onChange={(e) => setEditing({ ...editing, budget: e.target.value })} className={inp}>
                  <option value="">—</option>
                  {BUDGETS.map((b) => <option key={b}>{b}</option>)}
                </select>
              </F>
            </div>
            <div className="grid sm:grid-cols-3 gap-3">
              <F label="Date"><input type="date" value={editing.scheduled_date} onChange={(e) => setEditing({ ...editing, scheduled_date: e.target.value })} className={inp} /></F>
              <F label="Time"><input value={editing.scheduled_time} onChange={(e) => setEditing({ ...editing, scheduled_time: e.target.value })} className={inp} placeholder="15:00 - 18:00" /></F>
              <F label="Status">
                <select value={editing.status} onChange={(e) => setEditing({ ...editing, status: e.target.value })} className={inp}>
                  {STATUSES.map((s) => <option key={s}>{s}</option>)}
                </select>
              </F>
            </div>
            <F label="Message / Brief"><textarea rows={4} value={editing.message} onChange={(e) => setEditing({ ...editing, message: e.target.value })} className={`${inp} resize-y`} /></F>
            <div className="flex gap-2 pt-2">
              <button type="submit" disabled={saving} className="bouncy flex-1 bg-accent text-accent-foreground font-bold text-xs uppercase tracking-wider px-5 py-3 rounded-sm disabled:opacity-50">
                {saving ? "Saving…" : "Save"}
              </button>
              <button type="button" onClick={() => setEditing(null)} className="bouncy border border-border hover:border-accent hover:text-accent text-xs uppercase tracking-wider px-5 py-3 rounded-sm">
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      <SiteFooter />
    </div>
  );
}

const inp = "w-full bg-background border border-border focus:border-accent outline-none px-3 py-2 text-sm rounded-sm";
function F({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="block text-[0.65rem] uppercase tracking-[0.12em] text-muted-foreground font-bold mb-1">{label}</span>
      {children}
    </label>
  );
}
