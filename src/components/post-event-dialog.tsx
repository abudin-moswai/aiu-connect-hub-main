import { useState, type ReactNode } from "react";
import { Plus, X, Upload, Phone, Calendar, MapPin, Clock, Tag } from "lucide-react";
import { uploadImage } from "@/lib/use-local-storage";

export type NewEvent = {
  title: string;
  date: string;        // e.g. "MAY 14"
  rawDate: string;     // ISO
  time: string;
  location: string;
  tag: string;
  description: string;
  contact: string;
  image?: string;
};

const empty: NewEvent = {
  title: "",
  date: "",
  rawDate: "",
  time: "",
  location: "",
  tag: "Campus",
  description: "",
  contact: "",
  image: "",
};

const tags = ["Campus", "Workshop", "Competition", "Deadline", "Scholarship", "Social"];

export function PostEventDialog({ onCreate }: { onCreate: (e: NewEvent) => void }) {
  const [open, setOpen] = useState(false);
  const [data, setData] = useState<NewEvent>(empty);
  const [error, setError] = useState<string | null>(null);

  const set = <K extends keyof NewEvent>(k: K, v: NewEvent[K]) => setData((d) => ({ ...d, [k]: v }));

  const submit = () => {
    setError(null);
    if (!data.title.trim()) return setError("Title is required.");
    if (!data.rawDate) return setError("Pick a date.");
    if (!data.time.trim()) return setError("Time is required.");
    if (!data.location.trim()) return setError("Location is required.");
    if (!data.description.trim() || data.description.length < 10) return setError("Add a short description.");
    if (!data.contact.trim() || !/^[+\d\s\-()]{7,20}$/.test(data.contact.trim()))
      return setError("Enter a valid contact number.");

    const d = new Date(data.rawDate);
    const month = d.toLocaleString("en-US", { month: "short" }).toUpperCase();
    const day = String(d.getDate()).padStart(2, "0");
    onCreate({ ...data, date: `${month} ${day}` });
    setOpen(false);
    setData(empty);
  };

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground shadow-lift transition hover:opacity-90"
      >
        <Plus className="h-4 w-4" /> Post an Event
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex items-end justify-center overflow-y-auto bg-ink/60 p-0 backdrop-blur-sm sm:items-center sm:p-6">
          <div className="relative w-full max-w-2xl rounded-t-3xl border border-border bg-card shadow-lift sm:rounded-3xl">
            <button onClick={() => setOpen(false)} className="absolute right-4 top-4 grid h-9 w-9 place-items-center rounded-full border border-border bg-card text-muted-foreground hover:text-ink" aria-label="Close">
              <X className="h-4 w-4" />
            </button>
            <div className="border-b border-border px-6 py-5 sm:px-8">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold">New event</p>
              <h2 className="mt-1 font-display text-2xl font-semibold text-ink">Share an event</h2>
            </div>

            <div className="max-h-[65vh] space-y-5 overflow-y-auto px-6 py-6 sm:px-8">
              <Field label="Event poster / photo">
                {data.image ? (
                  <div className="relative overflow-hidden rounded-xl border border-border">
                    <img src={data.image} alt="Event poster" className="h-48 w-full object-cover" />
                    <button type="button" onClick={() => set("image", "")} className="absolute right-2 top-2 grid h-8 w-8 place-items-center rounded-full bg-background/90 text-ink shadow hover:scale-105" aria-label="Remove image">
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                ) : (
                  <label className="flex cursor-pointer flex-col items-center gap-2 rounded-xl border border-dashed border-border bg-background p-6 text-center hover:border-ink/40">
                    <Upload className="h-6 w-6 text-muted-foreground" />
                    <span className="text-sm font-medium text-ink">Upload a poster or photo</span>
                    <span className="text-xs text-muted-foreground">PNG or JPG, up to ~3MB</span>
                    <input type="file" accept="image/*" className="hidden" onChange={async (e) => {
                      const f = e.target.files?.[0]; if (!f) return;
                      if (f.size > 5 * 1024 * 1024) { alert("Please choose an image under 5MB."); return; }
                      try { set("image", await uploadImage(f, "events")); }
                      catch (err: any) { alert(err?.message || "Failed to upload image."); }
                    }} />
                  </label>
                )}
              </Field>

              <Field label="Event title" icon={<Calendar className="h-4 w-4" />}>
                <input value={data.title} onChange={(e) => set("title", e.target.value)} placeholder="e.g. Cultural Night 2026" className="input" />
              </Field>

              <div className="grid gap-5 sm:grid-cols-2">
                <Field label="Date" icon={<Calendar className="h-4 w-4" />}>
                  <input type="date" value={data.rawDate} onChange={(e) => set("rawDate", e.target.value)} className="input" />
                </Field>
                <Field label="Time" icon={<Clock className="h-4 w-4" />}>
                  <input value={data.time} onChange={(e) => set("time", e.target.value)} placeholder="7:00 PM" className="input" />
                </Field>
              </div>

              <Field label="Location" icon={<MapPin className="h-4 w-4" />}>
                <input value={data.location} onChange={(e) => set("location", e.target.value)} placeholder="Main Auditorium" className="input" />
              </Field>

              <Field label="Category" icon={<Tag className="h-4 w-4" />}>
                <div className="flex flex-wrap gap-2">
                  {tags.map((t) => (
                    <button key={t} type="button" onClick={() => set("tag", t)}
                      className={`rounded-full border px-3 py-1.5 text-xs font-medium transition ${data.tag === t ? "border-ink bg-ink text-background" : "border-border bg-card text-muted-foreground hover:border-ink/40"}`}>
                      {t}
                    </button>
                  ))}
                </div>
              </Field>

              <Field label="Details">
                <textarea value={data.description} onChange={(e) => set("description", e.target.value)} rows={4} placeholder="What's happening, who's it for, what to bring…" className="input" />
              </Field>

              <Field label="Contact number" icon={<Phone className="h-4 w-4" />}>
                <input type="tel" value={data.contact} onChange={(e) => set("contact", e.target.value)} placeholder="+60 12 345 6789" className="input" />
              </Field>

              {error && <p className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">{error}</p>}
            </div>

            <div className="flex items-center justify-end gap-2 border-t border-border bg-background/50 px-6 py-4 sm:px-8 sm:rounded-b-3xl">
              <button onClick={() => setOpen(false)} className="rounded-full px-4 py-2.5 text-sm font-medium text-muted-foreground hover:text-ink">Cancel</button>
              <button onClick={submit} className="inline-flex items-center gap-1.5 rounded-full bg-gold px-5 py-2.5 text-sm font-semibold text-gold-foreground hover:opacity-90">
                <Plus className="h-4 w-4" /> Publish event
              </button>
            </div>

            <style>{`.input { width:100%; border-radius:0.75rem; border:1px solid hsl(var(--border)); background:hsl(var(--background)); padding:0.75rem 1rem; font-size:0.875rem; color:hsl(var(--foreground)); outline:none; } .input:focus { border-color: hsl(var(--ring)); }`}</style>
          </div>
        </div>
      )}
    </>
  );
}

function Field({ label, icon, children }: { label: string; icon?: ReactNode; children: ReactNode }) {
  return (
    <div>
      <label className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
        {icon} {label}
      </label>
      {children}
    </div>
  );
}
