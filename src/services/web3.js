import { Contract, JsonRpcProvider } from "ethers";
import contractData from "../contracts/SortifyCards-frontend.json";

export const CONTRACT_ADDRESS = contractData.address;
export const CONTRACT_ABI = contractData.abi;
export const SEPOLIA_EXPLORER = "https://sepolia.etherscan.io";

const PUBLIC_SEPOLIA_RPC = "https://ethereum-sepolia-rpc.publicnode.com";
const IPFS_GATEWAY = "https://gateway.pinata.cloud/ipfs/";

export const CARD_IDS = [1, 2, 3];

export const CATEGORY_TO_CARD_ID = {
  organik: 1,
  anorganik: 2,
  kertas: 3,
};

export const CARD_ID_TO_LABEL = {
  1: "Organik",
  2: "Anorganik",
  3: "Kertas",
};

export function ipfsToHttp(uri) {
  if (!uri) return "";
  if (uri.startsWith("ipfs://")) {
    return `${IPFS_GATEWAY}${uri.replace("ipfs://", "")}`;
  }
  return uri;
}

export function getReadProvider(provider) {
  return provider || new JsonRpcProvider(PUBLIC_SEPOLIA_RPC);
}

export function getContract(signerOrProvider) {
  return new Contract(CONTRACT_ADDRESS, CONTRACT_ABI, signerOrProvider);
}

export async function checkIsCurator(account, provider) {
  if (!account) return false;
  const contract = getContract(getReadProvider(provider));
  return await contract.isCurator(account);
}

export async function fetchAllCards(account, provider) {
  const readProvider = getReadProvider(provider);
  const contract = getContract(readProvider);

  const cards = await Promise.all(
    CARD_IDS.map(async (id) => {
      const [maxQuota, currentSupply, rawUri, balance] = await Promise.all([
        contract.maxQuota(id),
        contract.currentSupply(id),
        contract.uri(id),
        account ? contract.balanceOf(account, id) : Promise.resolve(0n),
      ]);

      let metadata = {
        name: `Kartu Sortify #${id} - ${CARD_ID_TO_LABEL[id]}`,
        description: "",
        image: "",
        attributes: [],
      };

      try {
        const metaUrl = ipfsToHttp(rawUri);
        if (metaUrl) {
          const res = await fetch(metaUrl);
          if (res.ok) {
            const json = await res.json();
            metadata = {
              ...metadata,
              ...json,
              image: ipfsToHttp(json.image),
            };
          }
        }
      } catch (err) {
        console.warn(`Gagal memuat metadata IPFS untuk kartu #${id}:`, err);
      }

      return {
        id,
        kategori: CARD_ID_TO_LABEL[id],
        name: metadata.name,
        description: metadata.description,
        image: metadata.image,
        attributes: metadata.attributes || [],
        tokenURI: rawUri,
        maxQuota: Number(maxQuota),
        currentSupply: Number(currentSupply),
        remainingQuota: Number(maxQuota - currentSupply),
        balance: Number(balance),
      };
    })
  );

  return cards;
}

export async function mintSortifyCard(signer, toAddress, cardId, amount = 1) {
  if (!signer) throw new Error("Hubungkan MetaMask terlebih dahulu.");
  const contract = getContract(signer);
  const tx = await contract.mintCard(toAddress, cardId, amount);
  const receipt = await tx.wait();
  return {
    hash: receipt.hash,
    blockNumber: receipt.blockNumber,
    gasUsed: receipt.gasUsed.toString(),
    explorerUrl: `${SEPOLIA_EXPLORER}/tx/${receipt.hash}`,
  };
}

export async function fetchMintHistory(provider, account = null) {
  const readProvider = getReadProvider(provider);
  const contract = getContract(readProvider);

  try {
    const latest = await readProvider.getBlockNumber();
    const step = 10000;
    const minBlock = Math.max(0, latest - 150000);
    let logs = [];

    for (let toBlock = latest; toBlock > minBlock; toBlock -= step) {
      const fromBlock = Math.max(minBlock, toBlock - step + 1);
      try {
        const chunk = await contract.queryFilter("CardMinted", fromBlock, toBlock);
        logs.push(...chunk);
        if (logs.length >= 20) break;
      } catch {
        // Lewati jika RPC membatasi chunk tertentu
      }
    }

    if (logs.length === 0) {
      for (let toBlock = latest; toBlock > minBlock; toBlock -= step) {
        const fromBlock = Math.max(minBlock, toBlock - step + 1);
        try {
          const chunk = await contract.queryFilter("TransferSingle", fromBlock, toBlock);
          const mintOnly = chunk.filter(
            (l) => l.args?.from === "0x0000000000000000000000000000000000000000"
          );
          logs.push(...mintOnly);
          if (logs.length >= 20) break;
        } catch {
          // Lewati jika RPC membatasi
        }
      }
    }

    return logs
      .filter((log) => !account || log.args?.to?.toLowerCase() === account.toLowerCase())
      .map((log) => {
        const id = Number(log.args?.cardId ?? log.args?.id ?? 0);
        const amount = Number(log.args?.amount ?? log.args?.value ?? 1);
        return {
          txHash: log.transactionHash,
          blockNumber: log.blockNumber,
          curator: log.args?.curator ?? log.args?.operator ?? "-",
          to: log.args?.to ?? "-",
          cardId: id,
          kategori: CARD_ID_TO_LABEL[id] || `Kartu #${id}`,
          amount,
          explorerUrl: `${SEPOLIA_EXPLORER}/tx/${log.transactionHash}`,
        };
      })
      .reverse();
  } catch (err) {
    console.warn("Gagal mengambil riwayat minting:", err);
    return [];
  }
}