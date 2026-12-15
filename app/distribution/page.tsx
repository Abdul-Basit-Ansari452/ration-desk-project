"use client";

import { useEffect, useState } from "react";
import { createRationDesk, type RationDesk } from "../../lib/ration-desk";
import DeskNav from "../desk-nav";
import DistributionPanel from "../distribution-panel";
import { loadDesk, saveDesk } from "../desk-storage";

export default function DistributionPage() {
  const [desk, setDesk] = useState<RationDesk>(() => createRationDesk());
  const [loaded, setLoaded] = useState(false);
  const [, setVersion] = useState(0);

  useEffect(() => {
    setDesk(loadDesk());
    setLoaded(true);
  }, []);

  function handleSaved(): void {
    saveDesk(desk);
    setVersion((value) => value + 1);
  }

  return (
    <main>
      <DeskNav />
      <h1>Distribution day</h1>
      <p className="intro">
        Give ration to eligible families, record slips, and keep distribution history.
      </p>
      <div className="desk-grid">
        <DistributionPanel desk={desk} loaded={loaded} onSaved={handleSaved} />
      </div>
    </main>
  );
}
