import { describe, expect, it } from "vitest";
import {
  createRationDesk,
  ITEMS,
  maskCnic,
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

  describe("R19 - Correct package, or refuse whole distribution when stock is short", () => {
    it("R19-a: Given an eligible family with 4 members and stock is exactly 10 kg flour, 5 kg rice, 2 kg sugar, 2 litres oil, and 2 kg daal, when ration is given on 2026-12-14, then the Small package is given", () => {
      const desk = createRationDesk();
      const cnic = register(desk, { cnic: "42101-1234567-6", members: 4, income: 32000 });
      fillStock(desk, SMALL);

      const result = expectDistribution(desk.distribute(cnic, "2026-12-14"));

      expect(result.package).toEqual(SMALL);
      expectStock(desk, stockOf());
      expect(distributionCount(desk)).toBe(1);
    });

    it("R19-b: Given an eligible family with 5 members and stock is exactly 20 kg flour, 10 kg rice, 4 kg sugar, 4 litres oil, and 4 kg daal, when ration is given on 2026-12-14, then the Large package is given", () => {
      const desk = createRationDesk();
      const cnic = register(desk, { cnic: "42101-1234567-7", members: 5, income: 40000 });
      fillStock(desk, LARGE);

      const result = expectDistribution(desk.distribute(cnic, "2026-12-14"));

      expect(result.package).toEqual(LARGE);
      expectStock(desk, stockOf());
      expect(distributionCount(desk)).toBe(1);
    });

    it("R19-c: Given an eligible family with 4 members needs a Small package and flour is 1 kg short (9,5,2,2,2), when ration is tried on 2026-12-14, then the whole distribution is refused with a clear message, nothing is saved, and all stock amounts remain unchanged", () => {
      const desk = createRationDesk();
      const cnic = register(desk, { cnic: "42101-1234567-8", members: 4, income: 32000 });
      const shortStock = stockOf({ flour: 9, rice: 5, sugar: 2, oil: 2, daal: 2 });
      fillStock(desk, shortStock);

      const result = desk.distribute(cnic, "2026-12-14");

      expectRefusal(result);
      expect(distributionCount(desk)).toBe(0);
      expectStock(desk, shortStock);
    });
  });

  describe("R20 - Giving ration reduces stock", () => {
    it("R20-a: Given stock is 12,7,3,3,3 and an eligible family of 4 members receives ration on 2026-12-14, when distribution succeeds, then stock becomes 2,2,1,1,1", () => {
      const desk = createRationDesk();
      const cnic = register(desk, { cnic: "42101-1234567-9", members: 4, income: 32000 });
      fillStock(desk, stockOf({ flour: 12, rice: 7, sugar: 3, oil: 3, daal: 3 }));

      const result = expectDistribution(desk.distribute(cnic, "2026-12-14"));

      expect(result.package).toEqual(SMALL);
      expectStock(desk, stockOf({ flour: 2, rice: 2, sugar: 1, oil: 1, daal: 1 }));
    });

    it("R20-b: Given an eligible family of 4 members is refused because flour is short (9 kg but 10 needed), when the refusal happens, then stock remains exactly 9,5,2,2,2", () => {
      const desk = createRationDesk();
      const cnic = register(desk, { cnic: "42101-2234567-1", members: 4, income: 32000 });
      const shortStock = stockOf({ flour: 9, rice: 5, sugar: 2, oil: 2, daal: 2 });
      fillStock(desk, shortStock);

      const result = desk.distribute(cnic, "2026-12-14");

      expectRefusal(result);
      expect(distributionCount(desk)).toBe(0);
      expectStock(desk, shortStock);
    });
  });

  describe("R21 - Every successful ration gets a slip number", () => {
    it("R21-a: Given no distributions have been recorded and an eligible family of 4 members receives ration successfully on 2026-12-14, when the distribution is completed, then exactly 1 distribution record exists and it has a non-empty slip number", () => {
      const desk = createRationDesk();
      const cnic = register(desk, { cnic: "42101-3234567-1", members: 4, income: 32000 });
      fillStock(desk, SMALL);

      const result = expectDistribution(desk.distribute(cnic, "2026-12-14"));

      expect(distributionCount(desk)).toBe(1);
      expect(result.slip).toMatch(/\S/);
      expect(result.slip.length).toBeGreaterThan(0);
    });

    it("R21-b: Given one successful distribution already exists and a different eligible family receives ration successfully in a later allowed month, when completed, then a second distribution record exists and each successful ration has a non-empty sequential slip number in the existing format", () => {
      const desk = createRationDesk();
      const cnic1 = register(desk, { cnic: "42101-3234567-2", members: 4, income: 32000 });
      const cnic2 = register(desk, { cnic: "42101-3234567-3", members: 4, income: 32000 });
      fillStock(desk, LARGE);

      const first = expectDistribution(desk.distribute(cnic1, "2026-12-14"));
      const second = expectDistribution(desk.distribute(cnic2, "2027-01-14"));

      expect(distributionCount(desk)).toBe(2);
      expect(first.slip).toBe("SLIP-1");
      expect(second.slip).toBe("SLIP-2");
    });
  });

  describe("R9 - CNIC masking support", () => {
    it("R9-a: Given a distribution record exists for CNIC 42101-1234567-1, when the CNIC is masked for display, then it is shown as 42101-*******-1 and the full CNIC is not shown", () => {
      const desk = createRationDesk();
      const cnic = register(desk, { cnic: "42101-1234567-1", members: 4, income: 32000 });
      fillStock(desk, SMALL);
      expectDistribution(desk.distribute(cnic, "2026-12-14"));

      const saved = desk.getData() as { distributions?: Array<{ cnic: string }> };
      const savedCnic = saved.distributions?.[0]?.cnic ?? "";

      expect(maskCnic(savedCnic)).toBe("42101-*******-1");
      expect(maskCnic(savedCnic)).not.toBe(savedCnic);
      expect(maskCnic(savedCnic)).not.toContain("1234567");
    });
  });

  describe("R10/R16-R19 - Refusal priority and strict YYYY-MM-DD date validation (provisional defaults)", () => {
    it("R10-b: Given an otherwise eligible registered family and enough stock, when distribution date is invalid 2026-2-5 (not strict YYYY-MM-DD), then it is refused with a clear date message, nothing is saved, and no stock changes", () => {
      const desk = createRationDesk();
      const cnic = register(desk, { cnic: "42101-4234567-1", members: 4, income: 32000 });
      fillStock(desk, SMALL);

      const result = desk.distribute(cnic, "2026-2-5");

      expect(result.ok).toBe(false);
      if (!result.ok) {
        expect(result.error).toMatch(/date/i);
      }
      expect(distributionCount(desk)).toBe(0);
      expectStock(desk, SMALL);
    });

    it("R16-R19-priority-a: Given invalid date 2026/12/14 and an unregistered CNIC, when distribution is attempted, then invalid input/date is refused first and nothing is saved", () => {
      const desk = createRationDesk();
      fillStock(desk, SMALL);

      const result = desk.distribute("42101-9999999-9", "2026/12/14");

      expect(result.ok).toBe(false);
      if (!result.ok) {
        expect(result.error).toMatch(/date/i);
        expect(result.error).not.toMatch(/not registered/i);
      }
      expect(distributionCount(desk)).toBe(0);
      expectStock(desk, SMALL);
    });

    it("R16-R19-priority-b: Given a valid date but unregistered CNIC and insufficient stock, when distribution is attempted, then unregistered CNIC is refused before insufficient stock and nothing is saved", () => {
      const desk = createRationDesk();
      fillStock(desk, stockOf({ flour: 1, rice: 1, sugar: 1, oil: 1, daal: 1 }));

      const result = desk.distribute("42101-9999999-8", "2026-12-14");

      expect(result.ok).toBe(false);
      if (!result.ok) {
        expect(result.error).toMatch(/not registered/i);
        expect(result.error).not.toMatch(/stock/i);
      }
      expect(distributionCount(desk)).toBe(0);
      expectStock(desk, stockOf({ flour: 1, rice: 1, sugar: 1, oil: 1, daal: 1 }));
    });

    it("R16-R19-priority-c: Given a valid date, registered review family, and insufficient stock, when distribution is attempted, then not-eligible/review refusal comes before insufficient stock and nothing is saved", () => {
      const desk = createRationDesk();
      const cnic = register(desk, { cnic: "42101-4234567-2", members: 4, income: 32001 });
      fillStock(desk, stockOf({ flour: 1, rice: 1, sugar: 1, oil: 1, daal: 1 }));

      const result = desk.distribute(cnic, "2026-12-14");

      expect(result.ok).toBe(false);
      if (!result.ok) {
        expect(result.error).toMatch(/eligible/i);
        expect(result.error).not.toMatch(/stock/i);
      }
      expect(distributionCount(desk)).toBe(0);
      expectStock(desk, stockOf({ flour: 1, rice: 1, sugar: 1, oil: 1, daal: 1 }));
    });

    it("R16-R19-priority-d: Given a valid date, registered eligible family, duplicate calendar month, and insufficient stock, when distribution is attempted, then duplicate-month refusal comes before insufficient stock and nothing is saved", () => {
      const desk = createRationDesk();
      const cnic = register(desk, { cnic: "42101-4234567-4", members: 4, income: 32000 });
      fillStock(desk, SMALL);
      expectDistribution(desk.distribute(cnic, "2026-12-05"));
      expectStock(desk, stockOf()); // stock is now empty/insufficient

      const result = desk.distribute(cnic, "2026-12-20");

      expect(result.ok).toBe(false);
      if (!result.ok) {
        expect(result.error).toMatch(/month/i);
        expect(result.error).not.toMatch(/stock/i);
      }
      expect(distributionCount(desk)).toBe(1);
      expectStock(desk, stockOf());
    });
  });
});


