"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/", label: "Families" },
  { href: "/stock", label: "Stock" },
  { href: "/distribution", label: "Distribution day" },
  { href: "/report", label: "Monthly report" },
] as const;

export default function DeskNav() {
  const pathname = usePathname();

  return (
    <nav className="desk-nav" aria-label="Main navigation">
      {LINKS.map((link) => {
        const active = pathname === link.href;
        return (
          <Link
            key={link.href}
            className={`desk-nav-link${active ? " active" : ""}`}
            href={link.href}
            aria-current={active ? "page" : undefined}
          >
            {link.label}
          </Link>
        );
      })}
    </nav>
  );
}
