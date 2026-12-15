import { describe, expect, it } from "vitest";
import {
  createRationDesk,
  ITEMS,
  type FamilyInput,
  type Item,
  type RationDesk,
  type Result,
} from "../lib/ration-desk";

const SMALL: Record<Item, number> = { flour: 10, rice: 5, sugar: 2, oil: 2, daal: 2 };
const LARGE: Record<Item, number> = { flour: 20, rice: 10, sugar: 4, oil: 4, daal: 4 };

type DistributionResult = Result<{ slip: string; package: Record<Item, number> }>;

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
    if (amounts[item] === 0) {
      continue;
    }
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

function expectRefusal(result: Result): void {
  expect(result.ok).toBe(false);
  if (!result.ok) {
    expect(result.error).toMatch(/\S/);
  }
}

function expectDistribution(
  result: DistributionResult,
): { slip: string; package: Record<Item, number> } {
  if (!result.ok) {
    throw new Error(`Expected ration to be given, got: ${result.error}`);
  }
  return result;
}

function expectStock(desk: RationDesk, expected: Record<Item, number>): void {
  expect(desk.getStock()).toEqual(expected);
}

function distributionCount(desk: RationDesk): number {
  const saved = desk.getData() as { distributions?: unknown } | undefined;
  return saved && Array.isArray(saved.distributions) ? saved.distributions.length : 0;
}

describe("Feature 3: Distribution day (R16-R21)", () => {
  describe("R16 - Only eligible families get ration", () => {
    it("R16-a: Given a registered eligible family (4 members, income 32000) and enough stock for a Small package, when ration is given for 2026-12-14, then distribution succeeds and the Small package is recorded", () => {
      const desk = createRationDesk();
      const cnic = register(desk, {
        cnic: "42101-1234567-1",
        members: 4,
        income: 32000,
      });
      fillStock(desk, SMALL);

      const result = expectDistribution(desk.distribute(cnic, "2026-12-14"));

      expect(result.package).toEqual(SMALL);
      expect(result.slip.length).toBeGreaterThan(0);
      expect(distributionCount(desk)).toBe(1);
      expectStock(desk, stockOf());
    });

    it("R16-b: Given a registered review family (4 members, income 32001) and enough stock, when ration is tried for 2026-12-14, then it is refused with a clear message, nothing is saved, and no stock changes", () => {
      const desk = createRationDesk();
      const cnic = register(desk, {
        cnic: "42101-1234567-2",
        members: 4,
        income: 32001,
      });
      fillStock(desk, SMALL);

      const result = desk.distribute(cnic, "2026-12-14");

      expectRefusal(result);
      expect(distributionCount(desk)).toBe(0);
      expectStock(desk, SMALL);
    });

    it("R16-c: Given a registered not-eligible family (4 members, income 48001) and enough stock, when ration is tried for 2026-12-14, then it is refused with a clear message, nothing is saved, and no stock changes", () => {
      const desk = createRationDesk();
      const cnic = register(desk, {
        cnic: "42101-1234567-3",
        members: 4,
        income: 48001,
      });
      fillStock(desk, SMALL);

      const result = desk.distribute(cnic, "2026-12-14");

      expectRefusal(result);
      expect(distributionCount(desk)).toBe(0);
      expectStock(desk, SMALL);
    });
  });

  describe("R17 - Unregistered CNIC is refused", () => {
    it("R17-a: Given no family is registered with CNIC 42101-9999999-9 and there is enough stock, when ration is tried on 2026-12-14, then it is refused with a clear message, nothing is saved, and no stock changes", () => {
      const desk = createRationDesk();
      fillStock(desk, SMALL);

      const result = desk.distribute("42101-9999999-9", "2026-12-14");

      expectRefusal(result);
      expect(distributionCount(desk)).toBe(0);
      expectStock(desk, SMALL);
    });
  });

  describe("R18 - Once a month (calendar month YYYY-MM)", () => {
    it("R18-a: Given the month rule is same calendar month and an eligible family already received ration on 2026-12-05, when ration is tried again on 2026-12-31, then it is refused with a clear message, nothing is saved, and no stock changes", () => {
      const desk = createRationDesk();
      const cnic = register(desk, {
        cnic: "42101-1234567-4",
        members: 4,
        income: 32000,
      });
      fillStock(desk, LARGE);

      const first = expectDistribution(desk.distribute(cnic, "2026-12-05"));
      expect(first.package).toEqual(SMALL);
      expectStock(desk, stockOf({ flour: 10, rice: 5, sugar: 2, oil: 2, daal: 2 }));

      const second = desk.distribute(cnic, "2026-12-31");

      expectRefusal(second);
      expect(distributionCount(desk)).toBe(1);
      expectStock(desk, stockOf({ flour: 10, rice: 5, sugar: 2, oil: 2, daal: 2 }));
    });

    it("R18-b: Given the month rule is same calendar month and an eligible family already received ration on 2026-12-05, when ration is tried on 2027-01-01 with enough stock, then distribution succeeds", () => {
      const desk = createRationDesk();
      const cnic = register(desk, {
        cnic: "42101-1234567-5",
        members: 4,
        income: 32000,
      });
      fillStock(desk, LARGE);

      const first = expectDistribution(desk.distribute(cnic, "2026-12-05"));
      expect(first.package).toEqual(SMALL);

      const second = expectDistribution(desk.distribute(cnic, "2027-01-01"));

      expect(second.package).toEqual(SMALL);
      expect(distributionCount(desk)).toBe(2);
      expectStock(desk, stockOf());
    });
  });
});
