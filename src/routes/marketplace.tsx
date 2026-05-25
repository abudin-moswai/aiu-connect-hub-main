import { createFileRoute } from "@tanstack/react-router";
import { Heart, Phone, X } from "lucide-react";
import { useEffect, useState } from "react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { artworks } from "@/lib/mock-data";
import { SectionHeading } from "./index";
import { PostProductDialog, type NewProduct } from "@/components/post-product-dialog";
import { ProductSocial } from "@/components/product-social";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth-context";

export const Route = createFileRoute("/marketplace")({
  head: () => ({
    meta: [
      { title: "Student Marketplace — AIU Connect" },
      { name: "description", content: "Discover paintings, photography, digital art, NFTs and handcrafted work made by Albukhary International University students." },
      { property: "og:title", content: "Student Marketplace — AIU Connect" },
      { property: "og:description", content: "Creative work made by AIU students, available to support and collect." },
    ],
  }),
  component: MarketplacePage,
});

const tabs = ["All", "Paintings", "Digital", "Photography", "NFTs", "Handcraft"];

type DbProduct = NewProduct & { id: string; user_id: string };

function MarketplacePage() {
  const { user } = useAuth();
  const [tab, setTab] = useState("All");
  const [liked, setLiked] = useState<Set<string>>(new Set());
  const [userProducts, setUserProducts] = useState<DbProduct[]>([]);
  const toggle = (t: string) => setLiked((s) => { const n = new Set(s); n.has(t) ? n.delete(t) : n.add(t); return n; });

  useEffect(() => {
    let active = true;
    (async () => {
      const { data, error } = await supabase.from("products").select("*").order("created_at", { ascending: false });
      if (!active || error || !data) return;
      setUserProducts(data.map((r: any) => ({
        id: r.id,
        user_id: r.user_id,
        title: r.title,
        artist: r.artist,
        price: r.price,
        medium: r.medium,
        description: r.description,
        contact: r.contact,
        image: r.image ?? "",
      })));
    })();
    return () => { active = false; };
  }, []);

  const handleCreate = async (p: NewProduct) => {
    if (!user) return;
    const { data, error } = await supabase
      .from("products")
      .insert({
        user_id: user.id,
        title: p.title,
        artist: p.artist,
        price: p.price,
        medium: p.medium,
        description: p.description,
        contact: p.contact,
        image: p.image || null,
      })
      .select()
      .single();
    if (!error && data) setUserProducts((prev) => [{ ...p, id: data.id, user_id: data.user_id }, ...prev]);
    else if (error) alert(error.message);
  };

  const handleRemove = async (id: string) => {
    await supabase.from("products").delete().eq("id", id);
    setUserProducts((prev) => prev.filter((x) => x.id !== id));
  };

  const filteredUser = userProducts.filter((p) => tab === "All" || p.medium === tab);
  const filteredArt = artworks.filter((a) => tab === "All" || a.medium.toLowerCase().includes(tab.toLowerCase()));

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <section className="mx-auto max-w-7xl px-5 pt-12 lg:px-8 lg:pt-20">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <SectionHeading eyebrow="Student marketplace" title="Creative work, made on campus" noMargin />
            <p className="mt-3 max-w-xl text-muted-foreground">Paintings, photography, NFTs, handcrafted goods and design services — all by AIU students.</p>
          </div>
          <PostProductDialog onCreate={handleCreate} />
        </div>

        <div className="mt-8 flex flex-wrap gap-2">
          {tabs.map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`rounded-full border px-4 py-2 text-xs font-medium transition ${
                tab === t ? "border-ink bg-ink text-background" : "border-border bg-card text-muted-foreground hover:border-ink/40 hover:text-ink"
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 pb-20 pt-10 lg:px-8">
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filteredUser.map((p) => {
            const canRemove = user?.id === p.user_id;
            return (
              <article key={p.id} className="group overflow-hidden rounded-3xl border border-border bg-card transition hover:-translate-y-0.5 hover:shadow-lift">
                <div className="relative aspect-[4/5] overflow-hidden bg-muted">
                  {p.image ? (
                    <img src={p.image} alt={p.title} className="h-full w-full object-cover" />
                  ) : (
                    <div className="grid h-full w-full place-items-center text-muted-foreground">No photo</div>
                  )}
                  {canRemove && (
                    <button
                      onClick={() => handleRemove(p.id)}
                      className="absolute right-4 top-4 grid h-10 w-10 place-items-center rounded-full bg-background/90 backdrop-blur transition hover:scale-110"
                      aria-label="Remove"
                    >
                      <X className="h-4 w-4 text-ink" />
                    </button>
                  )}
                  <p className="absolute bottom-4 left-4 rounded-full bg-background/90 px-3 py-1 text-[11px] font-medium text-ink backdrop-blur">{p.medium}</p>
                </div>
                <div className="flex items-start justify-between gap-3 p-5">
                  <div className="min-w-0">
                    <h3 className="font-display text-lg font-semibold text-ink truncate">{p.title}</h3>
                    <p className="mt-0.5 text-xs text-muted-foreground">by {p.artist}</p>
                    {p.description && <p className="mt-2 text-xs text-muted-foreground line-clamp-2">{p.description}</p>}
                  </div>
                  <p className="font-display text-base font-semibold text-ink whitespace-nowrap">{p.price}</p>
                </div>
                <div className="flex items-center gap-2 border-t border-border p-4">
                  <a href={`tel:${p.contact}`} className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-full bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground hover:opacity-90">
                    <Phone className="h-3.5 w-3.5" /> {p.contact}
                  </a>
                </div>
                <ProductSocial productId={p.id} />
              </article>
            );
          })}

          {filteredArt.map((a) => (
            <article key={a.title} className="group overflow-hidden rounded-3xl border border-border bg-card transition hover:-translate-y-0.5 hover:shadow-lift">
              <div
                className="relative aspect-[4/5] overflow-hidden"
                style={{
                  background: `radial-gradient(circle at 30% 30%, oklch(0.78 0.14 ${a.hue}) 0%, oklch(0.45 0.18 ${a.hue + 30}) 60%, oklch(0.22 0.08 ${a.hue + 60}) 100%)`,
                }}
              >
                <div className="absolute inset-0 grain mix-blend-overlay opacity-40" />
                <button
                  onClick={() => toggle(a.title)}
                  className="absolute right-4 top-4 grid h-10 w-10 place-items-center rounded-full bg-background/90 backdrop-blur transition hover:scale-110"
                  aria-label="Save"
                >
                  <Heart className={`h-4 w-4 ${liked.has(a.title) ? "fill-destructive text-destructive" : "text-ink"}`} />
                </button>
                <p className="absolute bottom-4 left-4 rounded-full bg-background/90 px-3 py-1 text-[11px] font-medium text-ink backdrop-blur">{a.medium}</p>
              </div>
              <div className="flex items-start justify-between gap-3 p-5">
                <div className="min-w-0">
                  <h3 className="font-display text-lg font-semibold text-ink truncate">{a.title}</h3>
                  <p className="mt-0.5 text-xs text-muted-foreground">by {a.artist}</p>
                </div>
                <p className="font-display text-base font-semibold text-ink whitespace-nowrap">{a.price}</p>
              </div>
              <div className="flex items-center gap-2 border-t border-border p-4">
                <button className="flex-1 rounded-full bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground hover:opacity-90">Buy now</button>
                <button className="flex-1 rounded-full border border-border px-4 py-2 text-xs font-semibold text-ink hover:border-ink/40">Message</button>
              </div>
            </article>
          ))}
        </div>
      </section>

      <SiteFooter />
    </div>
  );
}
