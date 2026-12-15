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

function numberOrInvalid(value: string): number {
  return value.trim() === "" ? Number.NaN : Number(value);
}

type Props = {
  desk: RationDesk;
  loaded: boolean;
  onSaved: () => void;
};

export default function StockPanel({ desk, loaded, onSaved }: Props) {
  const [item, setItem] = useState<Item>("flour");
  const [quantity, setQuantity] = useState("");
  const [feedback, setFeedback] = useState<Feedback>(null);

  const stock = desk.getStock();
  const lowItems = new Set(desk.getLowStockItems());

  function handleSubmit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    setFeedback(null);

    const result = desk.addStock(item, numberOrInvalid(quantity));
    if (!result.ok) {
      setFeedback({ kind: "error", text: result.error });
      return;
    }

    onSaved();
    setQuantity("");
    setFeedback({ kind: "success", text: `${ITEM_LABELS[item]} stock added.` });
  }

  return (
    <section className="card">
      <h2>Stock</h2>

      <form className="stock-form" onSubmit={handleSubmit} noValidate>
        <div className="field-row">
          <div className="field">
            <label htmlFor="stock-item">Item</label>
            <select
              id="stock-item"
              value={item}
              onChange={(event) => setItem(event.target.value as Item)}
            >
              {ITEMS.map((stockItem) => (
                <option key={stockItem} value={stockItem}>
                  {ITEM_LABELS[stockItem]}
                </option>
              ))}
            </select>
          </div>

          <div className="field">
            <label htmlFor="stock-quantity">Quantity to add</label>
            <input
              id="stock-quantity"
              type="number"
              value={quantity}
              onChange={(event) => setQuantity(event.target.value)}
              placeholder="Whole number above 0"
            />
          </div>
        </div>

        <button type="submit" disabled={!loaded}>
          Add stock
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

      <h3 className="section-subtitle">Current stock</h3>
      {!loaded ? (
        <p>Loading stock...</p>
      ) : (
        <ul className="stock-list">
          {ITEMS.map((stockItem) => {
            const isLow = lowItems.has(stockItem);
            return (
              <li className="stock-item" key={stockItem}>
                <span className="stock-name">{ITEM_LABELS[stockItem]}</span>
                <span className="stock-meta">
                  <span className="stock-amount">{stock[stockItem]}</span>
                  {isLow && (
                    <span className="stock-warning" role="status">
                      Low stock (5 or below)
                    </span>
                  )}
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
