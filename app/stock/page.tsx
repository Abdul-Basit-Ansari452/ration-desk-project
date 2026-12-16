"use client";

import DeskNav from "../desk-nav";
import StockPanel from "../stock-panel";
import { useDesk } from "../use-desk";

export default function StockPage() {
  const { desk, loaded, save } = useDesk();

  return (
    <main className="desk-page">
      <DeskNav />
      <header className="page-header">
        <p className="page-kicker">Welfare desk</p>
        <h1>Stock management</h1>
        <p className="intro">
          Add stock and track current levels for the five ration items.
        </p>
      </header>
      <div className="desk-grid">
        <StockPanel desk={desk} loaded={loaded} onSaved={save} />
      </div>
    </main>
  );
}
