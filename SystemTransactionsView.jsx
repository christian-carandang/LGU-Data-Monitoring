import React, { useEffect, useState } from "react";

export default function SystemTransactionsView() {
  const [transactions, setTransactions] = useState([]);

  useEffect(() => {
    // FAKE DATA muna
    const fakeData = [
      { id: 1, title: "Document A", status: "PENDING", date_created: "2026-04-20" },
      { id: 2, title: "Document B", status: "COMPLETED", date_created: "2026-04-19" }
    ];

    setTransactions(fakeData);
  }, []);

  return (
    <div>
      <h2>All Transactions</h2>

      {transactions.map((t) => (
        <div key={t.id}>
          {t.title} - {t.status}
        </div>
      ))}
    </div>
  );
}