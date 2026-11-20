import { useEffect, useState } from "react";
import { klasifikasiGambar } from "../services/api";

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

export default function UploadKlasifikasi() {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [model, setModel] = useState("cnn");
  const [hasil, setHasil] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!file) return;
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const pilihFile = (e) => {
    setFile(e.target.files[0] ?? null);
    setHasil(null);
    setError(null);
  };

  const kirim = async () => {
    if (!file) return;
    setLoading(true);
    setError(null);
    try {
      setHasil(await klasifikasiGambar(file, model));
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
          {loading ? "Memproses…" : "Klasifikasikan"}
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
        <div style={{ width: "100%", textAlign: "left", borderTop: "1px solid rgba(255,255,255,0.15)", paddingTop: 12 }}>
          <h3 style={{ margin: "0 0 4px" }}>{hasil.kategori}</h3>
          {hasil.confidence !== null && (
            <p style={{ margin: "0 0 8px" }}>Keyakinan: {(hasil.confidence * 100).toFixed(1)}%</p>
          )}
          {hasil.perlu_dicek && (
            <p style={{ color: "#b45309", margin: "0 0 8px" }}>
              Model kurang yakin. Periksa kembali hasilnya.
            </p>
          )}
          <p style={{ margin: 0 }}>{hasil.penjelasan}</p>
        </div>
      )}
    </section>
  );
}