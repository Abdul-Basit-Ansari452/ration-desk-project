"use client";

import DeskNav from "../desk-nav";
import DistributionPanel from "../distribution-panel";
import { useDesk } from "../use-desk";

export default function DistributionPage() {
  const { desk, loaded, save } = useDesk();

  return (
    <main>
      <DeskNav />
      <h1>Distribution day</h1>
      <p className="intro">
        Give ration to eligible families, record slips, and keep distribution history.
      </p>
      <div className="desk-grid">
        <DistributionPanel desk={desk} loaded={loaded} onSaved={save} />
      </div>
    </main>
  );
}
