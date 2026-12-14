import { describe, expect, it } from "vitest";
import { createRationDesk, maskCnic, type Result } from "../lib/ration-desk";

const validFamily = {
  name: "Amina Bibi",
  cnic: "42101-1234567-1",
  phone: "03001234567",
  area: "Lyari",
  members: 4,
  income: 20000,
};

function expectRefusal(result: Result): void {
  expect(result.ok).toBe(false);
  if (!result.ok) {
    expect(result.error).toMatch(/\S/);
  }
}

describe("Feature 1: Families (R1-R10)", () => {
  it("R1-a: Given a volunteer enters an empty head-of-family name, when they save the family, then registration is refused with a clear message and nothing is saved", () => {
    const desk = createRationDesk();

    const result = desk.registerFamily({ ...validFamily, name: "" });

    expectRefusal(result);
    expect(desk.getFamily(validFamily.cnic)).toBeUndefined();
  });

  it("R2-a: Given a CNIC is missing one digit before the last dash, when saving the family, then registration is refused with a clear message and nothing is saved", () => {
    const desk = createRationDesk();
    const invalidCnic = "42101-123456-1";

    const result = desk.registerFamily({ ...validFamily, cnic: invalidCnic });

    expectRefusal(result);
    expect(desk.getFamily(invalidCnic)).toBeUndefined();
  });

  it("R2-b: Given a CNIC is in valid format 42101-1234567-1, when saving the family, then the family is saved", () => {
    const desk = createRationDesk();

    const result = desk.registerFamily({ ...validFamily, cnic: "42101-1234567-1" });

    expect(result.ok).toBe(true);
    expect(desk.getFamily("42101-1234567-1")).toMatchObject({
      name: "Amina Bibi",
      cnic: "42101-1234567-1",
      phone: "03001234567",
      area: "Lyari",
      members: 4,
      income: 20000,
    });
  });

  it("R3-a: Given a phone has 10 digits, when saving the family, then registration is refused with a clear message and nothing is saved", () => {
    const desk = createRationDesk();

    const result = desk.registerFamily({ ...validFamily, phone: "0300123456" });

    expectRefusal(result);
    expect(desk.getFamily(validFamily.cnic)).toBeUndefined();
  });

  it("R3-b: Given a phone has 11 digits but does not start with 03, when saving the family, then registration is refused with a clear message and nothing is saved", () => {
    const desk = createRationDesk();

    const result = desk.registerFamily({ ...validFamily, phone: "04101234567" });

    expectRefusal(result);
    expect(desk.getFamily(validFamily.cnic)).toBeUndefined();
  });

  it("R4-a: Given an area is outside the allowed list, when saving the family, then registration is refused with a clear message and nothing is saved", () => {
    const desk = createRationDesk();

    const result = desk.registerFamily({ ...validFamily, area: "Saddar" });

    expectRefusal(result);
    expect(desk.getFamily(validFamily.cnic)).toBeUndefined();
  });

  it("R4-b: Given an allowed area Korangi is selected, when saving the family, then the family is saved", () => {
    const desk = createRationDesk();

    const result = desk.registerFamily({ ...validFamily, area: "Korangi" });

    expect(result.ok).toBe(true);
    expect(desk.getFamily(validFamily.cnic)?.area).toBe("Korangi");
  });

  it("R5-a: Given members is 0 (just below lower limit), when saving the family, then registration is refused with a clear message and nothing is saved", () => {
    const desk = createRationDesk();

    const result = desk.registerFamily({ ...validFamily, members: 0 });

    expectRefusal(result);
    expect(desk.getFamily(validFamily.cnic)).toBeUndefined();
  });

  it("R5-b: Given members is 1 (lower limit), when saving the family, then the family is saved", () => {
    const desk = createRationDesk();

    const result = desk.registerFamily({ ...validFamily, members: 1, income: 8000 });

    expect(result.ok).toBe(true);
    expect(desk.getFamily(validFamily.cnic)?.members).toBe(1);
  });

  it("R5-c: Given members is 20 (upper limit), when saving the family, then the family is saved", () => {
    const desk = createRationDesk();

    const result = desk.registerFamily({ ...validFamily, members: 20, income: 160000 });

    expect(result.ok).toBe(true);
    expect(desk.getFamily(validFamily.cnic)?.members).toBe(20);
  });

  it("R5-d: Given members is 21 (just above upper limit), when saving the family, then registration is refused with a clear message and nothing is saved", () => {
    const desk = createRationDesk();

    const result = desk.registerFamily({ ...validFamily, members: 21 });

    expectRefusal(result);
    expect(desk.getFamily(validFamily.cnic)).toBeUndefined();
  });

  it("R5-e: Given members is 2.5 (not a whole number), when saving the family, then registration is refused with a clear message and nothing is saved", () => {
    const desk = createRationDesk();

    const result = desk.registerFamily({ ...validFamily, members: 2.5 });

    expectRefusal(result);
    expect(desk.getFamily(validFamily.cnic)).toBeUndefined();
  });

  it("R6-a: Given monthly income is 20000.5 (not a whole number), when saving the family, then registration is refused with a clear message and nothing is saved", () => {
    const desk = createRationDesk();

    const result = desk.registerFamily({ ...validFamily, income: 20000.5 });

    expectRefusal(result);
    expect(desk.getFamily(validFamily.cnic)).toBeUndefined();
  });

  it("R6-b: Given monthly income is -1 (negative), when saving the family, then registration is refused with a clear message and nothing is saved", () => {
    const desk = createRationDesk();

    const result = desk.registerFamily({ ...validFamily, income: -1 });

    expectRefusal(result);
    expect(desk.getFamily(validFamily.cnic)).toBeUndefined();
  });

  it("R7-a: Given a family with CNIC 42101-1234567-1 is already saved, when registering another family with the same CNIC, then registration is refused with a clear message and nothing is saved", () => {
    const desk = createRationDesk();
    const first = desk.registerFamily({ ...validFamily });

    const result = desk.registerFamily({
      name: "Farzana Begum",
      cnic: "42101-1234567-1",
      phone: "03009876543",
      area: "Malir",
      members: 3,
      income: 15000,
    });

    expect(first.ok).toBe(true);
    expectRefusal(result);
    expect(desk.getFamily("42101-1234567-1")).toMatchObject({
      name: "Amina Bibi",
      phone: "03001234567",
      area: "Lyari",
      members: 4,
      income: 20000,
    });
  });

  it("R8-a: Given members 4 and income 31999 (7999.75 per person, just below 8000), when saving the family, then status is eligible", () => {
    const desk = createRationDesk();

    const result = desk.registerFamily({ ...validFamily, members: 4, income: 31999 });

    expect(result).toEqual({ ok: true, status: "eligible" });
    expect(desk.getFamily(validFamily.cnic)?.status).toBe("eligible");
  });

  it("R8-b: Given members 4 and income 32000 (8000 per person, at 8000), when saving the family, then status is eligible", () => {
    const desk = createRationDesk();

    const result = desk.registerFamily({ ...validFamily, members: 4, income: 32000 });

    expect(result).toEqual({ ok: true, status: "eligible" });
    expect(desk.getFamily(validFamily.cnic)?.status).toBe("eligible");
  });

  it("R8-c: Given members 4 and income 32001 (8000.25 per person, just above 8000), when saving the family, then status is review", () => {
    const desk = createRationDesk();

    const result = desk.registerFamily({ ...validFamily, members: 4, income: 32001 });

    expect(result).toEqual({ ok: true, status: "review" });
    expect(desk.getFamily(validFamily.cnic)?.status).toBe("review");
  });

  it("R8-d: Given members 4 and income 47999 (11999.75 per person, just below 12000), when saving the family, then status is review", () => {
    const desk = createRationDesk();

    const result = desk.registerFamily({ ...validFamily, members: 4, income: 47999 });

    expect(result).toEqual({ ok: true, status: "review" });
    expect(desk.getFamily(validFamily.cnic)?.status).toBe("review");
  });

  it("R8-e: Given members 4 and income 48000 (12000 per person, at 12000), when saving the family, then status is review", () => {
    const desk = createRationDesk();

    const result = desk.registerFamily({ ...validFamily, members: 4, income: 48000 });

    expect(result).toEqual({ ok: true, status: "review" });
    expect(desk.getFamily(validFamily.cnic)?.status).toBe("review");
  });

  it("R8-f: Given members 4 and income 48001 (12000.25 per person, just above 12000), when saving the family, then status is not eligible", () => {
    const desk = createRationDesk();

    const result = desk.registerFamily({ ...validFamily, members: 4, income: 48001 });

    expect(result).toEqual({ ok: true, status: "not_eligible" });
    expect(desk.getFamily(validFamily.cnic)?.status).toBe("not_eligible");
  });

  it("R9-a: Given a saved family CNIC 42101-1234567-1, when the CNIC is shown, then it is masked as 42101-*******-1", () => {
    expect(maskCnic("42101-1234567-1")).toBe("42101-*******-1");
  });

  it("R10-a: Given no families are saved, when an invalid registration is attempted, then it is refused with a clear message and the number of saved families remains 0", () => {
    const desk = createRationDesk();

    const result = desk.registerFamily({ ...validFamily, cnic: "42101-123456-1" });

    expectRefusal(result);
    expect(desk.getFamily("42101-123456-1")).toBeUndefined();
    expect(desk.getFamily(validFamily.cnic)).toBeUndefined();

    const saved = desk.getData() as { families?: unknown[] } | undefined;
    if (saved && Array.isArray(saved.families)) {
      expect(saved.families).toHaveLength(0);
    }
  });

  it("R10-b: Given a family is already saved, when another registration uses the same CNIC but invalid phone, then refusal shows clear message and existing record remains unchanged with no second family saved", () => {
    const desk = createRationDesk();
    const first = desk.registerFamily({ ...validFamily });

    const result = desk.registerFamily({
      ...validFamily,
      name: "Farzana Begum",
      phone: "12345",
      area: "Malir",
      members: 3,
      income: 15000,
    });

    expect(first.ok).toBe(true);
    expectRefusal(result);

    expect(desk.getFamily("42101-1234567-1")).toEqual({
      name: "Amina Bibi",
      cnic: "42101-1234567-1",
      phone: "03001234567",
      area: "Lyari",
      members: 4,
      income: 20000,
      status: "eligible",
    });

    const saved = desk.getData() as { families?: unknown[] } | undefined;
    if (saved && Array.isArray(saved.families)) {
      expect(saved.families).toHaveLength(1);
    }
  });

  it("R2-b (saved data): Given a saved desk, when a new desk is made from its data, then the saved family is still available", () => {
    const firstDesk = createRationDesk();
    const first = firstDesk.registerFamily({ ...validFamily });

    const reloadedDesk = createRationDesk(firstDesk.getData());

    expect(first).toEqual({ ok: true, status: "eligible" });
    expect(reloadedDesk.getFamily(validFamily.cnic)).toEqual({
      ...validFamily,
      status: "eligible",
    });
  });

  it("R7-a (saved data): Given a family was saved in a previous desk, when the same CNIC is registered after reload, then registration is refused and nothing changes", () => {
    const firstDesk = createRationDesk();
    expect(firstDesk.registerFamily({ ...validFamily }).ok).toBe(true);

    const reloadedDesk = createRationDesk(firstDesk.getData());
    const result = reloadedDesk.registerFamily({
      name: "Farzana Begum",
      cnic: validFamily.cnic,
      phone: "03009876543",
      area: "Malir",
      members: 3,
      income: 15000,
    });

    expectRefusal(result);
    expect(reloadedDesk.getFamily(validFamily.cnic)).toMatchObject({
      name: "Amina Bibi",
      cnic: validFamily.cnic,
    });
    const saved = reloadedDesk.getData() as { families?: unknown[] } | undefined;
    if (saved && Array.isArray(saved.families)) {
      expect(saved.families).toHaveLength(1);
    }
  });
});
