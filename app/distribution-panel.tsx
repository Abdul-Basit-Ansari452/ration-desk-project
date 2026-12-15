"use client";

import { useState, type FormEvent } from "react";
import { ITEMS, type Item, type RationDesk } from "../lib/ration-desk";

type Feedback = { kind: "error" | "success"; text: string } | null;

const ITEM_LABELS: Record<Item, string> = {
  flour: "Flour (kg)",
  rice: "Rice (kg)",
  sugar: "Sugar (kg)",
  oil: "Oil (litres)",
  daal: "Daal (kg)",
};

type Props = {
  desk: RationDesk;
  loaded: boolean;
  onSaved: () => void;
};

type IssuedSlip = {
  slip: string;
  package: Record<Item, number>;
};

export default function DistributionPanel({ desk, loaded, onSaved }: Props) {
  const [cnic, setCnic] = useState("");
  const [date, setDate] = useState("");
  const [feedback, setFeedback] = useState<Feedback>(null);
  const [issued, setIssued] = useState<IssuedSlip | null>(null);

  function handleSubmit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    setFeedback(null);
    setIssued(null);

    const result = desk.distribute(cnic, date);
    if (!result.ok) {
      setFeedback({ kind: "error", text: result.error });
      return;
    }

    onSaved();
    setIssued({ slip: result.slip, package: result.package });
    setFeedback({ kind: "success", text: `Ration given. Slip number: ${result.slip}.` });
    setCnic("");
    setDate("");
  }

  return (
    <section className="card">
      <h2>Give ration</h2>

      <form className="distribution-form" onSubmit={handleSubmit} noValidate>
        <div className="field">
          <label htmlFor="dist-cnic">Family CNIC</label>
          <input
            id="dist-cnic"
            value={cnic}
            onChange={(event) => setCnic(event.target.value)}
            placeholder="42101-1234567-1"
            autoComplete="off"
          />
          <p className="hint">Enter the family CNIC. CNICs are shown masked in records.</p>
        </div>

        <div className="field">
          <label htmlFor="dist-date">Distribution date</label>
          <input
            id="dist-date"
            type="date"
            value={date}
            onChange={(event) => setDate(event.target.value)}
          />
        </div>

        <button type="submit" disabled={!loaded}>
          Give ration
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

      {issued && (
        <div className="slip-card" aria-label="Issued ration slip">
          <h3 className="section-subtitle">Slip details</h3>
          <p>
            <strong>Slip number:</strong> {issued.slip}
          </p>
          <ul className="stock-list">
            {ITEMS.map((item) => (
              <li className="stock-item" key={item}>
                <span className="stock-name">{ITEM_LABELS[item]}</span>
                <span className="stock-amount">{issued.package[item]}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
