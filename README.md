# 🌱 Celo Tip Jar — MVP / POC

A minimal end-to-end Celo dApp: a Solidity contract that accepts CELO tips with a short public
message, and a single-page frontend that reads the jar and sends tips with a browser wallet.

```
celo-tipjar/
├── contracts/TipJar.sol      # tip(message) payable · latestTips(n) · withdraw() (owner)
├── test/TipJar.test.js       # 4 Hardhat tests (events, ordering, reverts, owner withdraw)
├── scripts/deploy.js         # deploys + writes frontend/config.js (address, ABI, chain info)
├── scripts/seed-local.js     # sends 2 demo tips on the local chain
├── frontend/index.html       # plain HTML + ethers v6, no build step
└── hardhat.config.js         # networks: localhost, celoSepolia (testnet), celo (mainnet)
```

## What it shows

| Concept | Where |
|---|---|
| Payable function + native CELO | `tip()` |
| Custom errors, events | `TipJar.sol` |
| Read without a wallet (public RPC) | `JsonRpcProvider` in `index.html` |
| Wallet connect + auto add/switch to Celo network | `ensureNetwork()` |
| Live UI updates from contract events | `readContract.on("Tipped", …)` |
| Owner-only action | `withdraw()` + owner panel |

## Run it locally (no wallet funds needed)

```bash
npm install
```

```bash
npm test
```

In one terminal:

```bash
npm run node
```

In another:

```bash
npm run deploy:local && npm run seed:local && npm run frontend
```

Open http://localhost:5173. To send tips from the UI, import one of the private keys printed by
`npm run node` into MetaMask (test keys only) — the dApp adds the "Hardhat Local" network for you.

## Deploy to Celo Sepolia testnet

1. Create a fresh MetaMask account for testing and fund it at https://faucet.celo.org/celo-sepolia
2. `cp .env.example .env` and set `PRIVATE_KEY` to that test account's key
3. Deploy and serve:

```bash
npm run deploy:celoSepolia
```

```bash
npm run frontend
```

The deploy script rewrites `frontend/config.js` for Celo Sepolia (chain id `11142220`), prints the
Blockscout link, and the dApp will prompt the wallet to add/switch to the network.

For mainnet use `npm run deploy:celo` (chain id `42220`) — only after a review.

## Next steps (ideas to grow the POC)

- Accept **cUSD / USDT** stablecoins via ERC-20 `approve` + `transferFrom`
  (Celo supports paying gas in stablecoins via fee abstraction too).
- Run inside **MiniPay** (Opera's Celo wallet) — the page already uses the injected `window.ethereum`.
- Swap the frontend to Next.js + wagmi/viem (e.g. `npx @celo/celo-composer@latest create`).
- Verify the contract on Blockscout / Celoscan with `npx hardhat verify`.
