"use client";

import { useState, type FormEvent } from "react";
import {
  AREAS,
  maskCnic,
  type Family,
  type FamilyInput,
  type RationDesk,
  type Status,
} from "../lib/ration-desk";

const STATUS_LABELS: Record<Status, string> = {
  eligible: "Eligible",
  review: "Review",
  not_eligible: "Not eligible",
};

type FormState = {
  name: string;
  cnic: string;
  phone: string;
  area: string;
  members: string;
  income: string;
};

type Feedback = { kind: "error" | "success"; text: string } | null;

const emptyForm: FormState = {
  name: "",
  cnic: "",
  phone: "",
  area: AREAS[0],
  members: "",
  income: "",
};

function numberOrInvalid(value: string): number {
  return value.trim() === "" ? Number.NaN : Number(value);
}

type Props = {
  desk: RationDesk;
  loaded: boolean;
  onSaved: () => void;
};

export default function FamiliesPanel({ desk, loaded, onSaved }: Props) {
  const [form, setForm] = useState<FormState>(emptyForm);
  const [feedback, setFeedback] = useState<Feedback>(null);

  const data = desk.getData() as { families?: Family[] } | null;
  const families = Array.isArray(data?.families) ? data.families : [];

  function updateField(field: keyof FormState, value: string): void {
    setForm((current) => ({ ...current, [field]: value }));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    setFeedback(null);

    const input: FamilyInput = {
      name: form.name,
      cnic: form.cnic,
      phone: form.phone,
      area: form.area,
      members: numberOrInvalid(form.members),
      income: numberOrInvalid(form.income),
    };

    const result = desk.registerFamily(input);
    if (!result.ok) {
      setFeedback({ kind: "error", text: result.error });
      return;
    }

    onSaved();
    setForm(emptyForm);
    setFeedback({
      kind: "success",
      text: `Family saved. Status: ${STATUS_LABELS[result.status]}.`,
    });
  }

  return (
    <section className="families-grid">
      <form className="card" onSubmit={handleSubmit} noValidate>
        <h2>Register family</h2>

        <div className="field">
          <label htmlFor="name">Head of family name</label>
          <input
            id="name"
            value={form.name}
            onChange={(event) => updateField("name", event.target.value)}
            autoComplete="off"
          />
        </div>

        <div className="field">
          <label htmlFor="cnic">CNIC</label>
          <input
            id="cnic"
            value={form.cnic}
            onChange={(event) => updateField("cnic", event.target.value)}
            placeholder="42101-*******-1"
            autoComplete="off"
          />
          <p className="hint" id="cnic-help">
            Enter 5 digits, a dash, 7 digits, a dash, and 1 digit.
          </p>
        </div>

        <div className="field">
          <label htmlFor="phone">Phone</label>
          <input
            id="phone"
            value={form.phone}
            onChange={(event) => updateField("phone", event.target.value)}
            placeholder="03001234567"
            inputMode="numeric"
            autoComplete="off"
          />
        </div>

        <div className="field">
          <label htmlFor="area">Area</label>
          <select
            id="area"
            value={form.area}
            onChange={(event) => updateField("area", event.target.value)}
          >
            {AREAS.map((area) => (
              <option key={area} value={area}>
                {area}
              </option>
            ))}
          </select>
        </div>

        <div className="field-row">
          <div className="field">
            <label htmlFor="members">Members</label>
            <input
              id="members"
              type="number"
              value={form.members}
              onChange={(event) => updateField("members", event.target.value)}
              placeholder="1 to 20"
            />
          </div>

          <div className="field">
            <label htmlFor="income">Monthly income (Rs)</label>
            <input
              id="income"
              type="number"
              value={form.income}
              onChange={(event) => updateField("income", event.target.value)}
              placeholder="Whole rupees"
            />
          </div>
        </div>

        <button type="submit" disabled={!loaded}>
          Register family
        </button>

        {feedback && (
          <p
            className={feedback.kind === "error" ? "feedback error" : "feedback success"}
            role={feedback.kind === "error" ? "alert" : "status"}
          >
            {feedback.text}
          </p>
        )}
      </form>

      <div className="card">
        <h2>Registered families</h2>
        {!loaded ? (
          <p>Loading saved families...</p>
        ) : families.length === 0 ? (
          <p>No families registered yet.</p>
        ) : (
          <ul className="family-list">
            {families.map((family, index) => (
              <li className="family-item" key={index}>
                <div className="family-heading">
                  <strong>{family.name}</strong>
                  <span className={`status status-${family.status.replace("_", "-")}`}>
                    {STATUS_LABELS[family.status]}
                  </span>
                </div>
                <dl>
                  <div>
                    <dt>CNIC</dt>
                    <dd>{maskCnic(family.cnic)}</dd>
                  </div>
                  <div>
                    <dt>Area</dt>
                    <dd>{family.area}</dd>
                  </div>
                  <div>
                    <dt>Members</dt>
                    <dd>{family.members}</dd>
                  </div>
                  <div>
                    <dt>Monthly income</dt>
                    <dd>Rs {family.income}</dd>
                  </div>
                </dl>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
