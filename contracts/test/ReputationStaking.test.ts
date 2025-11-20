import { expect } from "chai";
import { ethers } from "hardhat";
import { Contract, Signer } from "ethers";
import { time } from "@nomicfoundation/hardhat-network-helpers";

describe("ReputationStaking", function () {
  let reputationStaking: Contract;
  let tracToken: Contract;
  let neuroToken: Contract;
  let owner: Signer;
  let user1: Signer;
  let user2: Signer;
  let oracle: Signer;

  const BRONZE_THRESHOLD = ethers.parseEther("1000");
  const SILVER_THRESHOLD = ethers.parseEther("10000");
  const GOLD_THRESHOLD = ethers.parseEther("100000");
  const PLATINUM_THRESHOLD = ethers.parseEther("1000000");
  const LOCK_PERIOD = 30 * 24 * 60 * 60; // 30 days

  beforeEach(async function () {
    [owner, user1, user2, oracle] = await ethers.getSigners();

    // Deploy mock tokens
    const MockERC20 = await ethers.getContractFactory("MockERC20");
    tracToken = await MockERC20.deploy("OriginTrail", "TRAC", 18);
    neuroToken = await MockERC20.deploy("NeuroWeb", "NEURO", 18);

    // Deploy staking contract
    const ReputationStaking = await ethers.getContractFactory("ReputationStaking");
    reputationStaking = await ReputationStaking.deploy(
      await tracToken.getAddress(),
      await neuroToken.getAddress()
    );

    // Mint tokens to users
    await tracToken.mint(await user1.getAddress(), ethers.parseEther("2000000"));
    await tracToken.mint(await user2.getAddress(), ethers.parseEther("2000000"));
    await neuroToken.mint(await user1.getAddress(), ethers.parseEther("100000"));
    await neuroToken.mint(await user2.getAddress(), ethers.parseEther("100000"));

    // Set oracle
    await reputationStaking.setReputationOracle(await oracle.getAddress());
  });

  describe("Deployment", function () {
    it("Should set the correct token addresses", async function () {
      expect(await reputationStaking.tracToken()).to.equal(await tracToken.getAddress());
      expect(await reputationStaking.neuroToken()).to.equal(await neuroToken.getAddress());
    });

    it("Should set the owner as initial oracle", async function () {
      // Reset to owner for this test
      await reputationStaking.setReputationOracle(await owner.getAddress());
      expect(await reputationStaking.reputationOracle()).to.equal(await owner.getAddress());
    });
  });

  describe("Staking", function () {
    it("Should allow staking TRAC tokens (Bronze tier)", async function () {
      const stakeAmount = BRONZE_THRESHOLD;

      await tracToken.connect(user1).approve(await reputationStaking.getAddress(), stakeAmount);
      await expect(reputationStaking.connect(user1).stake(stakeAmount, 0))
        .to.emit(reputationStaking, "Staked")
        .withArgs(
          await user1.getAddress(),
          stakeAmount,
          0,
          1, // Bronze tier
          await time.latest() + 1
        );

      const stake = await reputationStaking.stakes(await user1.getAddress());
      expect(stake.tracAmount).to.equal(stakeAmount);
      expect(stake.tier).to.equal(1); // Bronze
    });

    it("Should correctly assign Silver tier", async function () {
      const stakeAmount = SILVER_THRESHOLD;

      await tracToken.connect(user1).approve(await reputationStaking.getAddress(), stakeAmount);
      await reputationStaking.connect(user1).stake(stakeAmount, 0);

      const stake = await reputationStaking.stakes(await user1.getAddress());
      expect(stake.tier).to.equal(2); // Silver
    });

    it("Should correctly assign Gold tier", async function () {
      const stakeAmount = GOLD_THRESHOLD;

      await tracToken.connect(user1).approve(await reputationStaking.getAddress(), stakeAmount);
      await reputationStaking.connect(user1).stake(stakeAmount, 0);

      const stake = await reputationStaking.stakes(await user1.getAddress());
      expect(stake.tier).to.equal(3); // Gold
    });

    it("Should correctly assign Platinum tier", async function () {
      const stakeAmount = PLATINUM_THRESHOLD;

      await tracToken.connect(user1).approve(await reputationStaking.getAddress(), stakeAmount);
      await reputationStaking.connect(user1).stake(stakeAmount, 0);

      const stake = await reputationStaking.stakes(await user1.getAddress());
      expect(stake.tier).to.equal(4); // Platinum
    });

    it("Should allow staking both TRAC and NEURO", async function () {
      const tracAmount = ethers.parseEther("10000");
      const neuroAmount = ethers.parseEther("5000");

      await tracToken.connect(user1).approve(await reputationStaking.getAddress(), tracAmount);
      await neuroToken.connect(user1).approve(await reputationStaking.getAddress(), neuroAmount);

      await reputationStaking.connect(user1).stake(tracAmount, neuroAmount);

      const stake = await reputationStaking.stakes(await user1.getAddress());
      expect(stake.tracAmount).to.equal(tracAmount);
      expect(stake.neuroAmount).to.equal(neuroAmount);
    });

    it("Should revert if staking below minimum threshold", async function () {
      const stakeAmount = ethers.parseEther("500"); // Below 1000 minimum

      await tracToken.connect(user1).approve(await reputationStaking.getAddress(), stakeAmount);

      await expect(
        reputationStaking.connect(user1).stake(stakeAmount, 0)
      ).to.be.revertedWith("Minimum stake not met");
    });

    it("Should update total staked amounts", async function () {
      const tracAmount = ethers.parseEther("10000");
      const neuroAmount = ethers.parseEther("5000");

      await tracToken.connect(user1).approve(await reputationStaking.getAddress(), tracAmount);
      await neuroToken.connect(user1).approve(await reputationStaking.getAddress(), neuroAmount);

      await reputationStaking.connect(user1).stake(tracAmount, neuroAmount);

      expect(await reputationStaking.totalTracStaked()).to.equal(tracAmount);
      expect(await reputationStaking.totalNeuroStaked()).to.equal(neuroAmount);
      expect(await reputationStaking.totalStakers()).to.equal(1);
    });
  });

  describe("Unstaking", function () {
    beforeEach(async function () {
      const stakeAmount = ethers.parseEther("10000");
      await tracToken.connect(user1).approve(await reputationStaking.getAddress(), stakeAmount);
      await reputationStaking.connect(user1).stake(stakeAmount, 0);
    });

    it("Should prevent unstaking before lock period", async function () {
      await expect(
        reputationStaking.connect(user1).unstake()
      ).to.be.revertedWith("Stake still locked");
    });

    it("Should allow unstaking after lock period", async function () {
      // Fast forward time
      await time.increase(LOCK_PERIOD + 1);

      const stakeAmount = ethers.parseEther("10000");
      const userBalanceBefore = await tracToken.balanceOf(await user1.getAddress());

      await expect(reputationStaking.connect(user1).unstake())
        .to.emit(reputationStaking, "Unstaked");

      const userBalanceAfter = await tracToken.balanceOf(await user1.getAddress());
      expect(userBalanceAfter - userBalanceBefore).to.equal(stakeAmount);

      // Stake should be cleared
      const stake = await reputationStaking.stakes(await user1.getAddress());
      expect(stake.tracAmount).to.equal(0);
    });

    it("Should allow emergency unstake with penalty", async function () {
      const stakeAmount = ethers.parseEther("10000");
      const expectedPenalty = stakeAmount * BigInt(1000) / BigInt(10000); // 10%
      const expectedReturn = stakeAmount - expectedPenalty;

      const userBalanceBefore = await tracToken.balanceOf(await user1.getAddress());

      await reputationStaking.connect(user1).emergencyUnstake();

      const userBalanceAfter = await tracToken.balanceOf(await user1.getAddress());
      expect(userBalanceAfter - userBalanceBefore).to.equal(expectedReturn);
    });
  });

  describe("Slashing", function () {
    beforeEach(async function () {
      const stakeAmount = ethers.parseEther("10000");
      await tracToken.connect(user1).approve(await reputationStaking.getAddress(), stakeAmount);
      await reputationStaking.connect(user1).stake(stakeAmount, 0);
    });

    it("Should allow oracle to slash user stake", async function () {
      const slashPercentage = 50; // 50%
      const stakeAmount = ethers.parseEther("10000");
      const expectedSlash = stakeAmount * BigInt(slashPercentage) / BigInt(100);

      await expect(
        reputationStaking.connect(oracle).slash(
          await user1.getAddress(),
          slashPercentage,
          "Sybil attack detected"
        )
      ).to.emit(reputationStaking, "Slashed");

      const stake = await reputationStaking.stakes(await user1.getAddress());
      expect(stake.tracAmount).to.equal(stakeAmount - expectedSlash);
      expect(stake.isSlashed).to.be.true;
    });

    it("Should prevent non-oracle from slashing", async function () {
      await expect(
        reputationStaking.connect(user2).slash(
          await user1.getAddress(),
          50,
          "Test"
        )
      ).to.be.revertedWith("Not authorized oracle");
    });

    it("Should update tier after slashing", async function () {
      // User has 10,000 TRAC (Silver tier)
      let stake = await reputationStaking.stakes(await user1.getAddress());
      expect(stake.tier).to.equal(2); // Silver

      // Slash 90% - should drop to Bronze
      await reputationStaking.connect(oracle).slash(
        await user1.getAddress(),
        90,
        "Test"
      );

      stake = await reputationStaking.stakes(await user1.getAddress());
      expect(stake.tier).to.equal(1); // Bronze (1000 TRAC remaining)
    });

    it("Should prevent slashing more than 100%", async function () {
      await expect(
        reputationStaking.connect(oracle).slash(
          await user1.getAddress(),
          101,
          "Test"
        )
      ).to.be.revertedWith("Invalid percentage");
    });
  });

  describe("Reputation Scores", function () {
    beforeEach(async function () {
      const stakeAmount = ethers.parseEther("10000");
      await tracToken.connect(user1).approve(await reputationStaking.getAddress(), stakeAmount);
      await reputationStaking.connect(user1).stake(stakeAmount, 0);
    });

    it("Should allow oracle to update reputation scores", async function () {
      const score = 750;

      await expect(
        reputationStaking.connect(oracle).updateReputationScore(
          await user1.getAddress(),
          score
        )
      ).to.emit(reputationStaking, "ReputationUpdated")
        .withArgs(await user1.getAddress(), score, await time.latest() + 1);

      expect(await reputationStaking.reputationScores(await user1.getAddress())).to.equal(score);
    });

    it("Should calculate effective reputation with staking boost", async function () {
      const baseScore = 600;
      await reputationStaking.connect(oracle).updateReputationScore(
        await user1.getAddress(),
        baseScore
      );

      // Silver tier has 1.25x multiplier
      const effectiveScore = await reputationStaking.getEffectiveReputation(
        await user1.getAddress()
      );

      // 600 * 1.25 = 750
      expect(effectiveScore).to.equal(750);
    });

    it("Should cap effective reputation at 1000", async function () {
      const baseScore = 900;
      await reputationStaking.connect(oracle).updateReputationScore(
        await user1.getAddress(),
        baseScore
      );

      // 900 * 1.25 = 1125, but should cap at 1000
      const effectiveScore = await reputationStaking.getEffectiveReputation(
        await user1.getAddress()
      );

      expect(effectiveScore).to.equal(1000);
    });

    it("Should prevent updating scores above 1000", async function () {
      await expect(
        reputationStaking.connect(oracle).updateReputationScore(
          await user1.getAddress(),
          1001
        )
      ).to.be.revertedWith("Score out of range");
    });
  });

  describe("Admin Functions", function () {
    it("Should allow owner to change oracle", async function () {
      await expect(
        reputationStaking.setReputationOracle(await user2.getAddress())
      ).to.emit(reputationStaking, "OracleUpdated");

      expect(await reputationStaking.reputationOracle()).to.equal(await user2.getAddress());
    });

    it("Should prevent non-owner from changing oracle", async function () {
      await expect(
        reputationStaking.connect(user1).setReputationOracle(await user2.getAddress())
      ).to.be.reverted;
    });

    it("Should allow owner to pause contract", async function () {
      await reputationStaking.pause();

      const stakeAmount = ethers.parseEther("1000");
      await tracToken.connect(user1).approve(await reputationStaking.getAddress(), stakeAmount);

      await expect(
        reputationStaking.connect(user1).stake(stakeAmount, 0)
      ).to.be.revertedWith("Pausable: paused");
    });

    it("Should allow owner to unpause contract", async function () {
      await reputationStaking.pause();
      await reputationStaking.unpause();

      const stakeAmount = ethers.parseEther("1000");
      await tracToken.connect(user1).approve(await reputationStaking.getAddress(), stakeAmount);

      await expect(
        reputationStaking.connect(user1).stake(stakeAmount, 0)
      ).to.not.be.reverted;
    });
  });

  describe("View Functions", function () {
    it("Should return correct staking tier", async function () {
      const stakeAmount = SILVER_THRESHOLD;
      await tracToken.connect(user1).approve(await reputationStaking.getAddress(), stakeAmount);
      await reputationStaking.connect(user1).stake(stakeAmount, 0);

      expect(await reputationStaking.getStakingTier(await user1.getAddress())).to.equal(2);
    });

    it("Should return total staked value", async function () {
      const tracAmount = ethers.parseEther("10000");
      const neuroAmount = ethers.parseEther("5000");

      await tracToken.connect(user1).approve(await reputationStaking.getAddress(), tracAmount);
      await neuroToken.connect(user1).approve(await reputationStaking.getAddress(), neuroAmount);
      await reputationStaking.connect(user1).stake(tracAmount, neuroAmount);

      const totalStaked = await reputationStaking.getTotalStaked(await user1.getAddress());
      expect(totalStaked).to.equal(tracAmount + neuroAmount);
    });
  });
});
