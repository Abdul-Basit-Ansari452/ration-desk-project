"use client";

import { useState, type FormEvent } from "react";
import { ITEMS, maskCnic, type Item, type RationDesk } from "../lib/ration-desk";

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

type DistributionRecord = {
  cnic: string;
  date: string;
  slip: string;
  package: Record<Item, number>;
};

function distributionsFrom(desk: RationDesk): DistributionRecord[] {
  const data = desk.getData() as { distributions?: DistributionRecord[] } | null;
  return Array.isArray(data?.distributions) ? data.distributions : [];
}

export default function DistributionPanel({ desk, loaded, onSaved }: Props) {
  const [cnic, setCnic] = useState("");
  const [date, setDate] = useState("");
  const [feedback, setFeedback] = useState<Feedback>(null);
  const [issued, setIssued] = useState<IssuedSlip | null>(null);

  const distributions = distributionsFrom(desk);
  const latestSlip = distributions.length > 0 ? distributions[distributions.length - 1].slip : "—";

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
    <div className="desk-grid">
      <section className="kpi-grid" aria-label="Distribution summary">
        <div className="kpi-card">
          <p className="kpi-label">Distributions recorded</p>
          <p className="kpi-value">{distributions.length}</p>
          <p className="kpi-note">Total slips issued</p>
        </div>
        <div className="kpi-card">
          <p className="kpi-label">Latest slip</p>
          <p className="kpi-value" style={{ fontSize: 22 }}>{latestSlip}</p>
          <p className="kpi-note">Most recent distribution</p>
        </div>
      </section>

      <section className="card">
        <h2>Give ration</h2>
        <p className="hint" style={{ marginBottom: 14 }}>Enter a registered eligible family CNIC and distribution date.</p>

        <form className="distribution-form" onSubmit={handleSubmit} noValidate>
          <div className="field">
            <label htmlFor="dist-cnic">Family CNIC</label>
            <input
              id="dist-cnic"
              value={cnic}
              onChange={(event) => setCnic(event.target.value)}
              placeholder="42101-*******-1"
              autoComplete="off"
            />
            <p className="hint">CNICs are shown masked in records.</p>
          </div>

          <div className="field">
            <label htmlFor="dist-date">Distribution date</label>
            <input
              id="dist-date"
              type="date"
              value={date}
              onChange={(event) => setDate(event.target.value)}
            />
            <p className="hint">Use a valid date (YYYY-MM-DD).</p>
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
          <div className="slip-card" aria-label="Issued ration slip" style={{ marginTop: 16 }}>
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

      <section className="card">
        <h2>Distribution history</h2>
        {!loaded ? (
          <p className="empty-state">Loading distributions...</p>
        ) : distributions.length === 0 ? (
          <p className="empty-state">No ration given yet.</p>
        ) : (
          <ul className="family-list">
            {distributions.map((record, index) => (
              <li className="family-item" key={`${record.slip}-${index}`}>
                <div className="family-heading">
                  <strong>Slip {record.slip}</strong>
                  <span className="status status-eligible">{record.date}</span>
                </div>
                <dl>
                  <div>
                    <dt>CNIC</dt>
                    <dd>{maskCnic(record.cnic)}</dd>
                  </div>
                  <div>
                    <dt>Package</dt>
                    <dd>
                      {ITEMS.map((item) => `${ITEM_LABELS[item].split(" ")[0]} ${record.package[item]}`).join(
                        ", ",
                      )}
                    </dd>
                  </div>
                </dl>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
