"use client";

import { useEffect, useState } from "react";
import { createRationDesk, type RationDesk } from "../lib/ration-desk";
import FamiliesPanel from "./families-panel";
import { loadDesk, saveDesk } from "./desk-storage";
import StockPanel from "./stock-panel";
import DistributionPanel from "./distribution-panel";

export default function DeskApp() {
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
    <div className="desk-grid">
      <FamiliesPanel desk={desk} loaded={loaded} onSaved={handleSaved} />
      <StockPanel desk={desk} loaded={loaded} onSaved={handleSaved} />
      <DistributionPanel desk={desk} loaded={loaded} onSaved={handleSaved} />
    </div>
  );
}
