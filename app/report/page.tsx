"use client";

import { useEffect, useState } from "react";
import {
  createRationDesk,
  formatMonthlyReportCsv,
  type MonthlyReport,
  type RationDesk,
} from "../../lib/ration-desk";
import DeskNav from "../desk-nav";
import { loadDesk } from "../desk-storage";

type ReportState = ({ month: string } & MonthlyReport) | null;

function isStrictMonth(value: string): boolean {
  if (!/^\d{4}-\d{2}$/.test(value)) return false;
  const m = Number(value.slice(5, 7));
  return m >= 1 && m <= 12;
}

export default function ReportPage() {
  const [desk, setDesk] = useState<RationDesk>(() => createRationDesk());
  const [loaded, setLoaded] = useState(false);
  const [month, setMonth] = useState("2026-12");
  const [error, setError] = useState("");
  const [report, setReport] = useState<ReportState>(null);

  useEffect(() => {
    setDesk(loadDesk());
    setLoaded(true);
  }, []);

  function handleShowReport(): void {
    const value = month.trim();
    if (!isStrictMonth(value)) {
      setError("Month must be in YYYY-MM format.");
      setReport(null);
      return;
    }
    try {
      const r = desk.getMonthlyReport(value);
      setReport({ month: value, ...r });
      setError("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load report.");
      setReport(null);
    }
  }

  function handleDownloadCsv(): void {
    const value = month.trim();
    if (!isStrictMonth(value)) {
      setError("Month must be in YYYY-MM format.");
      return;
    }
    try {
      const r = desk.getMonthlyReport(value);
      const csv = formatMonthlyReportCsv(value, r);
      const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `ration-report-${value}.csv`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      setReport({ month: value, ...r });
      setError("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not export report.");
    }
  }

  return (
    <main>
      <DeskNav />
      <h1>Monthly report</h1>
      <p className="intro">
        View monthly ration totals and eligible families who were not served.
      </p>

      <section className="card">
        <h2>Report month</h2>
        <div className="field">
          <label htmlFor="report-month">Month (YYYY-MM)</label>
          <input
            id="report-month"
            value={month}
            onChange={(e) => setMonth(e.target.value)}
            placeholder="2026-12"
            autoComplete="off"
            disabled={!loaded}
          />
          <p className="hint">Use strict format YYYY-MM.</p>
        </div>
        <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
          <button type="button" onClick={handleShowReport} disabled={!loaded}>
            Show report
          </button>
          <button type="button" onClick={handleDownloadCsv} disabled={!loaded}>
            Download CSV
          </button>
        </div>
        {error ? <p className="feedback error">{error}</p> : null}
      </section>

      {report ? (
        <>
          <section className="card">
            <h2>Summary ({report.month})</h2>
            <p><strong>Families served (unique):</strong> {report.familiesServed}</p>
          </section>

          <section className="card">
            <h2>Families served by area</h2>
            <ul className="stock-list">
              {Object.entries(report.byArea).map(([area, count]) => (
                <li key={area} className="stock-item">
                  <span className="stock-name">{area}</span>
                  <span className="stock-amount">{count}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className="card">
            <h2>Stock used</h2>
            <ul className="stock-list">
              {Object.entries(report.stockUsed).map(([item, qty]) => (
                <li key={item} className="stock-item">
                  <span className="stock-name">{item}</span>
                  <span className="stock-amount">{qty}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className="card">
            <h2>Eligible families not served</h2>
            {report.notServed.length === 0 ? (
              <p className="intro">No eligible families were missed in this month.</p>
            ) : (
              <ul className="stock-list">
                {report.notServed.map((cnic) => (
                  <li key={cnic} className="stock-item">
                    <span className="stock-name">{cnic}</span>
                  </li>
                ))}
              </ul>
            )}
            <p className="hint">CNICs are masked for privacy.</p>
          </section>
        </>
      ) : null}
    </main>
  );
}
