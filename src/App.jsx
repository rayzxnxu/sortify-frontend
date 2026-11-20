import { useWallet } from "./hooks/useWallet";
import CardGallery from "./components/CardGallery";
import TxHistory from "./components/TxHistory";
import { mockCards } from "./mocks/cards";
import { mockTransactions } from "./mocks/transactions";
import UploadKlasifikasi from "./components/UploadKlasifikasi";

function App() {
  const { account, chainId, error, connect } = useWallet();

  const short = (addr) => `${addr.slice(0, 6)}…${addr.slice(-4)}`;

  return (
    <div style={{ padding: 24 }}>
      <h1>Kartu Web3</h1>

      {account ? (
        <p>
          Terhubung: {short(account)} (chainId: {chainId})
        </p>
      ) : (
        <button onClick={connect}>Connect Wallet</button>
      )}

           {error && <p style={{ color: "red" }}>{error}</p>}

      <UploadKlasifikasi />

      {account && (
        <>
          <h2>Galeri Kartu</h2>
          <CardGallery cards={mockCards} />

          <h2 style={{ marginTop: 32 }}>Riwayat Transaksi</h2>
          <TxHistory transactions={mockTransactions} />
        </>
      )}
    </div>
  );
}

export default App;