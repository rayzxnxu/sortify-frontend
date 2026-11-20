import { useState, useEffect, useCallback } from "react";
import { BrowserProvider } from "ethers";

export function useWallet() {
  const [account, setAccount] = useState(null);
  const [chainId, setChainId] = useState(null);
  const [signer, setSigner] = useState(null);
  const [error, setError] = useState(null);

  const connect = useCallback(async () => {
    if (!window.ethereum) {
      setError("MetaMask belum terpasang.");
      return;
    }
    try {
      const provider = new BrowserProvider(window.ethereum);
      const accounts = await provider.send("eth_requestAccounts", []);
      const network = await provider.getNetwork();
      setAccount(accounts[0]);
      setChainId(Number(network.chainId));
      setSigner(await provider.getSigner());
      setError(null);
   } catch (e) {
  const code = e.code ?? e.error?.code ?? e.info?.error?.code;
  const inner = e.error?.code ?? e.info?.error?.code;
  if (code === 4001 || inner === 4001) {
    setError("Koneksi ditolak pengguna.");
  } else if (inner === -32002 || code === -32002) {
    setError("Ada permintaan koneksi yang menunggu. Buka ikon MetaMask dan setujui.");
  } else {
    setError(e.message);
  }
}
  }, []);

  useEffect(() => {
    if (!window.ethereum) return;
    const onAccounts = (accs) => (accs.length ? connect() : setAccount(null));
    const onChain = () => window.location.reload();
    window.ethereum.on("accountsChanged", onAccounts);
    window.ethereum.on("chainChanged", onChain);
    return () => {
      window.ethereum.removeListener("accountsChanged", onAccounts);
      window.ethereum.removeListener("chainChanged", onChain);
    };
  }, [connect]);

  return { account, chainId, signer, error, connect };
}