const shortHash = (h) => `${h.slice(0, 8)}…${h.slice(-6)}`;

const formatTime = (iso) =>
  new Date(iso).toLocaleString("id-ID", {
    dateStyle: "medium",
    timeStyle: "short",
  });

const statusColor = {
  Success: "#2e9e5b",
  Pending: "#d4a017",
  Failed: "#d64545",
};

function TxHistory({ transactions }) {
  if (!transactions.length) return <p>Belum ada transaksi.</p>;

  return (
    <div style={{ overflowX: "auto" }}>
      <table style={{ width: "100%", borderCollapse: "collapse" }}>
        <thead>
          <tr style={{ textAlign: "left", borderBottom: "1px solid #444" }}>
            <th style={{ padding: 8 }}>Hash</th>
            <th style={{ padding: 8 }}>Aksi</th>
            <th style={{ padding: 8 }}>Kartu</th>
            <th style={{ padding: 8 }}>Waktu</th>
            <th style={{ padding: 8 }}>Status</th>
          </tr>
        </thead>
        <tbody>
          {transactions.map((tx) => (
            <tr key={tx.hash} style={{ borderBottom: "1px solid #333" }}>
              <td style={{ padding: 8, fontFamily: "monospace" }}>
                {shortHash(tx.hash)}
              </td>
              <td style={{ padding: 8 }}>{tx.type}</td>
              <td style={{ padding: 8 }}>{tx.cardName}</td>
              <td style={{ padding: 8 }}>{formatTime(tx.timestamp)}</td>
              <td style={{ padding: 8, color: statusColor[tx.status] }}>
                {tx.status}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default TxHistory;