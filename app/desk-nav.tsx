import Link from "next/link";

export default function DeskNav() {
  return (
    <nav className="desk-nav" aria-label="Main navigation">
      <Link className="desk-nav-link" href="/">
        Families &amp; stock
      </Link>
      <Link className="desk-nav-link" href="/distribution">
        Distribution day
      </Link>
      <Link className="desk-nav-link" href="/report">
        Monthly report
      </Link>
    </nav>
  );
}
