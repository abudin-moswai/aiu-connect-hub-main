import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Sparkles, GraduationCap, Calendar, Palette, Star, MapPin } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { stats, announcements, courses, events } from "@/lib/mock-data";
import heroImg from "@/assets/hero-students.jpg";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "AIU Connect — Connecting Albukhary Students" },
      { name: "description", content: "The official student community platform of Albukhary International University. Discover courses, events, and creative work by AIU students." },
      { property: "og:title", content: "AIU Connect — Connecting Albukhary Students" },
      { property: "og:description", content: "Courses, events and the student creative marketplace, all in one place." },
    ],
  }),
  component: Home,
});

function Home() {
  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <Hero />
      <Marquee />
      <Stats />
      <Announcements />
      <FeaturedCourses />
      <UpcomingEvents />
      <CTABand />
      <SiteFooter />
    </div>
  );
}

function Hero() {
  return (
    <section className="relative overflow-hidden">
      <div className="mx-auto grid max-w-7xl gap-12 px-5 pt-12 pb-20 lg:grid-cols-12 lg:gap-8 lg:px-8 lg:pt-20 lg:pb-28">
        <div className="lg:col-span-7 animate-fade-up">
          <span className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3.5 py-1.5 text-xs font-medium text-muted-foreground shadow-soft">
            <Sparkles className="h-3.5 w-3.5 text-gold" />
            Built by AIU students, for AIU students
          </span>
          <h1 className="mt-6 font-display text-5xl font-semibold leading-[1.05] tracking-tight text-ink text-balance sm:text-6xl lg:text-7xl">
            Connecting <em className="font-display italic text-gold">Albukhary</em> Students.
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted-foreground">
            One place to learn from your peers, find what's happening on campus, and discover creative work made by the AIU community.
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/courses" className="group inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3.5 text-sm font-semibold text-primary-foreground shadow-lift transition hover:opacity-90">
              Browse Courses <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
            </Link>
            <Link to="/events" className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-6 py-3.5 text-sm font-semibold text-ink transition hover:border-ink/40">
              Events
            </Link>
            <Link to="/marketplace" className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-6 py-3.5 text-sm font-semibold text-ink transition hover:border-ink/40">
              Student Marketplace
            </Link>
          </div>
        </div>

        <div className="relative lg:col-span-5">
          <div className="relative aspect-[4/5] overflow-hidden rounded-3xl shadow-lift">
            <img src={heroImg} alt="AIU students collaborating on campus" width={1600} height={1100} className="h-full w-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-primary/40 via-transparent to-transparent" />
          </div>
          <div className="absolute -left-6 bottom-8 hidden rounded-2xl border border-border bg-card p-4 shadow-lift sm:block">
            <div className="flex items-center gap-3">
              <div className="flex -space-x-2">
                {["AR", "DK", "MT"].map((i) => (
                  <span key={i} className="grid h-9 w-9 place-items-center rounded-full border-2 border-card bg-gradient-gold text-xs font-semibold text-gold-foreground">{i}</span>
                ))}
              </div>
              <div>
                <p className="text-xs font-semibold text-ink">3,200+ students</p>
                <p className="text-[11px] text-muted-foreground">already connected</p>
              </div>
            </div>
          </div>
          <div className="absolute -right-4 top-10 hidden rounded-2xl border border-border bg-card px-4 py-3 shadow-lift md:block">
            <p className="text-[11px] uppercase tracking-wider text-muted-foreground">This week</p>
            <p className="font-display text-lg font-semibold text-ink">24 events</p>
          </div>
        </div>
      </div>

      <div className="pointer-events-none absolute -top-32 right-0 h-96 w-96 rounded-full bg-gold/20 blur-3xl" />
    </section>
  );
}

function Marquee() {
  const content = (
    <div className="flex flex-col items-center py-12 px-6 text-center lg:py-20">
      <div className="flex items-center gap-4 mb-6">
        <span className="grid h-12 w-12 place-items-center rounded-2xl bg-gold text-gold-foreground font-display text-2xl font-bold">A</span>
        <h2 className="font-display text-4xl font-semibold text-ink">AIU Connect</h2>
      </div>
      <p className="max-w-2xl text-lg text-muted-foreground leading-relaxed">
        The official community platform of Albukhary International University. 
        Learn together, build together, create together.
      </p>
      
      <div className="mt-12 grid grid-cols-2 gap-x-16 gap-y-10 text-left sm:grid-cols-2 md:grid-cols-2 lg:flex lg:gap-24">
        <div>
          <h4 className="font-display text-sm font-semibold uppercase tracking-wider text-gold">EXPLORE</h4>
          <ul className="mt-4 space-y-2 text-sm text-muted-foreground font-medium">
            <li className="hover:text-ink transition-colors cursor-pointer">Courses</li>
            <li className="hover:text-ink transition-colors cursor-pointer">Events</li>
            <li className="hover:text-ink transition-colors cursor-pointer">Marketplace</li>
            <li className="hover:text-ink transition-colors cursor-pointer">Student profiles</li>
          </ul>
        </div>
        <div>
          <h4 className="font-display text-sm font-semibold uppercase tracking-wider text-gold">UNIVERSITY</h4>
          <ul className="mt-4 space-y-2 text-sm text-muted-foreground font-medium">
            <li className="hover:text-ink transition-colors cursor-pointer">About AIU</li>
            <li className="hover:text-ink transition-colors cursor-pointer">Admissions</li>
            <li className="hover:text-ink transition-colors cursor-pointer">Contact</li>
            <li className="hover:text-ink transition-colors cursor-pointer">Help center</li>
          </ul>
        </div>
      </div>
    </div>
  );

  return (
    <div className="border-y border-border bg-card/30 overflow-hidden">
      <div className="mx-auto max-w-7xl px-5 lg:px-8">
        {content}
      </div>
    </div>
  );
}

function Stats() {
  return (
    <section className="mx-auto max-w-7xl px-5 py-16 lg:px-8 lg:py-24">
      <div className="grid grid-cols-2 gap-px overflow-hidden rounded-3xl border border-border bg-border lg:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="bg-card px-6 py-10 text-center">
            <p className="font-display text-4xl font-semibold text-ink lg:text-5xl">{s.value}</p>
            <p className="mt-2 text-xs uppercase tracking-[0.18em] text-muted-foreground">{s.label}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

function Announcements() {
  return (
    <section className="mx-auto max-w-7xl px-5 lg:px-8">
      <SectionHeading eyebrow="Featured" title="Announcements you shouldn't miss" />
      <div className="grid gap-4 md:grid-cols-3">
        {announcements.map((a, i) => (
          <article key={i} className="group relative overflow-hidden rounded-2xl border border-border bg-card p-6 transition hover:shadow-lift">
            <span className="inline-block rounded-full bg-gold/15 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-ink">{a.tag}</span>
            <h3 className="mt-4 font-display text-xl font-semibold leading-snug text-ink">{a.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{a.excerpt}</p>
            <div className="mt-6 inline-flex items-center gap-1.5 text-sm font-medium text-ink">
              Read more <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

function FeaturedCourses() {
  return (
    <section className="mx-auto max-w-7xl px-5 pt-20 lg:px-8">
      <div className="flex items-end justify-between gap-4">
        <SectionHeading eyebrow="Courses" title="Learn from your fellow students" noMargin />
        <Link to="/courses" className="hidden shrink-0 text-sm font-semibold text-ink underline-offset-4 hover:underline sm:inline">View all →</Link>
      </div>
      <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {courses.slice(0, 3).map((c) => <CourseCard key={c.title} c={c} />)}
      </div>
    </section>
  );
}

export function CourseCard({ c }: { c: typeof courses[number] }) {
  return (
    <article className="group flex flex-col rounded-3xl border border-border bg-card p-6 transition hover:-translate-y-0.5 hover:shadow-lift">
      <div className="flex items-center justify-between">
        <span className="rounded-full bg-muted px-3 py-1 text-[11px] font-medium text-muted-foreground">{c.category}</span>
        <span className="flex items-center gap-1 text-xs font-medium text-ink">
          <Star className="h-3.5 w-3.5 fill-gold text-gold" /> {c.rating} <span className="text-muted-foreground">({c.reviews})</span>
        </span>
      </div>
      <h3 className="mt-4 font-display text-xl font-semibold leading-snug text-ink">{c.title}</h3>
      <p className="mt-2 text-sm text-muted-foreground line-clamp-2">{c.description}</p>
      <p className="mt-3 text-xs text-muted-foreground">{c.duration}</p>
      <div className="mt-6 flex items-center justify-between border-t border-border pt-4">
        <div className="flex items-center gap-2.5">
          <span className="grid h-9 w-9 place-items-center rounded-full bg-gradient-gold text-xs font-semibold text-gold-foreground">{c.avatar}</span>
          <div>
            <p className="text-xs font-semibold text-ink">{c.instructor}</p>
            <p className="text-[11px] text-muted-foreground">Student instructor</p>
          </div>
        </div>
        <p className="font-display text-lg font-semibold text-ink">{c.price}</p>
      </div>
    </article>
  );
}

function UpcomingEvents() {
  return (
    <section className="mx-auto max-w-7xl px-5 pt-20 lg:px-8">
      <div className="flex items-end justify-between gap-4">
        <SectionHeading eyebrow="What's on" title="Upcoming on campus" noMargin />
        <Link to="/events" className="hidden shrink-0 text-sm font-semibold text-ink underline-offset-4 hover:underline sm:inline">All events →</Link>
      </div>
      <div className="mt-10 grid gap-4 md:grid-cols-2">
        {events.slice(0, 4).map((e) => (
          <article key={e.title} className="flex items-center gap-5 rounded-2xl border border-border bg-card p-5 transition hover:shadow-soft">
            <div className="grid h-20 w-20 shrink-0 place-items-center rounded-xl bg-primary text-primary-foreground">
              <p className="font-display text-xs font-semibold tracking-wider">{e.date.split(" ")[0]}</p>
              <p className="font-display text-2xl font-bold leading-none">{e.date.split(" ")[1]}</p>
            </div>
            <div className="min-w-0 flex-1">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-gold">{e.tag}</span>
              <h3 className="mt-0.5 font-display text-lg font-semibold leading-snug text-ink truncate">{e.title}</h3>
              <p className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">
                <MapPin className="h-3 w-3" /> {e.location} · {e.time}
              </p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

function CTABand() {
  return (
    <section className="mx-auto mt-24 max-w-7xl px-5 lg:px-8">
      <div className="relative overflow-hidden rounded-3xl bg-gradient-hero px-8 py-16 text-primary-foreground lg:px-16 lg:py-20">
        <div className="absolute -right-20 -top-20 h-72 w-72 rounded-full bg-gold/30 blur-3xl" />
        <div className="relative grid gap-10 lg:grid-cols-2 lg:items-center">
          <div>
            <h2 className="font-display text-4xl font-semibold leading-tight text-balance lg:text-5xl">
              Got a skill, course, or creation? <em className="italic text-gold">Share it.</em>
            </h2>
            <p className="mt-4 max-w-md text-primary-foreground/70">
              Start earning, build your portfolio, and grow your reputation across the AIU community.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 lg:justify-end">
            <Link to="/courses" className="inline-flex items-center gap-2 rounded-full bg-gold px-6 py-3.5 text-sm font-semibold text-gold-foreground transition hover:opacity-90">
              <GraduationCap className="h-4 w-4" /> Post a Course
            </Link>
            <Link to="/marketplace" className="inline-flex items-center gap-2 rounded-full border border-primary-foreground/20 bg-primary-foreground/5 px-6 py-3.5 text-sm font-semibold text-primary-foreground backdrop-blur transition hover:bg-primary-foreground/10">
              <Palette className="h-4 w-4" /> List Artwork
            </Link>
            <Link to="/events" className="inline-flex items-center gap-2 rounded-full border border-primary-foreground/20 bg-primary-foreground/5 px-6 py-3.5 text-sm font-semibold text-primary-foreground backdrop-blur transition hover:bg-primary-foreground/10">
              <Calendar className="h-4 w-4" /> See Events
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

export function SectionHeading({ eyebrow, title, noMargin }: { eyebrow: string; title: string; noMargin?: boolean }) {
  return (
    <div className={noMargin ? "" : "mb-10"}>
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold">{eyebrow}</p>
      <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight text-ink lg:text-4xl text-balance">{title}</h2>
    </div>
  );
}
