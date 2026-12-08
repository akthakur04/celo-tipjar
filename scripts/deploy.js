// Deploys TipJar and writes frontend/config.js so the dApp knows where to find it.
const fs = require("fs");
const path = require("path");
const hre = require("hardhat");

const CHAINS = {
  31337: {
    chainName: "Hardhat Local",
    rpcUrls: ["http://127.0.0.1:8545"],
    nativeCurrency: { name: "ETH", symbol: "ETH", decimals: 18 },
    blockExplorerUrls: [],
  },
  11142220: {
    chainName: "Celo Sepolia Testnet",
    rpcUrls: ["https://forno.celo-sepolia.celo-testnet.org"],
    nativeCurrency: { name: "CELO", symbol: "CELO", decimals: 18 },
    blockExplorerUrls: ["https://celo-sepolia.blockscout.com"],
  },
  42220: {
    chainName: "Celo Mainnet",
    rpcUrls: ["https://forno.celo.org"],
    nativeCurrency: { name: "CELO", symbol: "CELO", decimals: 18 },
    blockExplorerUrls: ["https://celoscan.io"],
  },
};

async function main() {
  const [deployer] = await hre.ethers.getSigners();
  if (!deployer) throw new Error("No deployer account. Set PRIVATE_KEY in .env");

  const { chainId } = await hre.ethers.provider.getNetwork();
  console.log(`Deploying from ${deployer.address} on chain ${chainId}...`);

  const jar = await hre.ethers.deployContract("TipJar");
  await jar.waitForDeployment();
  const address = await jar.getAddress();
  console.log(`TipJar deployed at ${address}`);

  const artifact = await hre.artifacts.readArtifact("TipJar");
  const chain = CHAINS[Number(chainId)] || CHAINS[31337];
  const config = {
    address,
    chainId: Number(chainId),
    chainIdHex: "0x" + chainId.toString(16),
    ...chain,
    abi: artifact.abi,
  };

  const out = path.join(__dirname, "..", "frontend", "config.js");
  fs.writeFileSync(out, `window.TIPJAR_CONFIG = ${JSON.stringify(config, null, 2)};\n`);
  console.log(`Wrote ${path.relative(process.cwd(), out)}`);

  if (chain.blockExplorerUrls[0]) {
    console.log(`Explorer: ${chain.blockExplorerUrls[0]}/address/${address}`);
  }
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
