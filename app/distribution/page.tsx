"use client";

import DeskNav from "../desk-nav";
import DistributionPanel from "../distribution-panel";
import { useDesk } from "../use-desk";

export default function DistributionPage() {
  const { desk, loaded, save } = useDesk();

  return (
    <main className="desk-page">
      <DeskNav />
      <header className="page-header">
        <p className="page-kicker">Welfare desk</p>
        <h1>Distribution day</h1>
        <p className="intro">
          Give ration to eligible families, record slips, and keep distribution history.
        </p>
      </header>
      <div className="desk-grid">
        <DistributionPanel desk={desk} loaded={loaded} onSaved={save} />
      </div>
    </main>
  );
}
