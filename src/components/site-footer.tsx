export function SiteFooter() {
  return (
    <footer className="mt-24 border-t border-border bg-primary text-primary-foreground">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-16 lg:grid-cols-4 lg:px-8">
        <div className="lg:col-span-2">
          <div className="flex items-center gap-2.5">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-gold text-gold-foreground font-display text-lg font-bold">A</span>
            <span className="font-display text-xl font-semibold">AIU Connect</span>
          </div>
          <p className="mt-4 max-w-md text-sm text-primary-foreground/70">
            The official community platform of Albukhary International University. Learn together, build together, create together.
          </p>
        </div>
        <div>
          <h4 className="font-display text-sm font-semibold uppercase tracking-wider text-primary-foreground/80">Explore</h4>
          <ul className="mt-4 space-y-2 text-sm text-primary-foreground/70">
            <li>Courses</li><li>Events</li><li>Marketplace</li><li>Student profiles</li>
          </ul>
        </div>
        <div>
          <h4 className="font-display text-sm font-semibold uppercase tracking-wider text-primary-foreground/80">University</h4>
          <ul className="mt-4 space-y-2 text-sm text-primary-foreground/70">
            <li>About AIU</li><li>Admissions</li><li>Contact</li><li>Help center</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-primary-foreground/10">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-2 px-5 py-6 text-xs text-primary-foreground/60 sm:flex-row sm:items-center lg:px-8">
          <p>© {new Date().getFullYear()} Albukhary International University. All rights reserved.</p>
          <p>Built with care for AIU students.</p>
        </div>
      </div>
    </footer>
  );
}
