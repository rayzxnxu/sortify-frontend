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
    <div className="sortify-page">
      <header className="sortify-header">
        <div className="brand-group">
          <div className="brand-logo">S</div>
          <div>
            <h1 className="brand-title">Sortify | Edukasi Pilah Sampah</h1>
            <p className="brand-subtitle">
              Klasifikasi Sampah Cerdas &amp; Koleksi Kartu Edukasi ERC-1155
            </p>
          </div>
        </div>

        <div className="header-actions">
          <a
            href={`${SEPOLIA_EXPLORER}/address/${CONTRACT_ADDRESS}`}
            target="_blank"
            rel="noreferrer"
            className="contract-pill"
          >
            Kontrak: {short(CONTRACT_ADDRESS)}
          </a>

          {account ? (
            !isSepolia ? (
              <button onClick={switchToSepolia} className="btn-switch-net">
                Pindah ke Sepolia ({SEPOLIA_CHAIN_ID})
              </button>
            ) : (
              <div
                className={`wallet-badge ${
                  isCurator ? "" : "wallet-badge--user"
                }`}
                title={`Terhubung ke chainId ${chainId}`}
              >
                <span className="wallet-addr">{short(account)}</span>
                <span className="wallet-role">
                  {isCurator ? "Kurator Aktif • Sepolia" : "Pengguna Biasa • Sepolia"}
                </span>
              </div>
            )
          ) : (
            <button onClick={connect} className="btn-connect">
              Connect Wallet
            </button>
          )}
        </div>
      </header>

      {error && <div className="alert-banner">{error}</div>}
      {web3Error && <div className="alert-banner">{web3Error}</div>}

      <UploadKlasifikasi
        account={account}
        isSepolia={isSepolia}
        isCurator={isCurator}
        signer={signer}
        onMintSuccess={() => setRefreshKey((k) => k + 1)}
      />

      <section>
        <div className="section-head-row">
          <h2 className="section-title">Galeri Kartu ERC-1155</h2>
          <button
            onClick={() => setRefreshKey((k) => k + 1)}
            disabled={loadingWeb3}
            className="btn-reload"
          >
            {loadingWeb3 ? "Memuat..." : "Muat Ulang Data"}
          </button>
        </div>

        <CardGallery cards={cards} loading={loadingWeb3 && !cards.length} />
      </section>

      <section className="panel-card">
        <div className="tx-header-row">
          <h2 className="panel-title">Riwayat Transaksi Minting (Sepolia)</h2>
          <span className="tx-network-label">
            Jaringan: Ethereum Sepolia Testnet
          </span>
        </div>

        <TxHistory
          transactions={transactions}
          loading={loadingWeb3 && !transactions.length}
        />
      </section>
    </div>
  );
}

export default App;