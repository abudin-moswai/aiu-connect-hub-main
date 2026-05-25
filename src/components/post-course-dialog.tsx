import { useState } from "react";
import { Plus, X, Check, ChevronRight, ChevronLeft, Upload, Tag, Clock, DollarSign, BookOpen, Users, Globe, Award, Phone } from "lucide-react";
import { courseCategories } from "@/lib/mock-data";
import { uploadImage } from "@/lib/use-local-storage";

export type NewCourse = {
  title: string;
  category: string;
  description: string;
  instructor: string;
  avatar: string;
  price: string;
  priceType: "one-time" | "per-hour" | "free";
  duration: string;
  format: "in-person" | "online" | "hybrid";
  level: "beginner" | "intermediate" | "advanced";
  language: string;
  maxStudents: string;
  syllabus: string[];
  prerequisites: string;
  certificate: boolean;
  rating: number;
  reviews: number;
  image?: string;
  contact?: string;
};

const empty: NewCourse = {
  title: "",
  category: courseCategories[1] ?? "Programming",
  description: "",
  instructor: "",
  avatar: "",
  price: "",
  priceType: "one-time",
  duration: "",
  format: "online",
  level: "beginner",
  language: "English",
  maxStudents: "",
  syllabus: [""],
  prerequisites: "",
  certificate: false,
  rating: 5.0,
  reviews: 0,
  image: "",
  contact: "",
};

const steps = ["Basics", "Pricing & format", "Curriculum", "Review"] as const;

export function PostCourseDialog({ onCreate }: { onCreate: (c: NewCourse) => void }) {
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(0);
  const [data, setData] = useState<NewCourse>(empty);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const set = <K extends keyof NewCourse>(k: K, v: NewCourse[K]) => setData((d) => ({ ...d, [k]: v }));

  const validateStep = () => {
    const e: Record<string, string> = {};
    if (step === 0) {
      if (!data.title.trim()) e.title = "Required";
      if (!data.description.trim() || data.description.length < 20) e.description = "At least 20 characters";
      if (!data.instructor.trim()) e.instructor = "Required";
      if (!data.contact || !data.contact.trim()) e.contact = "Contact number is required";
      else if (!/^[+\d\s\-()]{7,20}$/.test(data.contact.trim())) e.contact = "Enter a valid phone number";
    }
    if (step === 1) {
      if (data.priceType !== "free" && !data.price.trim()) e.price = "Required";
      if (!data.duration.trim()) e.duration = "Required";
    }
    if (step === 2) {
      if (data.syllabus.filter((s) => s.trim()).length < 2) e.syllabus = "Add at least 2 modules";
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const next = () => validateStep() && setStep((s) => Math.min(s + 1, steps.length - 1));
  const back = () => setStep((s) => Math.max(s - 1, 0));

  const submit = () => {
    if (!validateStep()) return;
    const initials = data.instructor.split(" ").map((p) => p[0]).join("").slice(0, 2).toUpperCase();
    onCreate({
      ...data,
      avatar: initials || "ST",
      price: data.priceType === "free" ? "Free" : data.priceType === "per-hour" ? `RM ${data.price} / hr` : `RM ${data.price}`,
    });
    setOpen(false);
    setStep(0);
    setData(empty);
  };

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground shadow-lift transition hover:opacity-90"
      >
        <Plus className="h-4 w-4" /> Post Your Course
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex items-end justify-center overflow-y-auto bg-ink/60 p-0 backdrop-blur-sm sm:items-center sm:p-6 animate-fade-up">
          <div className="relative w-full max-w-3xl rounded-t-3xl border border-border bg-card shadow-lift sm:rounded-3xl">
            <button
              onClick={() => setOpen(false)}
              className="absolute right-4 top-4 grid h-9 w-9 place-items-center rounded-full border border-border bg-card text-muted-foreground transition hover:text-ink"
              aria-label="Close"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="border-b border-border px-6 py-5 sm:px-8">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold">Step {step + 1} of {steps.length}</p>
              <h2 className="mt-1 font-display text-2xl font-semibold text-ink">Post your course</h2>
              <div className="mt-4 flex gap-2">
                {steps.map((s, i) => (
                  <div key={s} className="flex flex-1 items-center gap-2">
                    <div className={`h-1.5 flex-1 rounded-full transition ${i <= step ? "bg-primary" : "bg-border"}`} />
                  </div>
                ))}
              </div>
              <div className="mt-2 grid grid-cols-4 gap-2 text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
                {steps.map((s, i) => (
                  <span key={s} className={i === step ? "text-ink" : ""}>{s}</span>
                ))}
              </div>
            </div>

            <div className="max-h-[60vh] overflow-y-auto px-6 py-6 sm:px-8">
              {step === 0 && (
                <div className="space-y-5">
                  <Field label="Course title" icon={<BookOpen className="h-4 w-4" />} error={errors.title}>
                    <input
                      value={data.title}
                      onChange={(e) => set("title", e.target.value)}
                      placeholder="e.g. IELTS Band 7+ Crash Course"
                      className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm text-ink focus:border-ink/40 focus:outline-none"
                    />
                  </Field>
                  <Field label="Category" icon={<Tag className="h-4 w-4" />}>
                    <div className="flex flex-wrap gap-2">
                      {courseCategories.filter((c) => c !== "All").map((c) => (
                        <button
                          key={c}
                          type="button"
                          onClick={() => set("category", c)}
                          className={`rounded-full border px-3 py-1.5 text-xs font-medium transition ${
                            data.category === c ? "border-ink bg-ink text-background" : "border-border bg-card text-muted-foreground hover:border-ink/40"
                          }`}
                        >
                          {c}
                        </button>
                      ))}
                    </div>
                  </Field>
                  <Field label="Short description" error={errors.description}>
                    <textarea
                      value={data.description}
                      onChange={(e) => set("description", e.target.value)}
                      rows={4}
                      placeholder="Tell students what they'll learn and why it's worth their time."
                      className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm text-ink focus:border-ink/40 focus:outline-none"
                    />
                    <p className="mt-1 text-[11px] text-muted-foreground">{data.description.length}/300</p>
                  </Field>
                  <Field label="Your name (instructor)" error={errors.instructor}>
                    <input
                      value={data.instructor}
                      onChange={(e) => set("instructor", e.target.value)}
                      placeholder="Aisha Rahman"
                      className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm text-ink focus:border-ink/40 focus:outline-none"
                    />
                  </Field>
                  <Field label="Contact number" icon={<Phone className="h-4 w-4" />} error={errors.contact}>
                    <input
                      type="tel"
                      value={data.contact ?? ""}
                      onChange={(e) => set("contact", e.target.value)}
                      placeholder="+60 12 345 6789"
                      className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm text-ink focus:border-ink/40 focus:outline-none"
                    />
                    <p className="mt-1 text-[11px] text-muted-foreground">Students will use this to reach you about the course.</p>
                  </Field>
                </div>
              )}

              {step === 1 && (
                <div className="space-y-5">
                  <Field label="Pricing model" icon={<DollarSign className="h-4 w-4" />}>
                    <div className="grid grid-cols-3 gap-2">
                      {(["one-time", "per-hour", "free"] as const).map((p) => (
                        <button
                          key={p}
                          type="button"
                          onClick={() => set("priceType", p)}
                          className={`rounded-xl border px-3 py-3 text-xs font-semibold capitalize transition ${
                            data.priceType === p ? "border-ink bg-ink text-background" : "border-border bg-card text-muted-foreground hover:border-ink/40"
                          }`}
                        >
                          {p.replace("-", " ")}
                        </button>
                      ))}
                    </div>
                  </Field>
                  {data.priceType !== "free" && (
                    <Field label={data.priceType === "per-hour" ? "Hourly rate (RM)" : "Total price (RM)"} error={errors.price}>
                      <input
                        type="number"
                        value={data.price}
                        onChange={(e) => set("price", e.target.value)}
                        placeholder="240"
                        className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm text-ink focus:border-ink/40 focus:outline-none"
                      />
                    </Field>
                  )}
                  <Field label="Duration" icon={<Clock className="h-4 w-4" />} error={errors.duration}>
                    <input
                      value={data.duration}
                      onChange={(e) => set("duration", e.target.value)}
                      placeholder="e.g. 6 weeks · 12 sessions"
                      className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm text-ink focus:border-ink/40 focus:outline-none"
                    />
                  </Field>
                  <div className="grid gap-5 sm:grid-cols-2">
                    <Field label="Format">
                      <div className="grid grid-cols-3 gap-2">
                        {(["in-person", "online", "hybrid"] as const).map((f) => (
                          <button key={f} type="button" onClick={() => set("format", f)}
                            className={`rounded-lg border px-2 py-2 text-[11px] font-semibold capitalize transition ${
                              data.format === f ? "border-ink bg-ink text-background" : "border-border bg-card text-muted-foreground hover:border-ink/40"
                            }`}>
                            {f.replace("-", " ")}
                          </button>
                        ))}
                      </div>
                    </Field>
                    <Field label="Level">
                      <div className="grid grid-cols-3 gap-2">
                        {(["beginner", "intermediate", "advanced"] as const).map((l) => (
                          <button key={l} type="button" onClick={() => set("level", l)}
                            className={`rounded-lg border px-2 py-2 text-[11px] font-semibold capitalize transition ${
                              data.level === l ? "border-ink bg-ink text-background" : "border-border bg-card text-muted-foreground hover:border-ink/40"
                            }`}>
                            {l}
                          </button>
                        ))}
                      </div>
                    </Field>
                  </div>
                  <div className="grid gap-5 sm:grid-cols-2">
                    <Field label="Language" icon={<Globe className="h-4 w-4" />}>
                      <input
                        value={data.language}
                        onChange={(e) => set("language", e.target.value)}
                        placeholder="English"
                        className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm text-ink focus:border-ink/40 focus:outline-none"
                      />
                    </Field>
                    <Field label="Max students" icon={<Users className="h-4 w-4" />}>
                      <input
                        type="number"
                        value={data.maxStudents}
                        onChange={(e) => set("maxStudents", e.target.value)}
                        placeholder="20"
                        className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm text-ink focus:border-ink/40 focus:outline-none"
                      />
                    </Field>
                  </div>
                </div>
              )}

              {step === 2 && (
                <div className="space-y-5">
                  <Field label="What you'll cover (modules)" error={errors.syllabus}>
                    <div className="space-y-2">
                      {data.syllabus.map((m, i) => (
                        <div key={i} className="flex items-center gap-2">
                          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-muted text-xs font-semibold text-ink">{i + 1}</span>
                          <input
                            value={m}
                            onChange={(e) => {
                              const next = [...data.syllabus];
                              next[i] = e.target.value;
                              set("syllabus", next);
                            }}
                            placeholder={`Module ${i + 1} — e.g. Reading strategies`}
                            className="flex-1 rounded-xl border border-border bg-background px-4 py-2.5 text-sm text-ink focus:border-ink/40 focus:outline-none"
                          />
                          {data.syllabus.length > 1 && (
                            <button
                              type="button"
                              onClick={() => set("syllabus", data.syllabus.filter((_, j) => j !== i))}
                              className="grid h-8 w-8 place-items-center rounded-full text-muted-foreground hover:text-ink"
                            >
                              <X className="h-4 w-4" />
                            </button>
                          )}
                        </div>
                      ))}
                      <button
                        type="button"
                        onClick={() => set("syllabus", [...data.syllabus, ""])}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink hover:underline"
                      >
                        <Plus className="h-3.5 w-3.5" /> Add module
                      </button>
                    </div>
                  </Field>
                  <Field label="Prerequisites (optional)">
                    <textarea
                      value={data.prerequisites}
                      onChange={(e) => set("prerequisites", e.target.value)}
                      rows={3}
                      placeholder="Any prior knowledge or materials students should have."
                      className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm text-ink focus:border-ink/40 focus:outline-none"
                    />
                  </Field>
                  <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-border bg-background p-4">
                    <input
                      type="checkbox"
                      checked={data.certificate}
                      onChange={(e) => set("certificate", e.target.checked)}
                      className="mt-0.5 h-4 w-4 accent-primary"
                    />
                    <div>
                      <p className="flex items-center gap-1.5 text-sm font-semibold text-ink">
                        <Award className="h-4 w-4 text-gold" /> Issue a certificate of completion
                      </p>
                      <p className="text-xs text-muted-foreground">Students who complete the course receive a signed AIU Connect certificate.</p>
                    </div>
                  </label>
                  <Field label="Cover image (optional)">
                    {data.image ? (
                      <div className="relative overflow-hidden rounded-xl border border-border">
                        <img src={data.image} alt="Course cover preview" className="h-48 w-full object-cover" />
                        <button
                          type="button"
                          onClick={() => set("image", "")}
                          className="absolute right-2 top-2 grid h-8 w-8 place-items-center rounded-full bg-background/90 text-ink shadow hover:scale-105"
                          aria-label="Remove image"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                    ) : (
                      <label className="flex cursor-pointer flex-col items-center gap-2 rounded-xl border border-dashed border-border bg-background p-6 text-center transition hover:border-ink/40">
                        <Upload className="h-6 w-6 text-muted-foreground" />
                        <span className="text-sm font-medium text-ink">Upload a sample photo</span>
                        <span className="text-xs text-muted-foreground">PNG or JPG, up to ~3MB</span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={async (e) => {
                            const f = e.target.files?.[0];
                            if (!f) return;
                            if (f.size > 5 * 1024 * 1024) {
                              alert("Please choose an image under 5MB.");
                              return;
                            }
                            try {
                              const url = await uploadImage(f, "courses");
                              set("image", url);
                            } catch (err: any) {
                              alert(err?.message || "Failed to upload image.");
                            }
                          }}
                        />
                      </label>
                    )}
                  </Field>
                </div>
              )}

              {step === 3 && (
                <div className="space-y-4">
                  <h3 className="font-display text-lg font-semibold text-ink">Review & publish</h3>
                  <div className="rounded-2xl border border-border bg-background p-5">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-gold">{data.category}</p>
                    <h4 className="mt-1 font-display text-xl font-semibold text-ink">{data.title || "Untitled course"}</h4>
                    <p className="mt-2 text-sm text-muted-foreground">{data.description}</p>
                    <div className="mt-4 grid grid-cols-2 gap-3 text-xs sm:grid-cols-3">
                      <Stat label="Instructor" value={data.instructor || "—"} />
                      <Stat label="Price" value={data.priceType === "free" ? "Free" : data.priceType === "per-hour" ? `RM ${data.price}/hr` : `RM ${data.price}`} />
                      <Stat label="Duration" value={data.duration || "—"} />
                      <Stat label="Format" value={data.format} />
                      <Stat label="Level" value={data.level} />
                      <Stat label="Language" value={data.language} />
                    </div>
                    {data.syllabus.filter((s) => s.trim()).length > 0 && (
                      <div className="mt-4 border-t border-border pt-4">
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Curriculum</p>
                        <ol className="mt-2 space-y-1 text-sm text-ink">
                          {data.syllabus.filter((s) => s.trim()).map((m, i) => (
                            <li key={i} className="flex gap-2"><span className="text-muted-foreground">{i + 1}.</span> {m}</li>
                          ))}
                        </ol>
                      </div>
                    )}
                    {data.certificate && (
                      <p className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-gold/15 px-3 py-1 text-[11px] font-semibold text-ink">
                        <Award className="h-3 w-3" /> Certificate included
                      </p>
                    )}
                  </div>
                </div>
              )}
            </div>

            <div className="flex items-center justify-between gap-3 border-t border-border bg-background/50 px-6 py-4 sm:px-8 sm:rounded-b-3xl">
              <button
                type="button"
                onClick={back}
                disabled={step === 0}
                className="inline-flex items-center gap-1 rounded-full px-4 py-2.5 text-sm font-medium text-muted-foreground transition hover:text-ink disabled:opacity-30"
              >
                <ChevronLeft className="h-4 w-4" /> Back
              </button>
              {step < steps.length - 1 ? (
                <button
                  type="button"
                  onClick={next}
                  className="inline-flex items-center gap-1.5 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition hover:opacity-90"
                >
                  Continue <ChevronRight className="h-4 w-4" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={submit}
                  className="inline-flex items-center gap-1.5 rounded-full bg-gold px-5 py-2.5 text-sm font-semibold text-gold-foreground transition hover:opacity-90"
                >
                  <Check className="h-4 w-4" /> Publish course
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}

function Field({ label, icon, error, children }: { label: string; icon?: React.ReactNode; error?: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
        {icon} {label}
      </label>
      {children}
      {error && <p className="mt-1 text-xs font-medium text-destructive">{error}</p>}
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">{label}</p>
      <p className="mt-0.5 text-sm font-medium capitalize text-ink">{value}</p>
    </div>
  );
}
