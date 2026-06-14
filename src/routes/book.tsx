import { createFileRoute } from "@tanstack/react-router";
import { SiteHeader, SiteFooter } from "@/components/SiteShell";
import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { createBooking } from "@/lib/bookings.functions";
import { buildWhatsAppLink, WHATSAPP_NUMBER } from "@/lib/portfolio";
import { toast } from "sonner";
import { Calendar, Check, MessageCircle, Sparkles } from "lucide-react";

export const Route = createFileRoute("/book")({
  head: () => ({
    meta: [
      { title: "Book Now — Sohanur Rahman" },
      { name: "description", content: "Schedule a project with Sohanur Rahman. Pick a date, share your brief, and get an instant WhatsApp chat to lock it in." },
      { property: "og:title", content: "Book a project — Sohanur Rahman" },
      { property: "og:description", content: "Tell me about your project. I'll reply on WhatsApp." },
    ],
  }),
  component: BookPage,
});

const PROJECT_TYPES = ["Brand Film", "Short-form Reel", "YouTube Edit", "Wedding Film", "Motion Graphics", "Other"];
const BUDGETS = ["Under $200", "$200 - $500", "$500 - $1,500", "$1,500+"];
const TIMES = ["09:00 - 12:00", "12:00 - 15:00", "15:00 - 18:00", "18:00 - 21:00"];

function BookPage() {
  const submit = useServerFn(createBooking);
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    project_type: PROJECT_TYPES[0],
    budget: BUDGETS[1],
    scheduled_date: "",
    scheduled_time: TIMES[0],
    message: "",
  });

  const update = (k: keyof typeof form, v: string) => setForm((f) => ({ ...f, [k]: v }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim()) {
      toast.error("Please add your name and email.");
      return;
    }
    setSubmitting(true);
    try {
      await submit({ data: form });
      const waMsg =
        `Hi Sohanur! I just booked a project on your site.\n\n` +
        `👤 Name: ${form.name}\n` +
        `✉️ Email: ${form.email}\n` +
        (form.phone ? `📞 Phone: ${form.phone}\n` : "") +
        `🎬 Project: ${form.project_type}\n` +
        `💰 Budget: ${form.budget}\n` +
        (form.scheduled_date ? `📅 Date: ${form.scheduled_date} (${form.scheduled_time})\n` : "") +
        (form.message ? `\nBrief: ${form.message}` : "");
      setDone(true);
      toast.success("Booking received! Opening WhatsApp…");
      setTimeout(() => {
        window.open(buildWhatsAppLink(waMsg), "_blank", "noopener,noreferrer");
      }, 400);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setSubmitting(false);
    }
  };

  const today = new Date().toISOString().split("T")[0];

  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader />

      <section className="reveal relative z-10 px-6 md:px-10 py-16 border-b border-border">
        <div className="animate-bounce-in max-w-3xl">
          <p className="text-xs uppercase tracking-[0.16em] text-accent font-bold mb-2 flex items-center gap-2">
            <Sparkles size={14} /> Book Now
          </p>
          <h1 className="text-italic-bold text-5xl md:text-7xl mb-4">
            Let's <span className="text-accent">create</span>.
          </h1>
          <p className="text-muted-foreground text-lg">
            Pick a slot, tell me about your project, and I'll reply on WhatsApp within hours.
          </p>
        </div>
      </section>

      <section className="reveal relative z-10 px-6 md:px-10 py-12 flex-1">
        <div className="grid lg:grid-cols-[1fr_1.4fr] gap-10 max-w-6xl mx-auto">
          {/* Left intro */}
          <div className="space-y-4 animate-fade-up">
            <h3 className="text-2xl font-black italic">
              Talk to <span className="text-accent">Sohanur</span>.
            </h3>
            <p className="text-muted-foreground text-sm leading-relaxed">
              Submit your project details below. The form saves your booking and instantly opens a prefilled WhatsApp chat so we can lock things in.
            </p>
            <div className="space-y-2 pt-2">
              {[
                "Free 15-min discovery call",
                "Reply within 12 hours",
                "Revisions until you love it",
              ].map((t) => (
                <div key={t} className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Check size={16} className="text-accent" /> {t}
                </div>
              ))}
            </div>
            <a
              href={buildWhatsAppLink("Hi Sohanur! I'd like to discuss a project.")}
              target="_blank"
              rel="noopener noreferrer"
              className="bouncy mt-4 inline-flex items-center gap-2 text-xs uppercase tracking-wider font-bold border border-border hover:border-accent hover:text-accent px-5 py-3 rounded-sm"
            >
              <MessageCircle size={14} /> Or chat on WhatsApp directly
            </a>
          </div>

          {/* Form */}
          {done ? (
            <div className="bg-surface border border-accent border-l-4 border-l-accent p-10 text-center animate-bounce-in">
              <div className="w-16 h-16 rounded-full bg-accent text-accent-foreground flex items-center justify-center mx-auto mb-4 animate-pop">
                <Check size={32} />
              </div>
              <h3 className="text-2xl font-black italic mb-2">Booking received!</h3>
              <p className="text-muted-foreground mb-6">
                I've got your details. WhatsApp should have opened — if not, click below.
              </p>
              <a
                href={buildWhatsAppLink(`Hi Sohanur! I just submitted a booking for ${form.project_type}.`)}
                target="_blank"
                rel="noopener noreferrer"
                className="bouncy inline-flex items-center gap-2 bg-accent text-accent-foreground font-bold text-xs uppercase tracking-wider px-6 py-3 rounded-sm"
              >
                <MessageCircle size={14} /> Open WhatsApp ({WHATSAPP_NUMBER})
              </a>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-3 animate-fade-up stagger-2">
              <Field label="Your Name *">
                <input required value={form.name} onChange={(e) => update("name", e.target.value)} className={inputCls} placeholder="Jane Doe" />
              </Field>
              <div className="grid sm:grid-cols-2 gap-3">
                <Field label="Email *">
                  <input required type="email" value={form.email} onChange={(e) => update("email", e.target.value)} className={inputCls} placeholder="you@email.com" />
                </Field>
                <Field label="Phone (optional)">
                  <input value={form.phone} onChange={(e) => update("phone", e.target.value)} className={inputCls} placeholder="+880 1XXX" />
                </Field>
              </div>
              <div className="grid sm:grid-cols-2 gap-3">
                <Field label="Project Type">
                  <select value={form.project_type} onChange={(e) => update("project_type", e.target.value)} className={inputCls}>
                    {PROJECT_TYPES.map((p) => <option key={p}>{p}</option>)}
                  </select>
                </Field>
                <Field label="Budget">
                  <select value={form.budget} onChange={(e) => update("budget", e.target.value)} className={inputCls}>
                    {BUDGETS.map((p) => <option key={p}>{p}</option>)}
                  </select>
                </Field>
              </div>
              <div className="bg-surface border border-border border-l-2 border-l-accent p-4">
                <p className="text-xs uppercase tracking-[0.12em] text-accent font-bold mb-3 flex items-center gap-2">
                  <Calendar size={14} /> Schedule a discovery call
                </p>
                <div className="grid sm:grid-cols-2 gap-3">
                  <Field label="Preferred Date">
                    <input type="date" min={today} value={form.scheduled_date} onChange={(e) => update("scheduled_date", e.target.value)} className={inputCls} />
                  </Field>
                  <Field label="Time Slot (GMT+6)">
                    <select value={form.scheduled_time} onChange={(e) => update("scheduled_time", e.target.value)} className={inputCls}>
                      {TIMES.map((t) => <option key={t}>{t}</option>)}
                    </select>
                  </Field>
                </div>
              </div>
              <Field label="Project Brief">
                <textarea rows={5} value={form.message} onChange={(e) => update("message", e.target.value)} className={`${inputCls} resize-y min-h-[110px]`} placeholder="Tell me about your project, vibe, deadline, references…" />
              </Field>
              <button
                type="submit"
                disabled={submitting}
                className="bouncy w-full bg-accent text-accent-foreground font-bold text-sm uppercase tracking-[0.1em] px-6 py-4 rounded-sm disabled:opacity-50 inline-flex items-center justify-center gap-2"
              >
                {submitting ? "Sending…" : <>Send & Open WhatsApp <MessageCircle size={16} /></>}
              </button>
              <p className="text-[0.7rem] text-muted-foreground text-center">
                Submitting also opens a prefilled WhatsApp message to {WHATSAPP_NUMBER}.
              </p>
            </form>
          )}
        </div>
      </section>

      <SiteFooter />
    </div>
  );
}

const inputCls =
  "w-full bg-surface border border-border focus:border-accent outline-none px-4 py-2.5 text-sm transition-colors rounded-sm";

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="block text-[0.67rem] uppercase tracking-[0.12em] text-muted-foreground font-bold mb-1.5">{label}</span>
      {children}
    </label>
  );
}
