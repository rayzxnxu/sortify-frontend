import { useState, useEffect, useCallback } from "react";
import { BrowserProvider } from "ethers";

export const SEPOLIA_CHAIN_ID = 11155111;
const SEPOLIA_CHAIN_HEX = "0xaa36a7";

export function useWallet() {
  const [account, setAccount] = useState(null);
  const [chainId, setChainId] = useState(null);
  const [provider, setProvider] = useState(null);
  const [signer, setSigner] = useState(null);
  const [error, setError] = useState(null);

  const connect = useCallback(async () => {
    if (!window.ethereum) {
      setError("MetaMask belum terpasang.");
      return;
    }
    try {
      const browserProvider = new BrowserProvider(window.ethereum);
      const accounts = await browserProvider.send("eth_requestAccounts", []);
      const network = await browserProvider.getNetwork();
      setProvider(browserProvider);
      setAccount(accounts[0]);
      setChainId(Number(network.chainId));
      setSigner(await browserProvider.getSigner());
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

  const switchToSepolia = useCallback(async () => {
    if (!window.ethereum) {
      setError("MetaMask belum terpasang.");
      return;
    }
    try {
      await window.ethereum.request({
        method: "wallet_switchEthereumChain",
        params: [{ chainId: SEPOLIA_CHAIN_HEX }],
      });
    } catch (switchError) {
      if (switchError.code === 4902) {
        try {
          await window.ethereum.request({
            method: "wallet_addEthereumChain",
            params: [
              {
                chainId: SEPOLIA_CHAIN_HEX,
                chainName: "Ethereum Sepolia Testnet",
                nativeCurrency: { name: "SepoliaETH", symbol: "ETH", decimals: 18 },
                rpcUrls: ["https://ethereum-sepolia-rpc.publicnode.com"],
                blockExplorerUrls: ["https://sepolia.etherscan.io"],
              },
            ],
          });
        } catch (addError) {
          setError(addError.message);
        }
      } else {
        setError(switchError.message);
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

  const isSepolia = chainId === SEPOLIA_CHAIN_ID;

  return { account, chainId, isSepolia, provider, signer, error, connect, switchToSepolia };
}
