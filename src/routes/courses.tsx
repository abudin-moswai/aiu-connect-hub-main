import { createFileRoute } from "@tanstack/react-router";
import { Search, Phone, Star } from "lucide-react";
import { useEffect, useState } from "react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { courses as seedCourses, courseCategories } from "@/lib/mock-data";
import { CourseCard, SectionHeading } from "./index";
import { PostCourseDialog, type NewCourse } from "@/components/post-course-dialog";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth-context";

export const Route = createFileRoute("/courses")({
  head: () => ({
    meta: [
      { title: "Courses — AIU Connect" },
      { name: "description", content: "Browse student-led courses at Albukhary International University: TOEFL/IELTS, programming, trading, languages, and academic tutoring." },
      { property: "og:title", content: "Courses — AIU Connect" },
      { property: "og:description", content: "Learn from your fellow AIU students." },
    ],
  }),
  component: CoursesPage,
});

type DbCourse = NewCourse & { id: string; user_id: string };

function CoursesPage() {
  const { user } = useAuth();
  const [cat, setCat] = useState("All");
  const [q, setQ] = useState("");
  const [userCourses, setUserCourses] = useState<DbCourse[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    (async () => {
      const { data, error } = await supabase
        .from("courses")
        .select("*")
        .order("created_at", { ascending: false });
      if (!active) return;
      if (!error && data) {
        setUserCourses(
          data.map((r: any) => ({
            id: r.id,
            user_id: r.user_id,
            title: r.title,
            category: r.category,
            description: r.description,
            instructor: r.instructor,
            avatar: r.avatar,
            price: r.price,
            priceType: "one-time",
            duration: r.duration,
            format: r.format,
            level: r.level,
            language: r.language,
            maxStudents: "",
            syllabus: [],
            prerequisites: "",
            certificate: false,
            rating: 5,
            reviews: 0,
            image: r.image ?? "",
            contact: r.contact ?? "",
          })),
        );
      }
      setLoading(false);
    })();
    return () => { active = false; };
  }, []);

  const handleCreate = async (c: NewCourse) => {
    if (!user) return;
    const { data, error } = await supabase
      .from("courses")
      .insert({
        user_id: user.id,
        title: c.title,
        category: c.category,
        description: c.description,
        instructor: c.instructor,
        avatar: c.avatar,
        price: c.price,
        duration: c.duration,
        format: c.format,
        level: c.level,
        language: c.language,
        contact: c.contact ?? null,
        image: c.image || null,
      })
      .select()
      .single();
    if (!error && data) {
      setUserCourses((prev) => [{ ...c, id: data.id, user_id: data.user_id }, ...prev]);
    } else if (error) {
      alert(error.message);
    }
  };

  const handleRemove = async (id: string) => {
    await supabase.from("courses").delete().eq("id", id);
    setUserCourses((prev) => prev.filter((x) => x.id !== id));
  };

  const allCourses = [...userCourses, ...seedCourses];
  const filtered = allCourses.filter(
    (c) => (cat === "All" || c.category === cat) && (c.title.toLowerCase().includes(q.toLowerCase()) || c.instructor.toLowerCase().includes(q.toLowerCase())),
  );

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <section className="mx-auto max-w-7xl px-5 pt-12 pb-8 lg:px-8 lg:pt-20">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <SectionHeading eyebrow="Student courses" title="Find your next skill" noMargin />
            <p className="mt-3 max-w-xl text-muted-foreground">From IELTS prep to full-stack web development — taught by students who recently mastered it themselves.</p>
          </div>
          <PostCourseDialog onCreate={handleCreate} />
        </div>

        <div className="mt-10 flex flex-col gap-4 lg:flex-row lg:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search courses or instructors…"
              className="w-full rounded-full border border-border bg-card py-3.5 pl-11 pr-5 text-sm text-ink placeholder:text-muted-foreground focus:border-ink/40 focus:outline-none"
            />
          </div>
          <div className="flex flex-wrap gap-2">
            {courseCategories.map((c) => (
              <button
                key={c}
                onClick={() => setCat(c)}
                className={`rounded-full border px-4 py-2 text-xs font-medium transition ${
                  cat === c ? "border-ink bg-ink text-background" : "border-border bg-card text-muted-foreground hover:border-ink/40 hover:text-ink"
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 pb-20 lg:px-8">
        {loading ? (
          <p className="rounded-2xl border border-dashed border-border bg-card p-12 text-center text-muted-foreground">Loading courses…</p>
        ) : filtered.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-border bg-card p-12 text-center text-muted-foreground">No courses match your filters yet.</p>
        ) : (
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {filtered.map((c, i) => {
              const isUser = "id" in c;
              return isUser ? (
                <UserCourseCard
                  key={(c as DbCourse).id}
                  c={c as DbCourse}
                  canRemove={user?.id === (c as DbCourse).user_id}
                  onRemove={() => handleRemove((c as DbCourse).id)}
                />
              ) : (
                <CourseCard key={`s-${i}-${c.title}`} c={c as typeof seedCourses[number]} />
              );
            })}
          </div>
        )}
      </section>

      <SiteFooter />
    </div>
  );
}

function UserCourseCard({ c, canRemove, onRemove }: { c: DbCourse; canRemove: boolean; onRemove: () => void }) {
  return (
    <article className="group flex flex-col overflow-hidden rounded-3xl border border-border bg-card transition hover:-translate-y-0.5 hover:shadow-lift">
      {c.image ? (
        <img src={c.image} alt={c.title} className="h-44 w-full object-cover" />
      ) : (
        <div className="grid h-44 w-full place-items-center bg-gradient-to-br from-primary/20 to-gold/20">
          <span className="font-display text-3xl font-semibold text-ink/60">{c.category}</span>
        </div>
      )}
      <div className="flex flex-1 flex-col p-6">
        <div className="flex items-center justify-between">
          <span className="rounded-full bg-muted px-3 py-1 text-[11px] font-medium text-muted-foreground">{c.category}</span>
          <span className="flex items-center gap-1 text-xs font-medium text-ink">
            <Star className="h-3.5 w-3.5 fill-gold text-gold" /> New
          </span>
        </div>
        <h3 className="mt-4 font-display text-xl font-semibold leading-snug text-ink">{c.title}</h3>
        <p className="mt-2 text-sm text-muted-foreground line-clamp-2">{c.description}</p>
        <p className="mt-3 text-xs text-muted-foreground">{c.duration}</p>
        {c.contact && (
          <a href={`tel:${c.contact}`} className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium text-ink hover:underline">
            <Phone className="h-3 w-3" /> {c.contact}
          </a>
        )}
        <div className="mt-auto flex items-center justify-between border-t border-border pt-4">
          <div className="flex items-center gap-2.5">
            <span className="grid h-9 w-9 place-items-center rounded-full bg-gradient-gold text-xs font-semibold text-gold-foreground">{c.avatar}</span>
            <div>
              <p className="text-xs font-semibold text-ink">{c.instructor}</p>
              <p className="text-[11px] text-muted-foreground">Student instructor</p>
            </div>
          </div>
          <p className="font-display text-lg font-semibold text-ink">{c.price}</p>
        </div>
        {canRemove && (
          <button onClick={onRemove} className="mt-3 self-end text-[11px] font-medium text-muted-foreground hover:text-destructive">
            Remove
          </button>
        )}
      </div>
    </article>
  );
}
