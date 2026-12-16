import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import DeskNav from "../app/desk-nav";
import Home from "../app/page";
import StockPage from "../app/stock/page";
import FamiliesPanel from "../app/families-panel";
import StockPanel from "../app/stock-panel";
import DistributionPanel from "../app/distribution-panel";
import ReportPage from "../app/report/page";
import { createRationDesk } from "../lib/ration-desk";

function stockItemHtml(html: string, label: string): string {
  const items = html.split('<li class="stock-item">');
  const match = items.find((chunk) => chunk.includes(`<span class="stock-name">${label}</span>`));
  return match ?? "";
}

describe("Route split + UI smoke (spec 05)", () => {
  it("Route-4: nav renders 4 dedicated route links with clear labels", () => {
    const html = renderToStaticMarkup(React.createElement(DeskNav));
    expect(html).toContain('href="/"');
    expect(html).toContain('href="/stock"');
    expect(html).toContain('href="/distribution"');
    expect(html).toContain('href="/report"');
    expect(html).toContain("Families");
    expect(html).toContain("Stock");
    expect(html).toContain("Distribution day");
    expect(html).toContain("Monthly report");
  });

  it("Route-1: Families route renders family workflow and does NOT render stock controls", () => {
    const html = renderToStaticMarkup(React.createElement(Home));
    expect(html).toContain("Register family");
    expect(html).toContain("Registered families");
    expect(html).not.toContain("Add stock");
    expect(html).not.toContain("Current stock");
  });

  it("Route-2: Stock page renders stock workflow and does NOT render family registration form", () => {
    const html = renderToStaticMarkup(React.createElement(StockPage));
    expect(html).toContain("Add stock");
    expect(html).toContain("Current stock");
    expect(html).toContain("Stock management");
    expect(html).not.toContain("Register family");
    expect(html).not.toContain("Head of family name");
  });

  it("Route-2: Stock panel renders stock workflow independently", () => {
    const desk = createRationDesk();
    desk.addStock("flour", 6);
    const html = renderToStaticMarkup(
      React.createElement(StockPanel, { desk, loaded: true, onSaved: () => {} })
    );

    expect(html).toContain("Add stock");
    expect(html).toContain("Current stock");
    expect(html).not.toContain("Register family");
    expect(html).not.toContain("Head of family name");
  });

  it("R9: rendered families UI masks CNIC and never shows full CNIC", () => {
    const desk = createRationDesk();
    desk.registerFamily({ name: "Amina Bibi", cnic: "42101-1234567-1", phone: "03001234567", area: "Lyari", members: 4, income: 32000 });
    const html = renderToStaticMarkup(
      React.createElement(FamiliesPanel, { desk, loaded: true, onSaved: () => {} })
    );

    expect(html).toContain("42101-*******-1");
    expect(html).not.toContain("42101-1234567-1");
  });

  it("R14/UX-4: low-stock badge appears only for items <= 5", () => {
    const desk = createRationDesk();
    desk.addStock("flour", 6);
    desk.addStock("rice", 4);
    const html = renderToStaticMarkup(
      React.createElement(StockPanel, { desk, loaded: true, onSaved: () => {} })
    );

    const flour = stockItemHtml(html, "Flour (kg)");
    const rice = stockItemHtml(html, "Rice (kg)");
    expect(rice).toContain("Low stock");
    expect(flour).not.toContain("Low stock");
  });

  it("UX-3: Families panel shows KPI summary counts (total/eligible/review/not-eligible)", () => {
    const desk = createRationDesk();
    // Eligible: income per person 8000
    desk.registerFamily({ name: "Amina Bibi", cnic: "42101-1234567-1", phone: "03001234567", area: "Lyari", members: 4, income: 32000 });
    // Review: income per person 10000
    desk.registerFamily({ name: "Sara Khan", cnic: "42101-9999999-9", phone: "03001234568", area: "Korangi", members: 3, income: 30000 });
    const html = renderToStaticMarkup(
      React.createElement(FamiliesPanel, { desk, loaded: true, onSaved: () => {} })
    );

    expect(html).toContain("Total families");
    expect(html).toContain("Eligible");
    expect(html).toContain("Review");
    expect(html).toContain("Not eligible");
    // counts 2 / 1 / 1 / 0 should appear
    expect(html).toMatch(/Total families[\s\S]*?>2</);
    expect(html).toMatch(/Eligible[\s\S]*?>1</);
    expect(html).toMatch(/Review[\s\S]*?>1</);
    expect(html).toMatch(/Not eligible[\s\S]*?>0</);
  });

  it("UX-3/UX-4: Stock panel shows KPI summary and low-stock count", () => {
    const desk = createRationDesk();
    desk.addStock("flour", 6);
    desk.addStock("rice", 4);
    // flour 6 (ok), rice 4 (low), sugar 0 low, oil 0 low, daal 0 low => low-stock count 4, total units 10
    const html = renderToStaticMarkup(
      React.createElement(StockPanel, { desk, loaded: true, onSaved: () => {} })
    );

    expect(html).toContain("Items tracked");
    expect(html).toContain("Low-stock items");
    expect(html).toContain("Total units");
    expect(html).toMatch(/Items tracked[\s\S]*?>5</);
    expect(html).toMatch(/Low-stock items[\s\S]*?>4</);
    expect(html).toMatch(/Total units[\s\S]*?>10</);
  });

  it("UX-3/R9: Distribution panel shows summary cards and masks CNIC in history", () => {
    const desk = createRationDesk();
    desk.registerFamily({ name: "Amina Bibi", cnic: "42101-1234567-1", phone: "03001234567", area: "Lyari", members: 4, income: 32000 });
    desk.addStock("flour", 10);
    desk.addStock("rice", 10);
    desk.addStock("sugar", 10);
    desk.addStock("oil", 10);
    desk.addStock("daal", 10);
    const result = desk.distribute("42101-1234567-1", "2026-12-16");
    expect(result.ok).toBe(true);
    if (!result.ok) return;

    const html = renderToStaticMarkup(
      React.createElement(DistributionPanel, { desk, loaded: true, onSaved: () => {} })
    );

    expect(html).toContain("Distributions recorded");
    expect(html).toContain("Latest slip");
    expect(html).toMatch(/Distributions recorded[\s\S]*?>1</);
    expect(html).toContain(result.slip);
    expect(html).toContain("42101-*******-1");
    expect(html).not.toContain("42101-1234567-1");
  });

  it("Route-3/R22-R26 UI: Monthly report page renders month controls, actions, and masked-CNIC note", () => {
    const html = renderToStaticMarkup(React.createElement(ReportPage));

    expect(html).toContain("Monthly report");
    expect(html).toContain("Report month");
    expect(html).toContain("Month (YYYY-MM)");
    expect(html).toContain("Show report");
    expect(html).toContain("Download CSV");
    // no full CNIC should appear in static shell
    expect(html).not.toMatch(/\d{5}-\d{7}-\d/);
  });

  it("Route-5: loaded panels do not show stuck loading placeholders", () => {
    const desk = createRationDesk();
    const familiesHtml = renderToStaticMarkup(
      React.createElement(FamiliesPanel, { desk, loaded: true, onSaved: () => {} })
    );
    const stockHtml = renderToStaticMarkup(
      React.createElement(StockPanel, { desk, loaded: true, onSaved: () => {} })
    );
    const distributionHtml = renderToStaticMarkup(
      React.createElement(DistributionPanel, { desk, loaded: true, onSaved: () => {} })
    );

    expect(familiesHtml).not.toContain("Loading saved families...");
    expect(stockHtml).not.toContain("Loading stock...");
    expect(distributionHtml).not.toContain("Loading distributions...");
  });
});
