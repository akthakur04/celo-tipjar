const hre = require("hardhat");
const cfg = require("fs").readFileSync("frontend/config.js","utf8");
const address = cfg.match(/"address": "(0x[0-9a-fA-F]+)"/)[1];
(async () => {
  const [, a, b] = await hre.ethers.getSigners();
  const jar = await hre.ethers.getContractAt("TipJar", address);
  await (await jar.connect(a).tip("gm from Celo 🌱", { value: hre.ethers.parseEther("0.5") })).wait();
  await (await jar.connect(b).tip("Great POC, keep building!", { value: hre.ethers.parseEther("1.25") })).wait();
  console.log("seeded; tipCount =", (await jar.tipCount()).toString());
})();
