import { useEffect, useMemo, useRef, useState } from "react";
import { klasifikasiGambar } from "../services/api";
import {
  CATEGORY_TO_CARD_ID,
  CARD_ID_TO_LABEL,
  mintSortifyCard,
} from "../services/web3";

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
  const [isDragging, setIsDragging] = useState(false);

  // State untuk tahap 3 (Cek & Setujui) dan cetak kartu Web3
  const [kategoriFinal, setKategoriFinal] = useState("organik");
  const [penerima, setPenerima] = useState(null);
  const [mintLoading, setMintLoading] = useState(false);
  const [mintError, setMintError] = useState(null);
  const [txResult, setTxResult] = useState(null);

  const fileInputRef = useRef(null);

  const preview = useMemo(
    () => (file ? URL.createObjectURL(file) : null),
    [file]
  );

  useEffect(() => {
    if (!preview) return;
    return () => URL.revokeObjectURL(preview);
  }, [preview]);

  const alamatPenerima = penerima ?? account ?? "";

  const terimaFile = (selectedFile) => {
    setFile(selectedFile ?? null);
    setHasil(null);
    setError(null);
    setMintError(null);
    setTxResult(null);
  };

  const pilihFile = (e) => {
    terimaFile(e.target.files?.[0] ?? null);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const dropped = e.dataTransfer.files?.[0];
    if (!dropped) return;
    if (dropped.type.startsWith("image/")) {
      terimaFile(dropped);
    } else {
      setError("Format berkas tidak didukung. Unggah gambar berformat JPG atau PNG.");
    }
  };

  const bukaFilePicker = () => {
    fileInputRef.current?.click();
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
      if (
        e?.code === "ACTION_REJECTED" ||
        e?.info?.error?.code === 4001 ||
        e?.reason === "rejected"
      ) {
        setMintError(
          "Transaksi dibatalkan oleh pengguna melalui MetaMask. Tidak ada kartu yang dicetak."
        );
      } else if (e?.code === "INSUFFICIENT_FUNDS") {
        setMintError(
          "Saldo SepoliaETH tidak mencukupi untuk membayar biaya gas transaksi."
        );
      } else if (e?.code === "INVALID_ARGUMENT") {
        setMintError("Alamat wallet penerima tidak valid.");
      } else if (e?.reason) {
        setMintError(`Transaksi ditolak smart contract: ${e.reason}`);
      } else {
        setMintError(e?.shortMessage || e?.message || "Transaksi gagal diproses.");
      }
    } finally {
      setMintLoading(false);
    }
  };

  return (
    <section className="panel-card">
      <div className="panel-header">
        <div>
          <h2 className="panel-title">Klasifikasi Sampah</h2>
          <p className="panel-subtitle">
            Unggah foto sampah untuk deteksi otomatis model AI dan klaim kartu edukasi
          </p>
        </div>

        <div className="upload-toolbar">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={pilihFile}
            style={{ display: "none" }}
          />

          <div className="file-picker-box" onClick={bukaFilePicker} role="button" tabIndex={0}>
            <span className="file-picker-btn">Pilih File</span>
            <span className="file-picker-name">
              {file ? file.name : "Tidak ada file yang dipilih"}
            </span>
          </div>

          <select
            value={model}
            onChange={(e) => setModel(e.target.value)}
            className="model-select"
            aria-label="Pilih model klasifikasi"
          >
            <option value="cnn">Model: CNN</option>
            <option value="svm">Model: SVM</option>
          </select>

          <button
            onClick={kirim}
            disabled={!file || loading}
            className="btn-classify"
          >
            {loading ? "Memproses..." : "Klasifikasikan"}
          </button>
        </div>
      </div>

      {error && (
        <div className="alert-banner" style={{ marginBottom: 16 }}>
          {error}
        </div>
      )}

      {!hasil ? (
        <div
          className={`dropzone ${isDragging ? "dropzone--active" : ""}`}
          onClick={bukaFilePicker}
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
        >
          {file && preview ? (
            <div className="preview-single">
              <img src={preview} alt="Pratinjau" className="preview-img" />
              <p className="dropzone-hint">
                Klik gambar untuk mengganti foto, atau tekan <strong>Klasifikasikan</strong>.
              </p>
            </div>
          ) : (
            <>
              <p className="dropzone-title">
                Seret &amp; Lepas Foto Sampah di Sini, atau Klik &apos;Pilih File&apos;
              </p>
              <p className="dropzone-hint">
                Mendukung gambar JPG, PNG • Kategori: Organik, Anorganik, dan Kertas
              </p>
            </>
          )}
        </div>
      ) : (
        <div className="result-split">
          <div
            className="preview-frame"
            onClick={bukaFilePicker}
            title="Klik untuk mengganti gambar"
          >
            {preview && <img src={preview} alt="Pratinjau" />}
            <span className="preview-change-hint">Klik untuk ganti foto</span>
          </div>

          <div className="result-panel">
            <h3 className="result-heading">Rekomendasi AI: {hasil.kategori}</h3>

            {hasil.confidence !== null && (
              <p className="result-confidence">
                Keyakinan: {(hasil.confidence * 100).toFixed(1)}%
              </p>
            )}

            {hasil.perlu_dicek && (
              <p className="warning-note">
                Model kurang yakin. Periksa kembali hasilnya sebelum menyetujui.
              </p>
            )}

            <p className="result-desc">{hasil.penjelasan}</p>

            <div className="mint-box">
              <span className="mint-box-title">
                Cek &amp; Setujui Kategori untuk Klaim Kartu ERC-1155
              </span>

              <div className="mint-form-grid">
                <label className="field-group">
                  <span>Kategori Final (bisa dikoreksi jika AI meleset):</span>
                  <select
                    value={kategoriFinal}
                    onChange={(e) => setKategoriFinal(e.target.value)}
                    disabled={mintLoading || Boolean(txResult)}
                    className="field-input"
                  >
                    <option value="organik">ID #1 - Organik</option>
                    <option value="anorganik">ID #2 - Anorganik</option>
                    <option value="kertas">ID #3 - Kertas</option>
                  </select>
                </label>

                <label className="field-group">
                  <span>Alamat Wallet Penerima:</span>
                  <input
                    type="text"
                    value={alamatPenerima}
                    onChange={(e) => setPenerima(e.target.value)}
                    disabled={mintLoading || Boolean(txResult)}
                    placeholder="0x..."
                    className="field-input field-input--mono"
                  />
                </label>
              </div>

              <button
                onClick={handleMint}
                disabled={
                  mintLoading ||
                  Boolean(txResult) ||
                  !account ||
                  !isSepolia ||
                  !isCurator
                }
                className="btn-mint"
              >
                {mintLoading
                  ? "Menunggu Konfirmasi Blockchain..."
                  : txResult
                  ? `Kartu #${txResult.cardId} Sudah Dicetak ✓`
                  : `Setujui & Cetak Kartu #${CATEGORY_TO_CARD_ID[kategoriFinal]}`}
              </button>

              {!account && (
                <small className="helper-warn">
                  Hubungkan MetaMask terlebih dahulu untuk mencetak kartu.
                </small>
              )}
              {account && !isSepolia && (
                <small className="helper-warn">
                  Jaringan belum di Sepolia. Klik tombol pindah jaringan di bagian atas.
                </small>
              )}
              {account && isSepolia && !isCurator && (
                <small className="helper-err">
                  Akun ini bukan kurator sehingga tidak bisa memanggil mintCard.
                </small>
              )}
              {mintError && (
                <div className="alert-banner" style={{ marginTop: 12 }}>
                  {mintError}
                </div>
              )}

              {txResult && (
                <div className="tx-success-box">
                  <span>
                    Berhasil mencetak 1x Kartu #{txResult.cardId} ({txResult.kategori})!
                  </span>
                  <span>Gas terpakai: {txResult.gasUsed}</span>
                  <a href={txResult.explorerUrl} target="_blank" rel="noreferrer">
                    Lihat Transaksi di Sepolia Etherscan
                  </a>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}