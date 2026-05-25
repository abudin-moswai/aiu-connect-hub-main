import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Mail, MessageCircle, MapPin, Send, Check } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { SectionHeading } from "./index";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Contact Us — AIU Connect" },
      { name: "description", content: "Reach the InnoHUB team behind AIU Connect — WhatsApp, email, and a direct message form." },
      { property: "og:title", content: "Contact Us — AIU Connect" },
      { property: "og:description", content: "Get in touch with the InnoHUB team." },
    ],
  }),
  component: ContactPage,
});

const team = [
  { name: "Abeddin Mosawi", role: "Lead Developer / Main Developer", lead: true },
  { name: "Zaw Min Thue", role: "Team Member" },
  { name: "Wayan", role: "Team Member" },
  { name: "Soe Htet Myat", role: "Team Member" },
  { name: "Rajib Kamat", role: "Team Member" },
];

const WHATSAPP = "+601170124629";
const WHATSAPP_DIGITS = "601170124629";
const EMAIL = "support@innohub.com";

function ContactPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!name.trim() || name.length > 100) return setError("Please enter your name.");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 255) return setError("Enter a valid email.");
    if (!message.trim() || message.length > 1000) return setError("Write a short message (under 1000 chars).");

    const body = encodeURIComponent(`From: ${name} <${email}>\n\n${message}`);
    const subject = encodeURIComponent(`AIU Connect — message from ${name}`);
    window.location.href = `mailto:${EMAIL}?subject=${subject}&body=${body}`;
    setSent(true);
  };

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <section className="mx-auto max-w-7xl px-5 pt-12 lg:px-8 lg:pt-20">
        <SectionHeading eyebrow="Contact us" title="Built by the InnoHUB Team" />
        <p className="max-w-2xl text-muted-foreground">
          AIU Connect was built by the <span className="font-semibold text-ink">InnoHUB Team</span> to help students explore courses,
          events, and marketplace opportunities in one place. Reach out anytime — we'd love to hear from you.
        </p>
      </section>

      <section className="mx-auto max-w-7xl px-5 pb-20 pt-12 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-2">
          {/* Left column */}
          <div className="space-y-8">
            {/* Team */}
            <div className="rounded-3xl border border-border bg-card p-7">
              <h3 className="font-display text-xl font-semibold text-ink">Team members</h3>
              <ul className="mt-5 space-y-3">
                {team.map((m) => (
                  <li key={m.name} className="flex items-center gap-4">
                    <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-full text-sm font-semibold ${m.lead ? "bg-gradient-gold text-gold-foreground" : "bg-muted text-ink"}`}>
                      {m.name.split(" ").map((p) => p[0]).slice(0, 2).join("")}
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-ink">{m.name}</p>
                      <p className="text-xs text-muted-foreground">{m.role}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            {/* Contact channels */}
            <div className="rounded-3xl border border-border bg-card p-7">
              <h3 className="font-display text-xl font-semibold text-ink">Get in touch</h3>
              <div className="mt-5 space-y-3">
                <a
                  href={`https://wa.me/${WHATSAPP_DIGITS}`}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="flex items-center gap-4 rounded-2xl border border-border bg-background p-4 transition hover:border-ink/40"
                >
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-primary/10 text-primary"><MessageCircle className="h-5 w-5" /></span>
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">WhatsApp</p>
                    <p className="text-sm font-semibold text-ink">{WHATSAPP}</p>
                  </div>
                </a>
                <a
                  href={`mailto:${EMAIL}`}
                  className="flex items-center gap-4 rounded-2xl border border-border bg-background p-4 transition hover:border-ink/40"
                >
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-gold/15 text-gold"><Mail className="h-5 w-5" /></span>
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Email</p>
                    <p className="text-sm font-semibold text-ink">{EMAIL}</p>
                  </div>
                </a>
                <div className="flex items-center gap-4 rounded-2xl border border-border bg-background p-4">
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-muted text-ink"><MapPin className="h-5 w-5" /></span>
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Location</p>
                    <p className="text-sm font-semibold text-ink">Malaysia</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right: form */}
          <form onSubmit={submit} className="rounded-3xl border border-border bg-card p-7">
            <h3 className="font-display text-xl font-semibold text-ink">Send us a message</h3>
            <p className="mt-1 text-sm text-muted-foreground">We'll reply via email as soon as we can.</p>

            <div className="mt-6 space-y-4">
              <label className="block">
                <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted-foreground">Your name</span>
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  maxLength={100}
                  placeholder="Aisha Rahman"
                  className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm text-ink focus:border-ink/40 focus:outline-none"
                />
              </label>
              <label className="block">
                <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted-foreground">Email</span>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  maxLength={255}
                  placeholder="you@example.com"
                  className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm text-ink focus:border-ink/40 focus:outline-none"
                />
              </label>
              <label className="block">
                <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted-foreground">Message</span>
                <textarea
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  maxLength={1000}
                  rows={6}
                  placeholder="Tell us how we can help…"
                  className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm text-ink focus:border-ink/40 focus:outline-none"
                />
                <p className="mt-1 text-[11px] text-muted-foreground">{message.length}/1000</p>
              </label>

              {error && <p className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">{error}</p>}
              {sent && (
                <p className="flex items-center gap-2 rounded-lg border border-primary/30 bg-primary/10 px-3 py-2 text-sm text-ink">
                  <Check className="h-4 w-4 text-primary" /> Opening your email app… thanks for reaching out!
                </p>
              )}

              <button
                type="submit"
                className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground shadow-lift transition hover:opacity-90"
              >
                <Send className="h-4 w-4" /> Send Message
              </button>
            </div>
          </form>
        </div>
      </section>

      <SiteFooter />
    </div>
  );
}
