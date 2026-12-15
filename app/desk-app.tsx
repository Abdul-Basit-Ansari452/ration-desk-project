"use client";

import FamiliesPanel from "./families-panel";
import StockPanel from "./stock-panel";
import { useDesk } from "./use-desk";

export default function DeskApp() {
  const { desk, loaded, save } = useDesk();

  return (
    <div className="desk-grid">
      <FamiliesPanel desk={desk} loaded={loaded} onSaved={save} />
      <StockPanel desk={desk} loaded={loaded} onSaved={save} />
    </div>
  );
}
