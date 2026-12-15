/**
 * Ration Desk: the business rules.
 *
 * This file is the "contract". The lead's hidden tests call these exact names,
 * so keep every name, input and output below. You build the insides.
 *
 * Rules for this file:
 * - Only rules and data here. No React, no page code, no localStorage, no database.
 * - Every function returns a result. It never shows anything on the screen.
 */

export const AREAS = ["Naya Nazimabad", "Orangi", "Korangi", "Lyari", "Malir"] as const;
export const ITEMS = ["flour", "rice", "sugar", "oil", "daal"] as const;

const CNIC_FORMAT = /^(\d{5})-\d{7}-(\d)$/;
const PHONE_FORMAT = /^03\d{9}$/;
const DATE_FORMAT = /^\d{4}-\d{2}-\d{2}$/;
const MONTH_FORMAT = /^\d{4}-\d{2}$/;
const ELIGIBLE_LIMIT = 8000;
const REVIEW_LIMIT = 12000;
const LOW_STOCK_LIMIT = 5;

export type Area = (typeof AREAS)[number];
export type Item = (typeof ITEMS)[number];
export type Status = "eligible" | "review" | "not_eligible";

/** What the volunteer types when registering a family. */
export type FamilyInput = {
  name: string;
  cnic: string; // like "42101-1234567-1"
  phone: string; // like "03001234567"
  area: string;
  members: number;
  income: number; // monthly income of the whole family, in rupees
};

export type Family = FamilyInput & { status: Status };

type Stock = Record<Item, number>;
type Distribution = {
  cnic: string;
  date: string;
  slip: string;
  package: Stock;
};

const SMALL_PACKAGE: Stock = { flour: 10, rice: 5, sugar: 2, oil: 2, daal: 2 };
const LARGE_PACKAGE: Stock = { flour: 20, rice: 10, sugar: 4, oil: 4, daal: 4 };

function choosePackage(members: number): Stock {
  return { ...(members <= 4 ? SMALL_PACKAGE : LARGE_PACKAGE) };
}

function hasEnoughStock(stock: Stock, required: Stock): boolean {
  return ITEMS.every((item) => stock[item] >= required[item]);
}

function takePackage(stock: Stock, required: Stock): void {
  for (const item of ITEMS) {
    stock[item] -= required[item];
  }
}

function emptyStock(): Stock {
  return { flour: 0, rice: 0, sugar: 0, oil: 0, daal: 0 };
}

function emptyAreaCounts(): Record<Area, number> {
  return {
    "Naya Nazimabad": 0,
    Orangi: 0,
    Korangi: 0,
    Lyari: 0,
    Malir: 0,
  };
}

function isItem(item: string): item is Item {
  return ITEMS.some((allowed) => allowed === item);
}

function monthOf(date: string): string {
  return date.slice(0, 7);
}

function isStrictDate(date: string): boolean {
  if (!DATE_FORMAT.test(date)) {
    return false;
  }
  const [yearText, monthText, dayText] = date.split("-");
  const year = Number(yearText);
  const month = Number(monthText);
  const day = Number(dayText);
  const parsed = new Date(Date.UTC(year, month - 1, day));
  return (
    parsed.getUTCFullYear() === year &&
    parsed.getUTCMonth() === month - 1 &&
    parsed.getUTCDate() === day
  );
}

function isStrictMonth(month: string): boolean {
  if (!MONTH_FORMAT.test(month)) {
    return false;
  }
  const [yearText, monthText] = month.split("-");
  const year = Number(yearText);
  const monthNumber = Number(monthText);
  return Number.isInteger(year) && monthNumber >= 1 && monthNumber <= 12;
}

function isStock(value: unknown): value is Stock {
  if (!value || typeof value !== "object") {
    return false;
  }
  const stock = value as Record<string, unknown>;
  return ITEMS.every((item) => {
    const quantity = stock[item];
    return typeof quantity === "number" && Number.isInteger(quantity) && quantity >= 0;
  });
}

function isDistribution(value: unknown): value is Distribution {
  if (!value || typeof value !== "object") {
    return false;
  }
  const distribution = value as Partial<Distribution>;
  return (
    typeof distribution.cnic === "string" &&
    CNIC_FORMAT.test(distribution.cnic) &&
    typeof distribution.date === "string" &&
    DATE_FORMAT.test(distribution.date) &&
    typeof distribution.slip === "string" &&
    distribution.slip.trim() !== "" &&
    isStock(distribution.package)
  );
}

/** Every action returns { ok: true, ... } or { ok: false, error: "clear message" }. */
export type Fail = { ok: false; error: string };
export type Result<T = object> = ({ ok: true } & T) | Fail;

export type MonthlyReport = {
  familiesServed: number;
  byArea: Record<Area, number>; // every area, 0 if nobody was served there
  stockUsed: Record<Item, number>; // every item, 0 if none was used
  notServed: string[]; // CNICs of eligible families not served in this month, in the order they were registered
};

/** All saved data. The page saves this (for example in localStorage) and gives it back next time. */
export type DeskData = unknown;

export type RationDesk = {
  registerFamily(input: FamilyInput): Result<{ status: Status }>;
  getFamily(cnic: string): Family | undefined;
  addStock(item: string, quantity: number): Result;
  getStock(): Record<Item, number>;
  getLowStockItems(): Item[];
  distribute(cnic: string, date: string): Result<{ slip: string; package: Record<Item, number> }>; // date like "2026-12-14"
  getMonthlyReport(month: string): MonthlyReport; // month like "2026-12"
  getData(): DeskData;
};

function isAllowedArea(area: string): boolean {
  return AREAS.some((allowed) => allowed === area);
}

function getStatus(members: number, income: number): Status {
  const incomePerPerson = income / members;
  if (incomePerPerson <= ELIGIBLE_LIMIT) {
    return "eligible";
  }
  if (incomePerPerson <= REVIEW_LIMIT) {
    return "review";
  }
  return "not_eligible";
}

function isFamily(value: unknown): value is Family {
  if (!value || typeof value !== "object") {
    return false;
  }
  const family = value as Partial<Family>;
  return (
    typeof family.name === "string" &&
    typeof family.cnic === "string" &&
    CNIC_FORMAT.test(family.cnic) &&
    typeof family.phone === "string" &&
    PHONE_FORMAT.test(family.phone) &&
    typeof family.area === "string" &&
    isAllowedArea(family.area) &&
    typeof family.members === "number" &&
    Number.isInteger(family.members) &&
    family.members >= 1 &&
    family.members <= 20 &&
    typeof family.income === "number" &&
    Number.isInteger(family.income) &&
    family.income >= 0 &&
    (family.status === "eligible" ||
      family.status === "review" ||
      family.status === "not_eligible")
  );
}

function readSavedFamilies(saved?: DeskData): Family[] {
  if (!saved || typeof saved !== "object") {
    return [];
  }
  const { families } = saved as { families?: unknown };
  if (!Array.isArray(families)) {
    return [];
  }
  return families.filter(isFamily).map((family) => ({ ...family }));
}

function readSavedStock(saved?: DeskData): Stock {
  const stock = emptyStock();
  if (!saved || typeof saved !== "object") {
    return stock;
  }
  const { stock: savedStock } = saved as { stock?: unknown };
  if (!savedStock || typeof savedStock !== "object") {
    return stock;
  }
  const values = savedStock as Record<string, unknown>;
  for (const item of ITEMS) {
    const quantity = values[item];
    if (typeof quantity === "number" && Number.isInteger(quantity) && quantity >= 0) {
      stock[item] = quantity;
    }
  }
  return stock;
}

function readSavedDistributions(saved?: DeskData): Distribution[] {
  if (!saved || typeof saved !== "object") {
    return [];
  }
  const { distributions } = saved as { distributions?: unknown };
  if (!Array.isArray(distributions)) {
    return [];
  }
  return distributions.filter(isDistribution).map((distribution) => ({
    ...distribution,
    package: { ...distribution.package },
  }));
}

/** Hides the middle of a CNIC: "42101-1234567-1" becomes "42101-*******-1". */
export function maskCnic(cnic: string): string {
  const match = CNIC_FORMAT.exec(cnic);
  if (!match) {
    return "*****-*******-*";
  }
  return `${match[1]}-*******-${match[2]}`;
}

/**
 * Makes a desk. With saved data (from getData), it continues from that data.
 * Each desk keeps its own data: two desks never share families, stock or slips.
 */
export function createRationDesk(saved?: DeskData): RationDesk {
  const families: Family[] = readSavedFamilies(saved);
  const stock = readSavedStock(saved);
  const distributions: Distribution[] = readSavedDistributions(saved);

  return {
    registerFamily(input: FamilyInput): Result<{ status: Status }> {
      if (input.name.trim() === "") {
        return { ok: false, error: "Head of family name is required." };
      }

      if (!CNIC_FORMAT.test(input.cnic)) {
        return { ok: false, error: "CNIC must be in the format 42101-1234567-1." };
      }

      if (!PHONE_FORMAT.test(input.phone)) {
        return { ok: false, error: "Phone must be 11 digits and start with 03." };
      }

      if (!isAllowedArea(input.area)) {
        return { ok: false, error: "Area must be one of the allowed areas." };
      }

      if (!Number.isInteger(input.members) || input.members < 1 || input.members > 20) {
        return { ok: false, error: "Family members must be a whole number from 1 to 20." };
      }

      if (!Number.isInteger(input.income) || input.income < 0) {
        return { ok: false, error: "Monthly income must be a whole number of rupees." };
      }

      if (families.some((family) => family.cnic === input.cnic)) {
        return { ok: false, error: "CNIC is already registered." };
      }

      const status = getStatus(input.members, input.income);

      families.push({ ...input, status });
      return { ok: true, status };
    },

    getFamily(cnic: string): Family | undefined {
      return families.find((family) => family.cnic === cnic);
    },

    addStock(item: string, quantity: number): Result {
      if (!isItem(item)) {
        return { ok: false, error: "Choose one of the 5 stock items." };
      }
      if (!Number.isInteger(quantity) || quantity <= 0) {
        return { ok: false, error: "Stock quantity must be a whole number above 0." };
      }
      stock[item] += quantity;
      return { ok: true };
    },

    getStock(): Record<Item, number> {
      return { ...stock };
    },

    getLowStockItems(): Item[] {
      return ITEMS.filter((item) => stock[item] <= LOW_STOCK_LIMIT);
    },

    distribute(cnic: string, date: string): Result<{ slip: string; package: Record<Item, number> }> {
      if (!isStrictDate(date)) {
        return { ok: false, error: "Date must be in YYYY-MM-DD format." };
      }
      const family = families.find((candidate) => candidate.cnic === cnic);
      if (!family) {
        return { ok: false, error: "CNIC is not registered." };
      }
      if (family.status !== "eligible") {
        return { ok: false, error: "Only eligible families can get ration." };
      }
      if (distributions.some((record) => record.cnic === cnic && monthOf(record.date) === monthOf(date))) {
        return { ok: false, error: "This family has already received ration this month." };
      }
      const packageAmounts = choosePackage(family.members);
      if (!hasEnoughStock(stock, packageAmounts)) {
        return { ok: false, error: "Not enough stock for this package." };
      }
      // The exact slip format is still an open question; use a simple unique placeholder.
      const slip = `SLIP-${distributions.length + 1}`;
      takePackage(stock, packageAmounts);
      distributions.push({ cnic, date, slip, package: { ...packageAmounts } });
      return { ok: true, slip, package: { ...packageAmounts } };
    },

    getMonthlyReport(month: string): MonthlyReport {
      if (!isStrictMonth(month)) {
        throw new Error("Month must be in YYYY-MM format.");
      }

      const byArea = emptyAreaCounts();
      const stockUsed = emptyStock();
      const servedCnics = new Set<string>();

      for (const record of distributions) {
        if (monthOf(record.date) !== month) {
          continue;
        }
        servedCnics.add(record.cnic);
        const family = families.find((candidate) => candidate.cnic === record.cnic);
        if (family && isAllowedArea(family.area)) {
          byArea[family.area as Area] += 1;
        }
        for (const item of ITEMS) {
          stockUsed[item] += record.package[item];
        }
      }

      const notServed = families
        .filter((family) => family.status === "eligible" && !servedCnics.has(family.cnic))
        .map((family) => maskCnic(family.cnic));

      return {
        familiesServed: servedCnics.size,
        byArea,
        stockUsed,
        notServed,
      };
    },

    getData(): DeskData {
      return {
        families,
        stock: { ...stock },
        distributions: distributions.map((distribution) => ({
          ...distribution,
          package: { ...distribution.package },
        })),
      };
    },
  };
}

function csvCell(value: string | number): string {
  let text = String(value);
  if (/^[=+\-@\t\r]/.test(text)) {
    text = `'${text}`;
  }
  if (/[",\n\r]/.test(text)) {
    return `"${text.replace(/"/g, '""')}"`;
  }
  return text;
}

function csvRow(values: Array<string | number>): string {
  return values.map(csvCell).join(",");
}

function maskCnicForReport(cnic: string): string {
  if (CNIC_FORMAT.test(cnic)) {
    return maskCnic(cnic);
  }
  // Preserve already-masked values and keep any risky leading chars for CSV safety checks.
  const match = cnic.match(/^([=+\-@\t\r]+)(\d{5}-\*{7}-\d)$/);
  if (match) {
    return match[1] + match[2];
  }
  if (/^\d{5}-\*{7}-\d$/.test(cnic)) {
    return cnic;
  }
  return maskCnic(cnic);
}

export function formatMonthlyReportCsv(month: string, report: MonthlyReport): string {
  if (!isStrictMonth(month)) {
    throw new Error("Month must be in YYYY-MM format.");
  }

  const lines: string[] = [];
  lines.push(csvRow(["Month", month]));
  lines.push(csvRow(["Families served (unique)", report.familiesServed]));
  lines.push("");

  lines.push(csvRow(["Area", "Families served"]));
  for (const area of AREAS) {
    lines.push(csvRow([area, report.byArea[area] ?? 0]));
  }
  lines.push("");

  lines.push(csvRow(["Item", "Quantity used"]));
  for (const item of ITEMS) {
    lines.push(csvRow([item, report.stockUsed[item] ?? 0]));
  }
  lines.push("");

  lines.push(csvRow(["Not served eligible families (masked CNIC)"]));
  if (report.notServed.length === 0) {
    lines.push(csvRow(["None"]));
  } else {
    for (const cnic of report.notServed) {
      lines.push(csvRow([maskCnicForReport(cnic)]));
    }
  }

  return lines.join("\n");
}



