require("@nomicfoundation/hardhat-toolbox");
require("dotenv").config();

// Deployer account: either a 12/24-word MNEMONIC (uses the same derivation path as
// MetaMask, account #MNEMONIC_INDEX, default 0 = "Account 1") or a single PRIVATE_KEY.
function deployerAccounts() {
  const mnemonic = process.env.MNEMONIC?.trim();
  if (mnemonic) {
    return {
      mnemonic,
      path: "m/44'/60'/0'/0",
      initialIndex: Number(process.env.MNEMONIC_INDEX || 0),
      count: 1,
    };
  }
  const key = process.env.PRIVATE_KEY?.trim();
  if (key) return [key.startsWith("0x") ? key : `0x${key}`]; // MetaMask exports keys without 0x
  return [];
}
const accounts = deployerAccounts();

/** @type import('hardhat/config').HardhatUserConfig */
module.exports = {
  solidity: {
    version: "0.8.24",
    settings: { optimizer: { enabled: true, runs: 200 } },
  },
  networks: {
    // Celo Sepolia testnet (replaced Alfajores in 2025). Faucet: https://faucet.celo.org/celo-sepolia
    celoSepolia: {
      url: process.env.CELO_SEPOLIA_RPC || "https://forno.celo-sepolia.celo-testnet.org",
      chainId: 11142220,
      accounts,
    },
    // Celo mainnet
    celo: {
      url: process.env.CELO_RPC || "https://forno.celo.org",
      chainId: 42220,
      accounts,
    },
  },
};
