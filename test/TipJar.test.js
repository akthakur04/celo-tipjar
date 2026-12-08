const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("TipJar", function () {
  async function deploy() {
    const [owner, alice, bob] = await ethers.getSigners();
    const jar = await ethers.deployContract("TipJar");
    return { jar, owner, alice, bob };
  }

  it("records tips and emits an event", async function () {
    const { jar, alice } = await deploy();
    const amount = ethers.parseEther("1");

    await expect(jar.connect(alice).tip("gm from Celo", { value: amount }))
      .to.emit(jar, "Tipped")
      .withArgs(alice.address, amount, "gm from Celo");

    expect(await jar.tipCount()).to.equal(1n);
    expect(await jar.totalTipped()).to.equal(amount);
  });

  it("returns latest tips newest-first", async function () {
    const { jar, alice, bob } = await deploy();
    await jar.connect(alice).tip("first", { value: 1n });
    await jar.connect(bob).tip("second", { value: 2n });

    const tips = await jar.latestTips(10);
    expect(tips.length).to.equal(2);
    expect(tips[0].message).to.equal("second");
    expect(tips[0].from).to.equal(bob.address);
    expect(tips[1].message).to.equal("first");
  });

  it("rejects empty tips and long messages", async function () {
    const { jar, alice } = await deploy();
    await expect(jar.connect(alice).tip("hi")).to.be.revertedWithCustomError(jar, "EmptyTip");
    await expect(jar.connect(alice).tip("x".repeat(141), { value: 1n }))
      .to.be.revertedWithCustomError(jar, "MessageTooLong");
  });

  it("lets only the owner withdraw", async function () {
    const { jar, owner, alice } = await deploy();
    const amount = ethers.parseEther("2");
    await jar.connect(alice).tip("thanks", { value: amount });

    await expect(jar.connect(alice).withdraw()).to.be.revertedWithCustomError(jar, "NotOwner");
    await expect(jar.connect(owner).withdraw()).to.changeEtherBalances(
      [owner, jar],
      [amount, -amount]
    );
    await expect(jar.connect(owner).withdraw()).to.be.revertedWithCustomError(jar, "NothingToWithdraw");
  });
});
