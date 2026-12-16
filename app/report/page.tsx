"use client";

import { useState } from "react";
import {
  formatMonthlyReportCsv,
  type MonthlyReport,
} from "../../lib/ration-desk";
import DeskNav from "../desk-nav";
import { useDesk } from "../use-desk";

type ReportState = ({ month: string } & MonthlyReport) | null;

function isStrictMonth(value: string): boolean {
  if (!/^\d{4}-\d{2}$/.test(value)) return false;
  const m = Number(value.slice(5, 7));
  return m >= 1 && m <= 12;
}

export default function ReportPage() {
  const { desk, loaded } = useDesk();
  const [month, setMonth] = useState("2026-12");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [report, setReport] = useState<ReportState>(null);

  function handleShowReport(): void {
    const value = month.trim();
    setNotice("");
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
    setNotice("");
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
      setNotice(`CSV downloaded: ration-report-${value}.csv`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not export report.");
      setNotice("");
    }
  }

  const totalStockUnits = report
    ? Object.values(report.stockUsed).reduce((sum, n) => sum + n, 0)
    : 0;
  const areasServed = report
    ? Object.values(report.byArea).filter((n) => n > 0).length
    : 0;

  return (
    <main className="desk-page">
      <DeskNav />
      <header className="page-header">
        <p className="page-kicker">Welfare desk</p>
        <h1>Monthly report</h1>
        <p className="intro">
          View monthly ration totals and eligible families who were not served.
        </p>
      </header>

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
          <p className="hint">Use strict format YYYY-MM (example: 2026-12).</p>
        </div>
        <div className="button-row">
          <button type="button" onClick={handleShowReport} disabled={!loaded}>
            Show report
          </button>
          <button type="button" className="button-secondary" onClick={handleDownloadCsv} disabled={!loaded}>
            Download CSV
          </button>
        </div>
        {error ? <p className="feedback error" role="alert">{error}</p> : null}
        {notice ? <p className="feedback success" role="status">{notice}</p> : null}
      </section>

      {report ? (
        <>
          <section className="kpi-grid" aria-label="Report summary">
            <div className="kpi-card">
              <p className="kpi-label">Families served</p>
              <p className="kpi-value">{report.familiesServed}</p>
              <p className="kpi-note">Unique families (by CNIC)</p>
            </div>
            <div className="kpi-card">
              <p className="kpi-label">Areas served</p>
              <p className="kpi-value">{areasServed}</p>
              <p className="kpi-note">Areas with at least 1 family</p>
            </div>
            <div className="kpi-card">
              <p className="kpi-label">Total units used</p>
              <p className="kpi-value">{totalStockUnits}</p>
              <p className="kpi-note">All ration items combined</p>
            </div>
            <div className="kpi-card">
              <p className="kpi-label">Eligible not served</p>
              <p className="kpi-value">{report.notServed.length}</p>
              <p className="kpi-note">Needs follow-up</p>
            </div>
          </section>

          <section className="card">
            <h2>Summary ({report.month})</h2>
            <p className="intro" style={{ marginBottom: 0 }}>
              Report for <strong>{report.month}</strong>. CNICs are masked in all report outputs.
            </p>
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
              <p className="empty-state">No eligible families were missed in this month.</p>
            ) : (
              <ul className="stock-list">
                {report.notServed.map((cnic) => (
                  <li key={cnic} className="stock-item">
                    <span className="stock-name">{cnic}</span>
                    <span className="stock-amount">Not served</span>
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
