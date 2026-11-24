import { useEffect, useMemo, useState } from "react";
import { klasifikasiGambar } from "../services/api";
import {
  CATEGORY_TO_CARD_ID,
  CARD_ID_TO_LABEL,
  mintSortifyCard,
} from "../services/web3";

const kartu = {
  maxWidth: 560,
  margin: "32px auto",
  padding: 20,
  border: "1px solid rgba(255,255,255,0.15)",
  borderRadius: 12,
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  gap: 16,
};

const baris = {
  display: "flex",
  flexWrap: "wrap",
  justifyContent: "center",
  alignItems: "center",
  gap: 10,
};

const tombol = { padding: "6px 14px", cursor: "pointer" };

export default function UploadKlasifikasi({
  account,
  isSepolia,
  isCurator,
  signer,
  onMintSuccess,
}) {
  const [file, setFile] = useState(null);
  const [model, setModel] = useState("cnn");
  const [hasil, setHasil] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  // State untuk tahap 3 (Cek & Setujui) dan cetak kartu Web3
  const [kategoriFinal, setKategoriFinal] = useState("organik");
  const [penerima, setPenerima] = useState(null);
  const [mintLoading, setMintLoading] = useState(false);
  const [mintError, setMintError] = useState(null);
  const [txResult, setTxResult] = useState(null);

  const preview = useMemo(
    () => (file ? URL.createObjectURL(file) : null),
    [file]
  );

  useEffect(() => {
    if (!preview) return;
    return () => URL.revokeObjectURL(preview);
  }, [preview]);

  const alamatPenerima = penerima ?? account ?? "";

  const pilihFile = (e) => {
    setFile(e.target.files[0] ?? null);
    setHasil(null);
    setError(null);
    setMintError(null);
    setTxResult(null);
  };

  const kirim = async () => {
    if (!file) return;
    setLoading(true);
    setError(null);
    setMintError(null);
    setTxResult(null);
    try {
      const data = await klasifikasiGambar(file, model);
      setHasil(data);
      const norm = (data.kategori || "").toLowerCase();
      if (CATEGORY_TO_CARD_ID[norm]) {
        setKategoriFinal(norm);
      }
    } catch (e) {
      setHasil(null);
      setError(
        e instanceof TypeError
          ? "Server AI tidak terjangkau. Pastikan uvicorn sedang berjalan."
          : e.message
      );
    } finally {
      setLoading(false);
    }
  };

  const handleMint = async () => {
    if (txResult) return;
    setMintError(null);
    setTxResult(null);

    const cardId = CATEGORY_TO_CARD_ID[kategoriFinal];
    const targetAddr = (alamatPenerima || account || "").trim();

    if (!account || !signer) {
      setMintError("Hubungkan MetaMask terlebih dahulu.");
      return;
    }
    if (!isSepolia) {
      setMintError("Pindahkan jaringan MetaMask ke Ethereum Sepolia terlebih dahulu.");
      return;
    }
    if (!isCurator) {
      setMintError("Wallet ini belum terdaftar sebagai kurator di smart contract.");
      return;
    }
    if (!cardId) {
      setMintError("Kategori kartu tidak valid.");
      return;
    }

    setMintLoading(true);
    try {
      const receipt = await mintSortifyCard(signer, targetAddr, cardId, 1);
      setTxResult({
        ...receipt,
        cardId,
        kategori: CARD_ID_TO_LABEL[cardId],
      });
      if (onMintSuccess) onMintSuccess();
    } catch (e) {
      const reason = e.reason || e.shortMessage || e.message || "Transaksi gagal.";
      setMintError(reason);
    } finally {
      setMintLoading(false);
    }
  };

  return (
    <section style={kartu}>
      <h2 style={{ margin: 0 }}>Klasifikasi Sampah</h2>

      <div style={baris}>
        <input type="file" accept="image/*" onChange={pilihFile} />
        <select value={model} onChange={(e) => setModel(e.target.value)} style={{ padding: 6 }}>
          <option value="cnn">CNN</option>
          <option value="svm">SVM</option>
        </select>
        <button onClick={kirim} disabled={!file || loading} style={tombol}>
          {loading ? "Memproses..." : "Klasifikasikan"}
        </button>
      </div>

      {file && preview && (
        <img
          src={preview}
          alt="Pratinjau"
          style={{ maxWidth: "100%", maxHeight: 320, objectFit: "contain", borderRadius: 8 }}
        />
      )}

      {error && <p style={{ color: "red", margin: 0 }}>{error}</p>}

      {hasil && (
        <div
          style={{
            width: "100%",
            textAlign: "left",
            borderTop: "1px solid rgba(255,255,255,0.15)",
            paddingTop: 12,
          }}
        >
          <h3 style={{ margin: "0 0 4px" }}>Rekomendasi AI: {hasil.kategori}</h3>
          {hasil.confidence !== null && (
            <p style={{ margin: "0 0 8px" }}>Keyakinan: {(hasil.confidence * 100).toFixed(1)}%</p>
          )}
          {hasil.perlu_dicek && (
            <p style={{ color: "#f59e0b", margin: "0 0 8px" }}>
              Model kurang yakin. Periksa kembali hasilnya sebelum menyetujui.
            </p>
          )}
          <p style={{ margin: "0 0 16px" }}>{hasil.penjelasan}</p>

          <div
            style={{
              borderTop: "1px dashed rgba(255,255,255,0.2)",
              paddingTop: 12,
              display: "flex",
              flexDirection: "column",
              gap: 10,
            }}
          >
            <strong>Cek &amp; Setujui Kategori untuk Klaim Kartu ERC-1155</strong>

            <label style={{ display: "flex", flexDirection: "column", gap: 4 }}>
              <span>Kategori Final (bisa dikoreksi jika AI meleset):</span>
              <select
                value={kategoriFinal}
                onChange={(e) => setKategoriFinal(e.target.value)}
                disabled={mintLoading || Boolean(txResult)}
                style={{ padding: 6 }}
              >
                <option value="organik">ID #1 - Organik</option>
                <option value="anorganik">ID #2 - Anorganik</option>
                <option value="kertas">ID #3 - Daur Ulang / Kertas</option>
              </select>
            </label>

            <label style={{ display: "flex", flexDirection: "column", gap: 4 }}>
              <span>Alamat Wallet Penerima:</span>
              <input
                type="text"
                value={alamatPenerima}
                onChange={(e) => setPenerima(e.target.value)}
                disabled={mintLoading || Boolean(txResult)}
                placeholder="0x..."
                style={{ padding: 6 }}
              />
            </label>

            <button
              onClick={handleMint}
              disabled={mintLoading || Boolean(txResult) || !account || !isSepolia || !isCurator}
              style={{ ...tombol, fontWeight: "bold" }}
            >
              {mintLoading
                ? "Menunggu Konfirmasi Blockchain..."
                : txResult
                ? `Kartu #${txResult.cardId} Sudah Dicetak ✓`
                : `Setujui & Cetak Kartu #${CATEGORY_TO_CARD_ID[kategoriFinal]}`}
            </button>

            {!account && (
              <small style={{ color: "#f59e0b" }}>
                Hubungkan MetaMask terlebih dahulu untuk mencetak kartu.
              </small>
            )}
            {account && !isSepolia && (
              <small style={{ color: "#f59e0b" }}>
                Jaringan belum di Sepolia. Klik tombol pindah jaringan di bagian atas.
              </small>
            )}
            {account && isSepolia && !isCurator && (
              <small style={{ color: "#f87171" }}>
                Akun ini bukan kurator sehingga tidak bisa memanggil mintCard.
              </small>
            )}
            {mintError && <p style={{ color: "#f87171", margin: 0 }}>{mintError}</p>}
            {txResult && (
              <div style={{ color: "#4ade80", fontSize: 14 }}>
                <p style={{ margin: "0 0 4px" }}>
                  Berhasil mencetak 1x Kartu #{txResult.cardId} ({txResult.kategori})!
                </p>
                <p style={{ margin: "0 0 4px" }}>Gas terpakai: {txResult.gasUsed}</p>
                <a href={txResult.explorerUrl} target="_blank" rel="noreferrer">
                  Lihat Transaksi di Sepolia Etherscan
                </a>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}