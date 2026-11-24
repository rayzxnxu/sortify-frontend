const shortText = (t) => (t ? `${t.slice(0, 8)}...${t.slice(-6)}` : "-");

function TxHistory({ transactions, loading }) {
  if (loading) {
    return (
      <p className="empty-state">Memuat riwayat transaksi dari Sepolia...</p>
    );
  }

  if (!transactions.length) {
    return (
      <p className="empty-state">Belum ada transaksi minting di kontrak ini.</p>
    );
  }

  return (
    <div className="tx-table-wrap">
      <table className="tx-table">
        <thead>
          <tr>
            <th>Tx Hash</th>
            <th>Kartu</th>
            <th>Jumlah</th>
            <th>Penerima</th>
            <th>Blok</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          {transactions.map((tx, idx) => (
            <tr key={`${tx.txHash}-${idx}`}>
              <td>
                <a
                  href={tx.explorerUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="tx-hash-link"
                >
                  {shortText(tx.txHash)}
                </a>
              </td>
              <td className="tx-card-label">
                #{tx.cardId} - {tx.kategori}
              </td>
              <td>{tx.amount}</td>
              <td className="tx-mono">{shortText(tx.to)}</td>
              <td>{tx.blockNumber}</td>
              <td>
                <span className="status-pill">Success</span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default TxHistory;