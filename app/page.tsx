import DeskApp from "./desk-app";
import DeskNav from "./desk-nav";

export default function Home() {
  return (
    <main className="desk-page">
      <DeskNav />
      <header className="page-header">
        <p className="page-kicker">Welfare desk</p>
        <h1>Families</h1>
        <p className="intro">
          Register families, confirm eligibility, and keep the family register up to date.
        </p>
      </header>
      <DeskApp />
    </main>
  );
}
