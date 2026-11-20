const BASE_URL = import.meta.env.VITE_API_URL ?? "http://127.0.0.1:8000";

export async function klasifikasiGambar(file, model = "cnn") {
  const form = new FormData();
  form.append("file", file);

  const res = await fetch(`${BASE_URL}/klasifikasi?model=${model}`, {
    method: "POST",
    body: form,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.detail ?? `Permintaan gagal (${res.status}).`);
  }
  return data;
}
