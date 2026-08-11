import {
  createSolanaRpc,
  devnet,
  generateKeyPair,
  createKeyPairFromBytes,
  createSignerFromKeyPair,
  createKeyPairSignerFromBytes,
} from "@solana/kit";
import { readFile, writeFile } from "fs/promises";

const WALLET_FILE = "wallet.json";
const rpc = createSolanaRpc(devnet("https://api.devnet.solana.com"));

async function loadOrCreateWallet() {
  try {
    // Try load an existing wallet
    const data = JSON.parse(await readFile(WALLET_FILE, "utf8"));
    const secretBytes = new Uint8Array(data);
    const wallet = await createKeyPairSignerFromBytes(secretBytes)
    console.log("Loaded existing wallet:", wallet.address);
    return wallet;
  } catch {
    // No wallet file found, create a new one
    // Pass `true` so the keys are executable for persistance
    const keyPair = await generateKeyPair(true);

    // Export the public key (raw format works for public keys)
    const publicKeyBytes = new Uint8Array(
      await crypto.subtle.exportKey("raw", keyPair.publicKey)
    );

    // Export the private key using pkcs8 format
    // (Node.js does not support raw private key export)
    const pkcs8 = await crypto.subtle.exportKey("pkcs8", keyPair.privateKey);
    const privateKeyBytes = new Uint8Array(pkcs8).slice(-32);

    // Solana keypair formate: 64 bytes (32 private+ 32 public)
    const keypairBytes = new Uint8Array(64);
    keypairBytes.set(privateKeyBytes);
    keypairBytes.set(publicKeyBytes, 32);

    await writeFile(
      WALLET_FILE,
      JSON.stringify({ secretKey: Array.from(keypairBytes)}),
    );

    const wallet = await createKeyPairSignerFromBytes(keypairBytes);
    console.log("Created new wallet:", wallet.address);
    console.log(`Saved to ${WALLET_FILE}`)
    return wallet;
  }
}

const wallet = await loadOrCreateWallet();

// check balance
const { value: balance } = await rpc.getBalance(wallet.address).send();
const balanceInSol = Number(balance) / 1e9;

console.log(`\nAddress: ${wallet.address}`);
console.log(`Balance: ${balanceInSol} SOL`);

if (balanceInSol == 0) {
  console.log(
    `\n This wallet has no SOL. visit https://faucet.solana.com/ and airdrop some to:`
  );
  console.log(wallet.address)
}
