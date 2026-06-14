import { Link, useRouterState } from "@tanstack/react-router";
import { useState } from "react";
import { Menu, X } from "lucide-react";

const links = [
  { to: "/", label: "Home" },
  { to: "/work", label: "Work" },
  { to: "/about", label: "About" },
];

export function SiteHeader() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const [open, setOpen] = useState(false);

  return (
    <nav className="sticky top-0 z-50 backdrop-blur-xl bg-background/85 border-b border-border">
      <div className="flex justify-between items-center px-6 md:px-10 py-4">
        <Link to="/" className="text-lg font-black italic text-accent tracking-wider bouncy inline-block">
          SR.
        </Link>
        <ul className="hidden md:flex gap-8 list-none">
          {links.map((l) => (
            <li key={l.to}>
              <Link
                to={l.to}
                className={`text-xs uppercase tracking-[0.1em] transition-colors ${
                  pathname === l.to ? "text-accent" : "text-muted-foreground hover:text-accent"
                }`}
              >
                {l.label}
              </Link>
            </li>
          ))}
        </ul>
        <div className="flex items-center gap-3">
          <Link
            to="/book"
            className="bouncy bg-accent text-accent-foreground font-bold text-xs uppercase tracking-[0.1em] px-5 py-2.5 rounded-sm hover:opacity-90"
          >
            Book Now
          </Link>
          <button
            className="md:hidden text-foreground"
            onClick={() => setOpen(!open)}
            aria-label="Menu"
          >
            {open ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>
      {open && (
        <div className="md:hidden border-t border-border bg-background animate-fade-up">
          <ul className="flex flex-col p-4 gap-1">
            {links.map((l) => (
              <li key={l.to}>
                <Link
                  to={l.to}
                  onClick={() => setOpen(false)}
                  className="block px-3 py-3 text-sm uppercase tracking-wider text-muted-foreground hover:text-accent hover:bg-surface rounded-sm"
                >
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </nav>
  );
}

export function SiteFooter() {
  return (
    <footer className="relative z-10 px-6 md:px-10 py-7 flex flex-col md:flex-row justify-between items-center gap-2 border-t border-border">
      <p className="text-xs text-muted-foreground">
        © {new Date().getFullYear()} <span className="font-black italic text-accent">Sohanur Rahman</span>. All rights reserved.
      </p>
      <p className="text-xs text-muted-foreground">Crafted with motion & meaning.</p>
    </footer>
  );
}
