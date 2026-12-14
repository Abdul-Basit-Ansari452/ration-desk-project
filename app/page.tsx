import FamiliesPanel from "./families-panel";

export default function Home() {
  return (
    <main>
      <h1>Ration Desk</h1>
      <p className="intro">
        Register families, check eligibility, and keep the desk register up to date.
      </p>
      <FamiliesPanel />
    </main>
  );
}
