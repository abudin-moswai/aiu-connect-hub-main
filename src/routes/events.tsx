import { createFileRoute } from "@tanstack/react-router";
import { MapPin, Bell, Phone, X, ChevronRight, Eye } from "lucide-react";
import { useEffect, useState } from "react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { events as seedEvents } from "@/lib/mock-data";
import { SectionHeading } from "./index";
import { PostEventDialog, type NewEvent } from "@/components/post-event-dialog";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth-context";

export const Route = createFileRoute("/events")({
  head: () => ({
    meta: [
      { title: "Events & Announcements — AIU Connect" },
      { name: "description", content: "Campus events, scholarships, workshops, competitions and important deadlines at Albukhary International University." },
      { property: "og:title", content: "Events & Announcements — AIU Connect" },
      { property: "og:description", content: "Everything happening at AIU, in one calendar." },
    ],
  }),
  component: EventsPage,
});

type DbEvent = NewEvent & { id: string; user_id: string };

function EventsPage() {
  const { user } = useAuth();
  const [userEvents, setUserEvents] = useState<DbEvent[]>([]);
  const [selectedEvent, setSelectedEvent] = useState<DbEvent | null>(null);
  const [lightboxImage, setLightboxImage] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    (async () => {
      const { data, error } = await supabase.from("events").select("*").order("created_at", { ascending: false });
      if (!active || error || !data) return;
      setUserEvents(
        data.map((r: any) => ({
          id: r.id,
          user_id: r.user_id,
          title: r.title,
          date: r.date,
          rawDate: r.raw_date ?? "",
          time: r.time,
          location: r.location,
          tag: r.tag,
          description: r.description,
          contact: r.contact,
          image: r.image ?? "",
        })),
      );
    })();
    return () => { active = false; };
  }, []);

  const handleCreate = async (e: NewEvent) => {
    if (!user) return;
    const { data, error } = await supabase
      .from("events")
      .insert({
        user_id: user.id,
        title: e.title,
        date: e.date,
        raw_date: e.rawDate,
        time: e.time,
        location: e.location,
        tag: e.tag,
        description: e.description,
        contact: e.contact,
        image: e.image || null,
      })
      .select()
      .single();
    if (!error && data) setUserEvents((prev) => [{ ...e, id: data.id, user_id: data.user_id }, ...prev]);
    else if (error) alert(error.message);
  };

  const handleRemove = async (id: string) => {
    await supabase.from("events").delete().eq("id", id);
    setUserEvents((prev) => prev.filter((x) => x.id !== id));
  };

  const all = [
    ...userEvents,
    ...seedEvents.map((e) => ({ ...e, description: "", contact: "", image: "", rawDate: "", id: "", user_id: "" })),
  ];
  const next = all[0];

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <section className="mx-auto max-w-7xl px-5 pt-12 lg:px-8 lg:pt-20">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <SectionHeading eyebrow="Campus calendar" title="What's happening at AIU" noMargin />
            <p className="mt-3 max-w-xl text-muted-foreground">Events, scholarships, workshops and deadlines — published by the university and student clubs.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <PostEventDialog onCreate={handleCreate} />
            <button className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-5 py-3 text-sm font-semibold text-ink hover:border-ink/40">
              <Bell className="h-4 w-4" /> Notify me
            </button>
          </div>
        </div>

        <div className="mt-10 grid gap-6 lg:grid-cols-3">
          <div className="relative overflow-hidden rounded-3xl bg-gradient-hero p-8 text-primary-foreground lg:col-span-1">
            <div className="absolute -right-12 -top-12 h-48 w-48 rounded-full bg-gold/30 blur-3xl" />
            <p className="text-[11px] font-semibold uppercase tracking-wider text-gold">Next up</p>
            <h3 className="mt-3 font-display text-3xl font-semibold leading-tight">{next?.title}</h3>
            <p className="mt-3 text-sm text-primary-foreground/70">{next?.date} · {next?.time}</p>
            <p className="mt-1 flex items-center gap-1.5 text-sm text-primary-foreground/70"><MapPin className="h-3.5 w-3.5" /> {next?.location}</p>
            {("seats" in (next ?? {})) && (
              <p className="mt-4 text-xs text-primary-foreground/60">{(next as { seats?: string })?.seats}</p>
            )}
          </div>

          <div className="lg:col-span-2 space-y-3">
            {all.map((e, i) => {
              const isUser = !!(e as DbEvent).id;
              const canRemove = isUser && user?.id === (e as DbEvent).user_id;
              const evt = e as DbEvent;
              return (
                <article
                  key={`${e.title}-${i}`}
                  className="overflow-hidden rounded-2xl border border-border bg-card transition hover:shadow-soft cursor-pointer"
                  onClick={() => isUser && setSelectedEvent(evt)}
                >
                  {isUser && evt.image && (
                    <div className="relative group" onClick={(ev) => { ev.stopPropagation(); setLightboxImage(evt.image || null); }}>
                      <img src={evt.image} alt={e.title} className="h-44 w-full object-cover transition group-hover:brightness-95" />
                      <div className="absolute inset-0 hidden group-hover:grid place-items-center bg-black/20">
                        <Eye className="h-6 w-6 text-white drop-shadow" />
                      </div>
                    </div>
                  )}
                  <div className="flex items-center gap-5 p-5">
                    <div className="grid h-20 w-20 shrink-0 place-items-center rounded-xl border border-border bg-muted">
                      <p className="font-display text-[10px] font-semibold tracking-wider text-muted-foreground">{e.date.split(" ")[0]}</p>
                      <p className="font-display text-2xl font-bold leading-none text-ink">{e.date.split(" ")[1]}</p>
                    </div>
                    <div className="min-w-0 flex-1">
                      <span className="text-[10px] font-semibold uppercase tracking-wider text-gold">{e.tag}</span>
                      <h3 className="mt-0.5 font-display text-lg font-semibold leading-snug text-ink">{e.title}</h3>
                      <p className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">
                        <MapPin className="h-3 w-3" /> {e.location} · {e.time}
                      </p>
                      {isUser && evt.description && (
                        <p className="mt-2 text-sm text-muted-foreground line-clamp-2">{evt.description}</p>
                      )}
                      {isUser && evt.contact && (
                        <a href={`tel:${evt.contact}`} onClick={(ev) => ev.stopPropagation()} className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium text-ink hover:underline">
                          <Phone className="h-3 w-3" /> {evt.contact}
                        </a>
                      )}
                    </div>
                    {canRemove ? (
                      <button
                        onClick={(ev) => { ev.stopPropagation(); handleRemove(evt.id); }}
                        className="hidden shrink-0 rounded-full border border-border px-3 py-2 text-xs font-semibold text-muted-foreground hover:border-destructive/40 hover:text-destructive sm:inline-flex sm:items-center sm:gap-1"
                      >
                        <X className="h-3 w-3" /> Remove
                      </button>
                    ) : (
                      <button
                        onClick={(ev) => { ev.stopPropagation(); if (isUser) setSelectedEvent(evt); }}
                        className="hidden shrink-0 rounded-full border border-border px-4 py-2 text-xs font-semibold text-ink hover:border-ink/40 sm:inline-flex sm:items-center sm:gap-1"
                      >
                        Details <ChevronRight className="h-3 w-3" />
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Event Detail Dialog */}
      {selectedEvent && (
        <div className="fixed inset-0 z-50 flex items-end justify-center overflow-y-auto bg-ink/60 p-0 backdrop-blur-sm sm:items-center sm:p-6" onClick={() => setSelectedEvent(null)}>
          <div className="relative w-full max-w-lg rounded-t-3xl border border-border bg-card shadow-lift sm:rounded-3xl" onClick={(e) => e.stopPropagation()}>
            <button onClick={() => setSelectedEvent(null)} className="absolute right-4 top-4 grid h-9 w-9 place-items-center rounded-full border border-border bg-card text-muted-foreground hover:text-ink z-10" aria-label="Close">
              <X className="h-4 w-4" />
            </button>
            {selectedEvent.image && (
              <div className="relative" onClick={() => setLightboxImage(selectedEvent.image || null)}>
                <img src={selectedEvent.image} alt={selectedEvent.title} className="h-56 w-full object-cover rounded-t-3xl cursor-zoom-in" />
                <div className="absolute bottom-3 right-3 rounded-full bg-black/50 px-2 py-1 text-[10px] text-white backdrop-blur">Click to enlarge</div>
              </div>
            )}
            <div className="p-6 sm:p-8">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-gold">{selectedEvent.tag}</span>
              <h2 className="mt-1 font-display text-2xl font-semibold text-ink">{selectedEvent.title}</h2>
              <div className="mt-3 flex flex-wrap gap-3 text-sm text-muted-foreground">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-muted px-3 py-1 text-xs">
                  <MapPin className="h-3 w-3" /> {selectedEvent.location}
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-muted px-3 py-1 text-xs">
                  {selectedEvent.date} · {selectedEvent.time}
                </span>
              </div>
              <div className="mt-5 space-y-4">
                <div>
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Description</h4>
                  <p className="mt-1.5 whitespace-pre-wrap text-sm leading-relaxed text-ink">{selectedEvent.description}</p>
                </div>
                {selectedEvent.contact && (
                  <div>
                    <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Contact</h4>
                    <a href={`tel:${selectedEvent.contact}`} className="mt-1.5 inline-flex items-center gap-1.5 text-sm font-medium text-ink hover:underline">
                      <Phone className="h-3.5 w-3.5" /> {selectedEvent.contact}
                    </a>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Image Lightbox */}
      {lightboxImage && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/90 p-4 backdrop-blur-sm" onClick={() => setLightboxImage(null)}>
          <button onClick={() => setLightboxImage(null)} className="absolute right-5 top-5 grid h-10 w-10 place-items-center rounded-full bg-white/10 text-white hover:bg-white/20" aria-label="Close">
            <X className="h-5 w-5" />
          </button>
          <img src={lightboxImage} alt="Enlarged view" className="max-h-[90vh] max-w-[90vw] rounded-xl object-contain shadow-2xl" onClick={(e) => e.stopPropagation()} />
        </div>
      )}

      <SiteFooter />
    </div>
  );
}
