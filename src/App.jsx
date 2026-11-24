import { useEffect, useState } from "react";
import { useWallet, SEPOLIA_CHAIN_ID } from "./hooks/useWallet";
import {
  CONTRACT_ADDRESS,
  SEPOLIA_EXPLORER,
  checkIsCurator,
  fetchAllCards,
  fetchMintHistory,
} from "./services/web3";
import CardGallery from "./components/CardGallery";
import TxHistory from "./components/TxHistory";
import UploadKlasifikasi from "./components/UploadKlasifikasi";

function App() {
  const {
    account,
    chainId,
    isSepolia,
    provider,
    signer,
    error,
    connect,
    switchToSepolia,
  } = useWallet();

  const [curatorStatus, setCuratorStatus] = useState(false);
  const [cards, setCards] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [loadingWeb3, setLoadingWeb3] = useState(false);
  const [web3Error, setWeb3Error] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);

  const short = (addr) => `${addr.slice(0, 6)}...${addr.slice(-4)}`;
  const isCurator = Boolean(account && isSepolia && curatorStatus);

  useEffect(() => {
    if (!account || !isSepolia) return;
    let active = true;

    checkIsCurator(account, provider)
      .then((status) => {
        if (active) setCuratorStatus(status);
      })
      .catch(() => {
        if (active) setCuratorStatus(false);
      });

    return () => {
      active = false;
    };
  }, [account, isSepolia, provider]);

  useEffect(() => {
    let active = true;
    const readProvider = isSepolia ? provider : null;

    const loadWeb3Data = async () => {
      await Promise.resolve();
      if (!active) return;
      setLoadingWeb3(true);
      setWeb3Error(null);

      const [cardsRes, txRes] = await Promise.allSettled([
        fetchAllCards(account, readProvider),
        fetchMintHistory(readProvider),
      ]);

      if (!active) return;
      if (cardsRes.status === "fulfilled") {
        setCards(cardsRes.value);
      } else {
        setWeb3Error(
          `Gagal memuat kartu Sepolia: ${cardsRes.reason?.message || cardsRes.reason}`
        );
      }
      if (txRes.status === "fulfilled") {
        setTransactions(txRes.value);
      }
      setLoadingWeb3(false);
    };

    loadWeb3Data();

    return () => {
      active = false;
    };
  }, [account, isSepolia, provider, refreshKey]);

  return (
    <div style={{ padding: 24, maxWidth: 960, margin: "0 auto" }}>
      <h1>Sortify | Edukasi Pilah Sampah</h1>

      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          gap: 12,
          marginBottom: 12,
        }}
      >
        {account ? (
          <>
            <span>
              Terhubung: <strong>{short(account)}</strong> (chainId: {chainId})
            </span>
            {!isSepolia ? (
              <button onClick={switchToSepolia}>
                Pindah ke Sepolia ({SEPOLIA_CHAIN_ID})
              </button>
            ) : (
              <span style={{ color: isCurator ? "#4ade80" : "#f59e0b" }}>
                {isCurator ? "Sepolia • Kurator Aktif" : "Sepolia • Pengguna Biasa"}
              </span>
            )}
          </>
        ) : (
          <button onClick={connect}>Connect Wallet</button>
        )}

        <a
          href={`${SEPOLIA_EXPLORER}/address/${CONTRACT_ADDRESS}`}
          target="_blank"
          rel="noreferrer"
          style={{ fontSize: 13 }}
        >
          Kontrak: {short(CONTRACT_ADDRESS)}
        </a>
      </div>

      {error && <p style={{ color: "red" }}>{error}</p>}
      {web3Error && <p style={{ color: "#f87171" }}>{web3Error}</p>}

      <UploadKlasifikasi
        account={account}
        isSepolia={isSepolia}
        isCurator={isCurator}
        signer={signer}
        onMintSuccess={() => setRefreshKey((k) => k + 1)}
      />

      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginTop: 24,
        }}
      >
        <h2 style={{ margin: 0 }}>Galeri Kartu ERC-1155</h2>
        <button
          onClick={() => setRefreshKey((k) => k + 1)}
          disabled={loadingWeb3}
        >
          {loadingWeb3 ? "Memuat..." : "Muat Ulang Data"}
        </button>
      </div>
      <div style={{ marginTop: 12 }}>
        <CardGallery cards={cards} loading={loadingWeb3 && !cards.length} />
      </div>

      <h2 style={{ marginTop: 32 }}>Riwayat Transaksi Minting (Sepolia)</h2>
      <TxHistory
        transactions={transactions}
        loading={loadingWeb3 && !transactions.length}
      />
    </div>
  );
}

export default App;