import { network } from "hardhat";
import { expect } from "chai";

const { ethers } = await network.connect();

// =====================================================================
// SPEC TokenV2 — minimal ERC-20 (EIP-20)
//
// Kontrak : contracts/TokenV2.sol  (constructor(uint256 initialSupply))
// Metadata: name = "TokenV2", symbol = "TKN", decimals = 18
//
// Revert string yang dipakai di test ini:
//   "Zero address"            -> to (transfer/transferFrom) atau spender (approve) == address(0)
//   "Insufficient balance"    -> saldo kurang
//   "Insufficient allowance"  -> allowance kurang
//
// Aturan main: JANGAN ubah test ini biar hijau. Yang diubah kontraknya.
// Kalau ada test yang menurutmu salah, tanya dulu sebelum ngubah.
// =====================================================================

const SUPPLY = 1000n;

async function deployToken() {
  const signers = await ethers.getSigners();
  const [owner, alice, bob, carol] = signers;
  const token = await ethers.deployContract("TokenV2", [SUPPLY]);
  await token.waitForDeployment();
  return { token, owner, alice, bob, carol };
}

describe("TokenV2", function () {
  describe("constructor & metadata", function () {
    it("totalSupply = initialSupply, semua saldo awal masuk ke deployer", async function () {
      const { token, owner } = await deployToken();

      expect(await token.totalSupply()).to.equal(SUPPLY);
      expect(await token.balanceOf(owner.address)).to.equal(SUPPLY);
    });

    it("address lain mulai dari 0", async function () {
      const { token, alice, bob } = await deployToken();

      expect(await token.balanceOf(alice.address)).to.equal(0n);
      expect(await token.balanceOf(bob.address)).to.equal(0n);
    });

    it("metadata: name, symbol, decimals", async function () {
      const { token } = await deployToken();

      expect(await token.name()).to.equal("TokenV2");
      expect(await token.symbol()).to.equal("TKN");
      expect(await token.decimals()).to.equal(18n);
    });

    it("deploy emit Transfer(address(0) -> deployer, supply)", async function () {
      const [owner] = await ethers.getSigners();
      const token = await ethers.deployContract("TokenV2", [SUPPLY]);
      await token.waitForDeployment();

      await expect(token.deploymentTransaction())
        .to.emit(token, "Transfer")
        .withArgs(ethers.ZeroAddress, owner.address, SUPPLY);
    });
  });

  describe("transfer", function () {
    it("memindahkan saldo dan emit Transfer", async function () {
      const { token, owner, alice } = await deployToken();

      const tx = await token.connect(owner).transfer(alice.address, 100n);

      expect(await token.balanceOf(owner.address)).to.equal(900n);
      expect(await token.balanceOf(alice.address)).to.equal(100n);
      await expect(tx)
        .to.emit(token, "Transfer")
        .withArgs(owner.address, alice.address, 100n);
    });

    it("bisa transfer seluruh saldo sampai 0", async function () {
      const { token, owner, alice } = await deployToken();

      await token.connect(owner).transfer(alice.address, SUPPLY);

      expect(await token.balanceOf(owner.address)).to.equal(0n);
      expect(await token.balanceOf(alice.address)).to.equal(SUPPLY);
    });

    it("transfer 0 token tetap boleh (EIP-20 membolehkan)", async function () {
      const { token, owner, alice } = await deployToken();

      await expect(token.connect(owner).transfer(alice.address, 0n))
        .to.emit(token, "Transfer")
        .withArgs(owner.address, alice.address, 0n);
    });

    it("transfer ke diri sendiri: saldo tidak berubah", async function () {
      const { token, owner } = await deployToken();

      await expect(token.connect(owner).transfer(owner.address, 100n))
        .to.emit(token, "Transfer")
        .withArgs(owner.address, owner.address, 100n);

      expect(await token.balanceOf(owner.address)).to.equal(SUPPLY);
    });

    it("revert kalau saldo kurang, dan saldo tidak berubah", async function () {
      const { token, owner, alice, bob } = await deployToken();
      await token.connect(owner).transfer(alice.address, 100n);

      await expect(token.connect(alice).transfer(bob.address, 101n)).to.be.revertedWith(
        "Insufficient balance",
      );

      expect(await token.balanceOf(alice.address)).to.equal(100n);
      expect(await token.balanceOf(bob.address)).to.equal(0n);
    });

    it("revert kalau ke address(0)", async function () {
      const { token, owner } = await deployToken();

      await expect(
        token.connect(owner).transfer(ethers.ZeroAddress, 1n),
      ).to.be.revertedWith("Zero address");
    });
  });

  describe("approve", function () {
    it("set allowance, emit Approval, dan return true", async function () {
      const { token, owner, alice } = await deployToken();

      expect(
        await token.connect(owner).approve.staticCall(alice.address, 100n),
      ).to.equal(true);

      const tx = await token.connect(owner).approve(alice.address, 100n);

      expect(await token.allowance(owner.address, alice.address)).to.equal(100n);
      await expect(tx)
        .to.emit(token, "Approval")
        .withArgs(owner.address, alice.address, 100n);
    });

    it("approve TIDAK butuh saldo", async function () {
      const { token, alice, bob } = await deployToken();
      // alice saldonya 0, tapi tetap boleh ngasih izin ke bob
      await token.connect(alice).approve(bob.address, 50n);

      expect(await token.allowance(alice.address, bob.address)).to.equal(50n);
    });

    it("approve menimpa allowance sebelumnya (bukan ditambah)", async function () {
      const { token, owner, alice } = await deployToken();

      await token.connect(owner).approve(alice.address, 100n);
      await token.connect(owner).approve(alice.address, 30n);

      expect(await token.allowance(owner.address, alice.address)).to.equal(30n);
    });

    it("approve ke address(0) revert", async function () {
      const { token, owner } = await deployToken();

      await expect(
        token.connect(owner).approve(ethers.ZeroAddress, 10n),
      ).to.be.revertedWith("Zero address");
    });
  });

  describe("transferFrom", function () {
    it("sukses: saldo pindah, allowance berkurang, emit Transfer + Approval", async function () {
      const { token, owner, alice, bob } = await deployToken();
      await token.connect(owner).approve(alice.address, 100n);

      const tx = await token
        .connect(alice)
        .transferFrom(owner.address, bob.address, 40n);

      expect(await token.balanceOf(owner.address)).to.equal(960n);
      expect(await token.balanceOf(alice.address)).to.equal(0n);
      expect(await token.balanceOf(bob.address)).to.equal(40n);
      expect(await token.allowance(owner.address, alice.address)).to.equal(60n);
      await expect(tx)
        .to.emit(token, "Transfer")
        .withArgs(owner.address, bob.address, 40n);
      await expect(tx)
        .to.emit(token, "Approval")
        .withArgs(owner.address, alice.address, 60n);
    });

    it("bisa dipakai berkali-kali sampai allowance habis", async function () {
      const { token, owner, alice, bob } = await deployToken();
      await token.connect(owner).approve(alice.address, 100n);

      await token.connect(alice).transferFrom(owner.address, bob.address, 60n);
      await token.connect(alice).transferFrom(owner.address, bob.address, 40n);

      expect(await token.allowance(owner.address, alice.address)).to.equal(0n);
      expect(await token.balanceOf(bob.address)).to.equal(100n);

      await expect(
        token.connect(alice).transferFrom(owner.address, bob.address, 1n),
      ).to.be.revertedWith("Insufficient allowance");
    });

    it("revert kalau allowance kurang, dan saldo tidak berubah", async function () {
      const { token, owner, alice, bob } = await deployToken();
      await token.connect(owner).approve(alice.address, 50n);

      await expect(
        token.connect(alice).transferFrom(owner.address, bob.address, 51n),
      ).to.be.revertedWith("Insufficient allowance");

      expect(await token.balanceOf(owner.address)).to.equal(SUPPLY);
      expect(await token.balanceOf(bob.address)).to.equal(0n);
    });

    it("revert kalau belum pernah approve sama sekali", async function () {
      const { token, owner, alice, bob } = await deployToken();

      await expect(
        token.connect(alice).transferFrom(owner.address, bob.address, 1n),
      ).to.be.revertedWith("Insufficient allowance");
    });

    it("revert kalau saldo owner kurang walau allowance cukup (bug Token V1)", async function () {
      const { token, owner, alice, bob } = await deployToken();
      await token.connect(owner).approve(alice.address, SUPPLY);
      // owner pakai 900 saldonya, sisa 100. Allowance tetap 1000.
      await token.connect(owner).transfer(bob.address, 900n);

      await expect(
        token.connect(alice).transferFrom(owner.address, bob.address, 101n),
      ).to.be.revertedWith("Insufficient balance");

      // 100 masih bisa
      await token.connect(alice).transferFrom(owner.address, bob.address, 100n);
      expect(await token.balanceOf(owner.address)).to.equal(0n);
    });

    it("revert kalau ke address(0)", async function () {
      const { token, owner, alice } = await deployToken();
      await token.connect(owner).approve(alice.address, 100n);

      await expect(
        token.connect(alice).transferFrom(owner.address, ethers.ZeroAddress, 10n),
      ).to.be.revertedWith("Zero address");
    });

    it("allowance max uint256 TIDAK berkurang (pola approve unlimited, dipakai DEX)", async function () {
      const { token, owner, alice, bob } = await deployToken();
      await token.connect(owner).approve(alice.address, ethers.MaxUint256);

      await token.connect(alice).transferFrom(owner.address, bob.address, 40n);

      expect(await token.balanceOf(bob.address)).to.equal(40n);
      expect(await token.allowance(owner.address, alice.address)).to.equal(
        ethers.MaxUint256,
      );
    });
  });

  describe("invariant", function () {
    it("totalSupply tetap dan jumlah semua saldo == totalSupply", async function () {
      const { token, owner, alice, bob, carol } = await deployToken();

      await token.connect(owner).transfer(alice.address, 250n);
      await token.connect(alice).approve(bob.address, 100n);
      await token.connect(bob).transferFrom(alice.address, carol.address, 100n);
      await token.connect(carol).transfer(owner.address, 40n);

      const total = await token.totalSupply();
      let sum = 0n;
      for (const account of [owner, alice, bob, carol]) {
        sum += await token.balanceOf(account.address);
      }

      expect(total).to.equal(SUPPLY);
      expect(sum).to.equal(SUPPLY);
    });
  });
});
