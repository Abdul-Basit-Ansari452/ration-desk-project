import { describe, expect, it } from "vitest";
import {
  createRationDesk,
  formatMonthlyReportCsv,
  ITEMS,
  type FamilyInput,
  type Item,
  type MonthlyReport,
  type RationDesk,
} from "../lib/ration-desk";

// Feature 4 provisional defaults (pending final client confirmation):
// month format strict YYYY-MM; R22 counts unique families by CNIC; R23/R24 include all areas/items even when 0.

const SMALL: Record<Item, number> = { flour: 10, rice: 5, sugar: 2, oil: 2, daal: 2 };
const LARGE: Record<Item, number> = { flour: 20, rice: 10, sugar: 4, oil: 4, daal: 4 };

function stockOf(values: Partial<Record<Item, number>> = {}): Record<Item, number> {
  return {
    flour: values.flour ?? 0,
    rice: values.rice ?? 0,
    sugar: values.sugar ?? 0,
    oil: values.oil ?? 0,
    daal: values.daal ?? 0,
  };
}

function makeFamily(overrides: Partial<FamilyInput> = {}): FamilyInput {
  return {
    name: "Amina Bibi",
    cnic: "42101-1234567-1",
    phone: "03001234567",
    area: "Lyari",
    members: 4,
    income: 32000,
    ...overrides,
  };
}

function addStock(desk: RationDesk, item: Item, quantity: number): void {
  const result = desk.addStock(item, quantity);
  if (!result.ok) {
    throw new Error(`Could not add stock: ${result.error}`);
  }
}

function fillStock(desk: RationDesk, amounts: Record<Item, number>): void {
  for (const item of ITEMS) {
    if (amounts[item] === 0) continue;
    addStock(desk, item, amounts[item]);
  }
}

function register(desk: RationDesk, overrides: Partial<FamilyInput> = {}): string {
  const input = makeFamily(overrides);
  const result = desk.registerFamily(input);
  if (!result.ok) {
    throw new Error(`Could not register family: ${result.error}`);
  }
  return input.cnic;
}

function give(desk: RationDesk, cnic: string, date: string): void {
  const result = desk.distribute(cnic, date);
  if (!result.ok) {
    throw new Error(`Could not distribute: ${result.error}`);
  }
}

describe("Feature 4: Monthly report (R22-R26)", () => {
  describe("R22 - How many families got ration in a month (unique families by CNIC)", () => {
    it("R22-a: Given 2 eligible families received ration in 2026-12 and 1 eligible family received ration in 2027-01, when report is viewed for 2026-12, then families served is 2", () => {
      const desk = createRationDesk();
      const cnic1 = register(desk, { cnic: "42101-1234567-1", members: 4, income: 32000, area: "Lyari" });
      const cnic2 = register(desk, { cnic: "42101-1234567-2", members: 4, income: 32000, area: "Korangi" });
      const cnic3 = register(desk, { cnic: "42101-1234567-3", members: 4, income: 32000, area: "Malir" });
      fillStock(desk, { flour: 30, rice: 15, sugar: 6, oil: 6, daal: 6 });
      give(desk, cnic1, "2026-12-05");
      give(desk, cnic2, "2026-12-20");
      give(desk, cnic3, "2027-01-03");

      const report = desk.getMonthlyReport("2026-12");

      expect(report.familiesServed).toBe(2);
    });

    it("R22-b: Given no family received ration in 2026-11, when report is viewed for 2026-11, then families served is 0", () => {
      const desk = createRationDesk();
      register(desk, { cnic: "42101-1234567-1", members: 4, income: 32000, area: "Lyari" });

      const report = desk.getMonthlyReport("2026-11");

      expect(report.familiesServed).toBe(0);
    });

    it("R22-c: Given the same eligible family has one successful distribution in 2026-12 and one in 2027-01, when report is viewed for 2026-12, then unique families served is 1", () => {
      const desk = createRationDesk();
      const cnic = register(desk, { cnic: "42101-1234567-1", members: 4, income: 32000, area: "Lyari" });
      fillStock(desk, LARGE); // enough for two small distributions across months
      give(desk, cnic, "2026-12-05");
      give(desk, cnic, "2027-01-05");

      const report = desk.getMonthlyReport("2026-12");

      expect(report.familiesServed).toBe(1);
    });
  });

  describe("R23 - Area totals for the month (every area shown, even 0)", () => {
    it("R23-a: Given in 2026-12 Lyari got 1 and Korangi got 1 (others 0), when report is viewed for 2026-12, then every area is shown with correct counts", () => {
      const desk = createRationDesk();
      const lyari = register(desk, { cnic: "42101-1234567-1", members: 4, income: 32000, area: "Lyari" });
      const korangi = register(desk, { cnic: "42101-1234567-2", members: 4, income: 32000, area: "Korangi" });
      fillStock(desk, LARGE);
      give(desk, lyari, "2026-12-05");
      give(desk, korangi, "2026-12-20");

      const report = desk.getMonthlyReport("2026-12");

      expect(report.byArea).toEqual({
        "Naya Nazimabad": 0,
        Orangi: 0,
        Korangi: 1,
        Lyari: 1,
        Malir: 0,
      });
    });

    it("R23-b: Given no family received ration in 2026-11, when report is viewed for 2026-11, then every area is shown as 0", () => {
      const desk = createRationDesk();

      const report = desk.getMonthlyReport("2026-11");

      expect(report.byArea).toEqual({
        "Naya Nazimabad": 0,
        Orangi: 0,
        Korangi: 0,
        Lyari: 0,
        Malir: 0,
      });
    });
  });

  describe("R24 - Item totals used in the month (every item shown, even 0)", () => {
    it("R24-a: Given one Small package and one Large package were distributed in 2026-12, when report is viewed for 2026-12, then item totals are flour 30, rice 15, sugar 6, oil 6, daal 6", () => {
      const desk = createRationDesk();
      const smallFamily = register(desk, { cnic: "42101-1234567-1", members: 4, income: 32000, area: "Lyari" });
      const largeFamily = register(desk, { cnic: "42101-1234567-2", members: 5, income: 40000, area: "Korangi" });
      fillStock(desk, stockOf({ flour: 30, rice: 15, sugar: 6, oil: 6, daal: 6 }));
      give(desk, smallFamily, "2026-12-05");
      give(desk, largeFamily, "2026-12-20");

      const report = desk.getMonthlyReport("2026-12");

      expect(report.stockUsed).toEqual({
        flour: 30,
        rice: 15,
        sugar: 6,
        oil: 6,
        daal: 6,
      });
    });

    it("R24-b: Given no family received ration in 2026-11, when report is viewed for 2026-11, then every item total is 0", () => {
      const desk = createRationDesk();

      const report = desk.getMonthlyReport("2026-11");

      expect(report.stockUsed).toEqual({
        flour: 0,
        rice: 0,
        sugar: 0,
        oil: 0,
        daal: 0,
      });
    });
  });

  describe("R10 - Invalid month refused clearly with no misleading report/save side effects", () => {
    it("R10-a: Given an invalid report month 2026-2 (not strict YYYY-MM), when monthly report is requested, then it is refused with a clear message and no saved data changes", () => {
      const desk = createRationDesk();
      const cnic = register(desk, { cnic: "42101-1234567-1", members: 4, income: 32000, area: "Lyari" });
      fillStock(desk, SMALL);
      give(desk, cnic, "2026-12-05");
      const before = JSON.stringify(desk.getData());

      expect(() => desk.getMonthlyReport("2026-2")).toThrow(/month|invalid|format|YYYY-MM/i);
      expect(JSON.stringify(desk.getData())).toBe(before);
    });

    it("R10-b: Given an invalid report month 2026/12, when monthly report is requested, then it is refused clearly and no misleading report is produced", () => {
      const desk = createRationDesk();
      register(desk, { cnic: "42101-1234567-1", members: 4, income: 32000, area: "Lyari" });
      const before = JSON.stringify(desk.getData());

      expect(() => desk.getMonthlyReport("2026/12")).toThrow(/month|invalid|format|YYYY-MM/i);
      expect(JSON.stringify(desk.getData())).toBe(before);
    });
  });

  describe("R25 - Eligible families not served in that month", () => {
    it("R25-a: Given eligible A served in 2026-12, eligible B not served, review C not served, and not-eligible D not served, when report is viewed for 2026-12, then not-served list includes only B", () => {
      const desk = createRationDesk();
      const cnicA = register(desk, { cnic: "42101-1234567-1", name: "Family A", members: 4, income: 32000, area: "Lyari" }); // eligible
      const cnicB = register(desk, { cnic: "42101-1234567-2", name: "Family B", members: 4, income: 32000, area: "Malir" }); // eligible
      register(desk, { cnic: "42101-1234567-3", name: "Family C", members: 4, income: 32001, area: "Korangi" }); // review
      register(desk, { cnic: "42101-1234567-4", name: "Family D", members: 4, income: 48001, area: "Orangi" }); // not eligible
      fillStock(desk, SMALL);
      give(desk, cnicA, "2026-12-05");

      const report = desk.getMonthlyReport("2026-12");

      expect(report.notServed).toEqual(["42101-*******-2"]);
      expect(report.notServed).not.toContain("42101-*******-1");
      expect(report.notServed).not.toContain("42101-*******-3");
      expect(report.notServed).not.toContain("42101-*******-4");
      expect(cnicB).toBe("42101-1234567-2");
    });

    it("R25-b: Given 2 eligible families are registered and both received ration in 2026-12, when report is viewed for 2026-12, then not-served list is empty", () => {
      const desk = createRationDesk();
      const cnic1 = register(desk, { cnic: "42101-1234567-1", members: 4, income: 32000, area: "Lyari" });
      const cnic2 = register(desk, { cnic: "42101-1234567-2", members: 4, income: 32000, area: "Malir" });
      fillStock(desk, LARGE);
      give(desk, cnic1, "2026-12-05");
      give(desk, cnic2, "2026-12-20");

      const report = desk.getMonthlyReport("2026-12");

      expect(report.notServed).toEqual([]);
    });

    it("R25-c: Given an eligible family (42101-1234567-2) did not receive ration in 2026-12, when report is viewed, then not-served CNIC is masked as 42101-*******-2 and full CNIC is not shown", () => {
      const desk = createRationDesk();
      register(desk, { cnic: "42101-1234567-2", members: 4, income: 32000, area: "Malir" });

      const report = desk.getMonthlyReport("2026-12");

      expect(report.notServed).toContain("42101-*******-2");
      expect(report.notServed).not.toContain("42101-1234567-2");
      expect(report.notServed.join(" ")).not.toContain("1234567");
    });
  });

  describe("R9 - CNIC masking in monthly report not-served output", () => {
    it("R9-a: Given not-served list includes eligible family CNIC 42101-1234567-2, when report is produced, then CNIC is masked as 42101-*******-2 and full CNIC never appears", () => {
      const desk = createRationDesk();
      register(desk, { cnic: "42101-1234567-2", members: 4, income: 32000, area: "Malir" });

      const report = desk.getMonthlyReport("2026-12");
      const serialized = JSON.stringify(report);

      expect(report.notServed).toEqual(["42101-*******-2"]);
      expect(serialized).not.toContain("42101-1234567-2");
      expect(serialized).not.toContain("1234567");
    });
  });

  describe("R26 - Download monthly report as CSV (content/filename/safety)", () => {
    it("R26-a: Given 2026-12 report has 2 families served, area totals (Lyari 1, Korangi 1, others 0), and item totals 30/15/6/6/6, when CSV is formatted for 2026-12, then CSV contains month, summary, all area totals, and all item totals", () => {
      const desk = createRationDesk();
      const lyari = register(desk, { cnic: "42101-1234567-1", members: 4, income: 32000, area: "Lyari" });
      const korangi = register(desk, { cnic: "42101-1234567-2", members: 5, income: 40000, area: "Korangi" });
      fillStock(desk, stockOf({ flour: 30, rice: 15, sugar: 6, oil: 6, daal: 6 }));
      give(desk, lyari, "2026-12-05");
      give(desk, korangi, "2026-12-20");
      const report = desk.getMonthlyReport("2026-12");

      const csv = formatMonthlyReportCsv("2026-12", report);

      expect(csv).toContain("2026-12");
      expect(csv).toContain("Families served (unique)");
      expect(csv).toMatch(/Families served \(unique\).*(,|\")2(\r?\n|\"|,|$)/);
      expect(csv).toContain("Naya Nazimabad");
      expect(csv).toContain("Orangi");
      expect(csv).toContain("Korangi");
      expect(csv).toContain("Lyari");
      expect(csv).toContain("Malir");
      expect(csv).toMatch(/Lyari.*(,|\")1(\r?\n|\"|,|$)/);
      expect(csv).toMatch(/Korangi.*(,|\")1(\r?\n|\"|,|$)/);
      expect(csv).toMatch(/Naya Nazimabad.*(,|\")0(\r?\n|\"|,|$)/);
      expect(csv).toContain("flour");
      expect(csv).toContain("rice");
      expect(csv).toContain("sugar");
      expect(csv).toContain("oil");
      expect(csv).toContain("daal");
      expect(csv).toMatch(/flour.*(,|\")30(\r?\n|\"|,|$)/);
      expect(csv).toMatch(/rice.*(,|\")15(\r?\n|\"|,|$)/);
      expect(csv).toMatch(/sugar.*(,|\")6(\r?\n|\"|,|$)/);
      expect(csv).toMatch(/oil.*(,|\")6(\r?\n|\"|,|$)/);
      expect(csv).toMatch(/daal.*(,|\")6(\r?\n|\"|,|$)/);
    });

    it("R26-b: Given no family received ration in 2026-11, when CSV is formatted for 2026-11, then CSV shows 0 families served and all areas/items as 0", () => {
      const desk = createRationDesk();
      const report = desk.getMonthlyReport("2026-11");

      const csv = formatMonthlyReportCsv("2026-11", report);

      expect(csv).toContain("2026-11");
      expect(csv).toMatch(/Families served \(unique\).*(,|\")0(\r?\n|\"|,|$)/);
      for (const area of ["Naya Nazimabad", "Orangi", "Korangi", "Lyari", "Malir"]) {
        expect(csv).toMatch(new RegExp(`${area}.*(,|\\")0(\\r?\\n|\\\"|,|$)`));
      }
      for (const [item, qty] of [["flour", 0], ["rice", 0], ["sugar", 0], ["oil", 0], ["daal", 0]] as const) {
        expect(csv).toMatch(new RegExp(`${item}.*(,|\\")${qty}(\\r?\\n|\\\"|,|$)`));
      }
    });

    it("R26-c: Given not-served eligible family CNIC 42101-1234567-2 exists for 2026-12, when CSV is formatted, then CSV contains masked CNIC, never full CNIC, and is formula/delimiter safe", () => {
      const desk = createRationDesk();
      register(desk, { cnic: "42101-1234567-2", members: 4, income: 32000, area: "Malir" });
      const report = desk.getMonthlyReport("2026-12");

      // also verify formula/delimiter safety on risky values via direct formatter call
      const riskyReport: MonthlyReport = {
        ...report,
        notServed: ["=42101-*******-2", '+42101-*******-3', '-42101-*******-4', '@42101-*******-5'],
      };
      const csv = formatMonthlyReportCsv("2026-12", report);
      const riskyCsv = formatMonthlyReportCsv("2026-12", riskyReport);

      expect(csv).toContain("42101-*******-2");
      expect(csv).not.toContain("42101-1234567-2");
      expect(csv).not.toContain("1234567");

      // formula safety: dangerous leading chars must not appear as raw CSV field starts
      expect(riskyCsv).not.toMatch(/(^|[\r\n,])=42101/);
      expect(riskyCsv).not.toMatch(/(^|[\r\n,])\+42101/);
      expect(riskyCsv).not.toMatch(/(^|[\r\n,])-42101/);
      expect(riskyCsv).not.toMatch(/(^|[\r\n,])@42101/);
      // but the underlying masked CNIC data is still present (safely escaped/prefixed)
      expect(riskyCsv).toContain("42101-*******-2");

      // delimiter/quote safety: formatter should produce parseable CSV rows (no bare broken quotes)
      const quoteCount = (csv.match(/\"/g) ?? []).length;
      expect(quoteCount % 2).toBe(0);
    });

    it("R26-c invalid month: Given invalid month 2026-2, when CSV formatting is requested, then it is refused clearly and exports nothing", () => {
      const desk = createRationDesk();
      register(desk, { cnic: "42101-1234567-2", members: 4, income: 32000, area: "Malir" });
      const report = desk.getMonthlyReport("2026-12");

      expect(() => formatMonthlyReportCsv("2026-2", report)).toThrow(/month|invalid|format|YYYY-MM/i);
    });
  });
});




