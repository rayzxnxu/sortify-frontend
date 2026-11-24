const shortText = (t) => (t ? `${t.slice(0, 8)}...${t.slice(-6)}` : "-");

function TxHistory({ transactions, loading }) {
  if (loading) return <p>Memuat riwayat transaksi dari Sepolia...</p>;
  if (!transactions.length) return <p>Belum ada transaksi minting di kontrak ini.</p>;

  return (
    <div style={{ overflowX: "auto" }}>
      <table style={{ width: "100%", borderCollapse: "collapse" }}>
        <thead>
          <tr style={{ textAlign: "left", borderBottom: "1px solid #444" }}>
            <th style={{ padding: 8 }}>Tx Hash</th>
            <th style={{ padding: 8 }}>Kartu</th>
            <th style={{ padding: 8 }}>Jumlah</th>
            <th style={{ padding: 8 }}>Penerima</th>
            <th style={{ padding: 8 }}>Blok</th>
            <th style={{ padding: 8 }}>Status</th>
          </tr>
        </thead>
        <tbody>
          {transactions.map((tx, idx) => (
            <tr key={`${tx.txHash}-${idx}`} style={{ borderBottom: "1px solid #333" }}>
              <td style={{ padding: 8, fontFamily: "monospace" }}>
                <a href={tx.explorerUrl} target="_blank" rel="noreferrer">
                  {shortText(tx.txHash)}
                </a>
              </td>
              <td style={{ padding: 8 }}>
                #{tx.cardId} - {tx.kategori}
              </td>
              <td style={{ padding: 8 }}>{tx.amount}</td>
              <td style={{ padding: 8, fontFamily: "monospace" }}>
                {shortText(tx.to)}
              </td>
              <td style={{ padding: 8 }}>{tx.blockNumber}</td>
              <td style={{ padding: 8, color: "#4ade80" }}>Success</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default TxHistory;
