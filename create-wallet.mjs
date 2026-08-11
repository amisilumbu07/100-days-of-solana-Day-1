// import { generateKeyPair } from "@solana/kit";

// // Generate a brand new generateKeyPair
// const wallet = await generateKeyPair();

// console.log("Your new wallet address:", wallet.publicKey);
// console.log(
//   "\nThis address is your public key. It's safe to share."
// );
// console.log(
//   "\nThis private key is your secret. Keep it safe!"
// );

import {
  generateKeyPairSigner,
  createSolanaRpc,
  devnet,
} from "@solana/kit";

const rpc = createSolanaRpc(devnet("https://api.devnet.solana.com"));

// Generate a brand new keypair
const wallet = await generateKeyPairSigner();

console.log("Wallet address:", wallet.address);
console.log("\n--- Go to https://faucet.solana.com/ and airdrop SOL to this address ---");
console.log("--- Then run this script again with the same address to check the balance ---\n");

// To check a specific address you've already funded, replace the line below:
// const { value: balance } = await rpc.getBalance(address("YOUR_ADDRESS_HERE")).send();
const { value: balance } = await rpc.getBalance(wallet.address).send();
const balanceInSol = Number(balance) / 1_000_000_000;

console.log(`Balance: ${balanceInSol} SOL`);
// console.log("Your new wallet address:", wallet.address);
// console.log(
//   "\nThis address is your public key. It's safe to share."
// );
// console.log(
//   "The private key stays in memory. In a real app, you'd save it securely."
// );
