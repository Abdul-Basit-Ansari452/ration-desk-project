import { describe, expect, it } from "vitest";
import {
  createRationDesk,
  ITEMS,
  type FamilyInput,
  type Item,
  type RationDesk,
  type Result,
} from "../lib/ration-desk";

// R14-a and R18-a/b/c use the example values in the spec as placeholders only.
// Do not implement those rules until the client confirms the open questions.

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
    income: 31999,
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

function readyDesk(
  members = 4,
  income = 31999,
  amounts: Record<Item, number> = LARGE,
): { desk: RationDesk; cnic: string } {
  const desk = createRationDesk();
  const cnic = register(desk, { members, income });
  fillStock(desk, amounts);
  return { desk, cnic };
}

function servedDesk(date: string): { desk: RationDesk; cnic: string } {
  const { desk, cnic } = readyDesk(4, 32000, LARGE);
  expectDistribution(desk.distribute(cnic, date));
  return { desk, cnic };
}

describe("Feature 2: Stock and distribution (R11-R21)", () => {
  describe("R11 - Five items, starting at 0", () => {
    it("R11-a: Given a new desk has received no stock, when the stock view is opened, then exactly 5 items are shown at 0 and no sixth item is shown", () => {
      const desk = createRationDesk();

      const stock = desk.getStock();

      expect(Object.keys(stock)).toHaveLength(5);
      expect(stock).toEqual(stockOf());
    });
  });

  describe("R12 - Stock arrivals must be a whole number above 0", () => {
    it("R12-a: Given flour stock is 0 kg, when a volunteer adds 0 kg, then the addition is refused with a clear message, nothing is saved, and flour remains 0 kg", () => {
      const desk = createRationDesk();

      const result = desk.addStock("flour", 0);

      expectRefusal(result);
      expectStock(desk, stockOf());
    });

    it("R12-b: Given flour stock is 0 kg, when a volunteer adds -1 kg, then the addition is refused with a clear message, nothing is saved, and flour remains 0 kg", () => {
      const desk = createRationDesk();

      const result = desk.addStock("flour", -1);

      expectRefusal(result);
      expectStock(desk, stockOf());
    });

    it("R12-c: Given flour stock is 0 kg, when a volunteer adds 1 kg, then flour stock becomes 1 kg", () => {
      const desk = createRationDesk();

      const result = desk.addStock("flour", 1);

      expect(result.ok).toBe(true);
      expectStock(desk, stockOf({ flour: 1 }));
    });

    it("R12-d: Given flour stock is 0 kg, when a volunteer adds 2 kg, then flour stock becomes 2 kg", () => {
      const desk = createRationDesk();

      const result = desk.addStock("flour", 2);

      expect(result.ok).toBe(true);
      expectStock(desk, stockOf({ flour: 2 }));
    });

    it("R12-e: Given flour stock is 0 kg, when a volunteer adds 0.5 kg, then the addition is refused with a clear message, nothing is saved, and flour remains 0 kg", () => {
      const desk = createRationDesk();

      const result = desk.addStock("flour", 0.5);

      expectRefusal(result);
      expectStock(desk, stockOf());
    });
  });

  describe("R13 - Package by family size", () => {
    it("R13-a: Given an eligible family has 3 members and enough stock, when ration is given, then the Small package is used", () => {
      const { desk, cnic } = readyDesk(3, 31999, LARGE);

      const result = expectDistribution(desk.distribute(cnic, "2026-12-14"));

      expect(result.package).toEqual(SMALL);
    });

    it("R13-b: Given an eligible family has 4 members and enough stock, when ration is given, then the Small package is used", () => {
      const { desk, cnic } = readyDesk(4, 31999, LARGE);

      const result = expectDistribution(desk.distribute(cnic, "2026-12-14"));

      expect(result.package).toEqual(SMALL);
    });

    it("R13-c: Given an eligible family has 5 members and enough stock, when ration is given, then the Large package is used", () => {
      const { desk, cnic } = readyDesk(5, 31999, LARGE);

      const result = expectDistribution(desk.distribute(cnic, "2026-12-14"));

      expect(result.package).toEqual(LARGE);
    });

    it("R13-d: Given an eligible family has 20 members and enough stock, when ration is given, then only the Large package is used", () => {
      const { desk, cnic } = readyDesk(20, 31999, LARGE);

      const result = expectDistribution(desk.distribute(cnic, "2026-12-14"));

      expect(result.package).toEqual(LARGE);
    });
  });

  describe("R14 - Low-stock warning (placeholder values pending client answer)", () => {
    it("R14-a: If a low-stock limit of 5 kg is confirmed at or below the limit, then flour at 5 kg and 4 kg warns and flour at 6 kg does not warn", () => {
      const desk = createRationDesk();
      addStock(desk, "flour", 4);
      expect(desk.getLowStockItems()).toContain("flour");

      addStock(desk, "flour", 1);
      expect(desk.getLowStockItems()).toContain("flour");

      addStock(desk, "flour", 1);
      expect(desk.getLowStockItems()).not.toContain("flour");
    });

    it("R14-b: Given no low-stock limit has been confirmed and flour stock is 1 kg, when the stock view is opened, then no warning decision is guessed and stock is unchanged", () => {
      const desk = createRationDesk();
      addStock(desk, "flour", 1);

      expect(desk.getLowStockItems()).toEqual([]);
      expectStock(desk, stockOf({ flour: 1 }));
    });
  });

  describe("R15 - Stock never below 0", () => {
    it("R15-a: Given rice stock is 0 kg, when a volunteer tries to give a Small package, then the distribution is refused with a clear message, nothing is saved, and rice stays 0 kg", () => {
      const { desk, cnic } = readyDesk(4, 31999, stockOf({ flour: 10, sugar: 2, oil: 2, daal: 2 }));
      const before = desk.getStock();

      const result = desk.distribute(cnic, "2026-12-14");

      expectRefusal(result);
      expect(desk.getStock()).toEqual(before);
      expect(desk.getStock().rice).toBe(0);
      expect(desk.getStock().rice).not.toBe(-1);
    });

    it("R15-b: Given rice stock is 1 kg and no ration is given, when the stock view is opened, then rice still shows 1 kg and never 0 kg or -1 kg", () => {
      const desk = createRationDesk();
      addStock(desk, "rice", 1);

      expectStock(desk, stockOf({ rice: 1 }));
    });
  });

  describe("R16 - Only eligible families get ration", () => {
    it("R16-a: Given income 31999 is Rs 7,999.75 per person and stock is enough, when ration is given, then the eligible family gets the Small package", () => {
      const { desk, cnic } = readyDesk(4, 31999, LARGE);

      const result = expectDistribution(desk.distribute(cnic, "2026-12-14"));

      expect(result.package).toEqual(SMALL);
    });

    it("R16-b: Given income 32000 is Rs 8,000 per person and stock is enough, when ration is given, then the eligible family gets the Small package", () => {
      const { desk, cnic } = readyDesk(4, 32000, LARGE);

      const result = expectDistribution(desk.distribute(cnic, "2026-12-14"));

      expect(result.package).toEqual(SMALL);
    });

    it("R16-c: Given income 32001 has status review and stock is enough, when ration is tried, then it is refused with a clear message and nothing is saved", () => {
      const { desk, cnic } = readyDesk(4, 32001, LARGE);
      const before = desk.getStock();

      const result = desk.distribute(cnic, "2026-12-14");

      expectRefusal(result);
      expect(desk.getStock()).toEqual(before);
      expect(distributionCount(desk)).toBe(0);
    });

    it("R16-d: Given income 47999 has status review and stock is enough, when ration is tried, then it is refused with a clear message and nothing is saved", () => {
      const { desk, cnic } = readyDesk(4, 47999, LARGE);
      const before = desk.getStock();

      const result = desk.distribute(cnic, "2026-12-14");

      expectRefusal(result);
      expect(desk.getStock()).toEqual(before);
      expect(distributionCount(desk)).toBe(0);
    });

    it("R16-e: Given income 48000 has status review and stock is enough, when ration is tried, then it is refused with a clear message and nothing is saved", () => {
      const { desk, cnic } = readyDesk(4, 48000, LARGE);
      const before = desk.getStock();

      const result = desk.distribute(cnic, "2026-12-14");

      expectRefusal(result);
      expect(desk.getStock()).toEqual(before);
      expect(distributionCount(desk)).toBe(0);
    });

    it("R16-f: Given income 48001 has status not eligible and stock is enough, when ration is tried, then it is refused with a clear message and nothing is saved", () => {
      const { desk, cnic } = readyDesk(4, 48001, LARGE);
      const before = desk.getStock();

      const result = desk.distribute(cnic, "2026-12-14");

      expectRefusal(result);
      expect(desk.getStock()).toEqual(before);
      expect(distributionCount(desk)).toBe(0);
    });
  });

  describe("R17 - Unregistered CNIC is refused", () => {
    it("R17-a: Given CNIC 42101-9999999-9 is not registered and stock is enough, when ration is tried, then it is refused with a clear message and nothing is saved", () => {
      const desk = createRationDesk();
      fillStock(desk, LARGE);
      const before = desk.getStock();

      const result = desk.distribute("42101-9999999-9", "2026-12-14");

      expectRefusal(result);
      expect(desk.getStock()).toEqual(before);
      expect(distributionCount(desk)).toBe(0);
    });
  });

  describe("R18 - Once a month (placeholder values pending client answer)", () => {
    it("R18-a: If calendar month is confirmed, then a ration on 2026-12-05 refuses the same CNIC on 2026-12-31 and saves nothing", () => {
      const { desk, cnic } = servedDesk("2026-12-05");
      const afterFirst = stockOf({ flour: 10, rice: 5, sugar: 2, oil: 2, daal: 2 });

      const result = desk.distribute(cnic, "2026-12-31");

      expectRefusal(result);
      expectStock(desk, afterFirst);
      expect(distributionCount(desk)).toBe(1);
    });

    it("R18-b: If calendar month is confirmed, then a ration on 2026-12-05 allows the same CNIC on 2027-01-01 when stock is enough", () => {
      const { desk, cnic } = servedDesk("2026-12-05");

      const result = expectDistribution(desk.distribute(cnic, "2027-01-01"));

      expect(result.package).toEqual(SMALL);
      expectStock(desk, stockOf());
      expect(distributionCount(desk)).toBe(2);
    });

    it("R18-c: If a rolling 30-day cooldown is confirmed, then day 29 and day 30 are refused and day 31 is allowed", () => {
      const day29 = servedDesk("2026-12-01");
      const result29 = day29.desk.distribute(day29.cnic, "2026-12-29");
      expectRefusal(result29);
      expectStock(day29.desk, stockOf({ flour: 10, rice: 5, sugar: 2, oil: 2, daal: 2 }));
      expect(distributionCount(day29.desk)).toBe(1);

      const day30 = servedDesk("2026-12-01");
      const result30 = day30.desk.distribute(day30.cnic, "2026-12-30");
      expectRefusal(result30);
      expectStock(day30.desk, stockOf({ flour: 10, rice: 5, sugar: 2, oil: 2, daal: 2 }));
      expect(distributionCount(day30.desk)).toBe(1);

      const day31 = servedDesk("2026-12-01");
      const result31 = expectDistribution(day31.desk.distribute(day31.cnic, "2026-12-31"));
      expect(result31.package).toEqual(SMALL);
      expectStock(day31.desk, stockOf());
      expect(distributionCount(day31.desk)).toBe(2);
    });
  });

  describe("R19 - Correct package or refuse the whole distribution", () => {
    it("R19-a: Given exact Small stock is 10, 5, 2, 2, 2, when ration is given, then the Small package is handed out", () => {
      const { desk, cnic } = readyDesk(4, 31999, SMALL);

      const result = expectDistribution(desk.distribute(cnic, "2026-12-14"));

      expect(result.package).toEqual(SMALL);
    });

    it("R19-b: Given flour stock is 9 and the other Small items are enough, when ration is tried, then the whole distribution is refused and nothing changes", () => {
      const before = stockOf({ flour: 9, rice: 5, sugar: 2, oil: 2, daal: 2 });
      const { desk, cnic } = readyDesk(4, 31999, before);

      const result = desk.distribute(cnic, "2026-12-14");

      expectRefusal(result);
      expectStock(desk, before);
      expect(distributionCount(desk)).toBe(0);
    });

    it("R19-c: Given flour stock is 11 and the other Small items are enough, when ration is given, then 1 kg flour remains", () => {
      const { desk, cnic } = readyDesk(4, 31999, stockOf({ flour: 11, rice: 5, sugar: 2, oil: 2, daal: 2 }));

      const result = expectDistribution(desk.distribute(cnic, "2026-12-14"));

      expect(result.package).toEqual(SMALL);
      expectStock(desk, stockOf({ flour: 1 }));
    });

    it("R19-d: Given oil stock is 3 and the other Large items are enough, when ration is tried, then the whole distribution is refused and nothing changes", () => {
      const before = stockOf({ flour: 20, rice: 10, sugar: 4, oil: 3, daal: 4 });
      const { desk, cnic } = readyDesk(5, 31999, before);

      const result = desk.distribute(cnic, "2026-12-14");

      expectRefusal(result);
      expectStock(desk, before);
      expect(distributionCount(desk)).toBe(0);
    });

    it("R19-e: Given exact Large stock is 20, 10, 4, 4, 4, when ration is given, then every item reaches 0 and never below 0", () => {
      const { desk, cnic } = readyDesk(5, 31999, LARGE);

      const result = expectDistribution(desk.distribute(cnic, "2026-12-14"));

      expect(result.package).toEqual(LARGE);
      expectStock(desk, stockOf());
    });
  });

  describe("R20 - Giving ration reduces stock", () => {
    it("R20-a: Given stock is 12, 7, 3, 3, 3, when a family of 4 gets Small, then stock becomes 2, 2, 1, 1, 1", () => {
      const { desk, cnic } = readyDesk(4, 31999, stockOf({ flour: 12, rice: 7, sugar: 3, oil: 3, daal: 3 }));

      expectDistribution(desk.distribute(cnic, "2026-12-14"));

      expectStock(desk, stockOf({ flour: 2, rice: 2, sugar: 1, oil: 1, daal: 1 }));
    });

    it("R20-b: Given stock is 25, 15, 6, 6, 6, when a family of 5 gets Large, then stock becomes 5, 5, 2, 2, 2", () => {
      const { desk, cnic } = readyDesk(5, 31999, stockOf({ flour: 25, rice: 15, sugar: 6, oil: 6, daal: 6 }));

      expectDistribution(desk.distribute(cnic, "2026-12-14"));

      expectStock(desk, stockOf({ flour: 5, rice: 5, sugar: 2, oil: 2, daal: 2 }));
    });
  });

  describe("R21 - Every ration gets a slip number", () => {
    it("R21-a: Given the desk has recorded 0 slips, when ration is given, then exactly 1 slip exists with a non-empty number", () => {
      const { desk, cnic } = readyDesk(4, 31999, LARGE);
      expect(distributionCount(desk)).toBe(0);

      const result = expectDistribution(desk.distribute(cnic, "2026-12-14"));

      expect(result.slip.trim()).not.toBe("");
      expect(distributionCount(desk)).toBe(1);
    });
  });
});
