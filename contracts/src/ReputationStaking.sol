// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/Pausable.sol";

/**
 * @title ReputationStaking
 * @notice Multi-token staking contract for reputation system with tiered benefits and slashing
 * @dev Supports TRAC and NEURO token staking with time-locked periods
 */
contract ReputationStaking is ReentrancyGuard, Ownable, Pausable {

    // Staking tiers with different benefits
    enum StakingTier {
        None,       // 0 - No stake
        Bronze,     // 1 - 1,000+ TRAC
        Silver,     // 2 - 10,000+ TRAC
        Gold,       // 3 - 100,000+ TRAC
        Platinum    // 4 - 1,000,000+ TRAC
    }

    // Individual stake information
    struct Stake {
        uint256 tracAmount;         // Amount of TRAC staked
        uint256 neuroAmount;        // Amount of NEURO staked
        uint256 stakedAt;           // Timestamp when staked
        uint256 unlockedAt;         // Timestamp when unlockable
        StakingTier tier;           // Current staking tier
        uint256 reputationBoost;    // Additional reputation points
        bool isSlashed;             // Whether stake has been slashed
    }

    // Token contracts
    IERC20 public immutable tracToken;
    IERC20 public immutable neuroToken;

    // Staking parameters
    uint256 public constant LOCK_PERIOD = 30 days;
    uint256 public constant BRONZE_THRESHOLD = 1_000 * 10**18;      // 1,000 TRAC
    uint256 public constant SILVER_THRESHOLD = 10_000 * 10**18;     // 10,000 TRAC
    uint256 public constant GOLD_THRESHOLD = 100_000 * 10**18;      // 100,000 TRAC
    uint256 public constant PLATINUM_THRESHOLD = 1_000_000 * 10**18; // 1,000,000 TRAC

    // Reputation multipliers per tier (in basis points, 10000 = 1x)
    uint256 public constant BRONZE_MULTIPLIER = 11000;   // 1.1x
    uint256 public constant SILVER_MULTIPLIER = 12500;   // 1.25x
    uint256 public constant GOLD_MULTIPLIER = 15000;     // 1.5x
    uint256 public constant PLATINUM_MULTIPLIER = 20000; // 2.0x

    // State
    mapping(address => Stake) public stakes;
    mapping(address => uint256) public reputationScores;

    uint256 public totalTracStaked;
    uint256 public totalNeuroStaked;
    uint256 public totalStakers;

    // Reputation oracle - authorized to update scores
    address public reputationOracle;

    // Events
    event Staked(
        address indexed user,
        uint256 tracAmount,
        uint256 neuroAmount,
        StakingTier tier,
        uint256 timestamp
    );

    event Unstaked(
        address indexed user,
        uint256 tracAmount,
        uint256 neuroAmount,
        uint256 timestamp
    );

    event Slashed(
        address indexed user,
        uint256 amount,
        string reason,
        uint256 timestamp
    );

    event ReputationUpdated(
        address indexed user,
        uint256 newScore,
        uint256 timestamp
    );

    event OracleUpdated(
        address indexed oldOracle,
        address indexed newOracle
    );

    // Modifiers
    modifier onlyOracle() {
        require(msg.sender == reputationOracle, "Not authorized oracle");
        _;
    }

    /**
     * @notice Initialize the staking contract
     * @param _tracToken Address of TRAC token
     * @param _neuroToken Address of NEURO token
     */
    constructor(
        address _tracToken,
        address _neuroToken
    ) Ownable(msg.sender) {
        require(_tracToken != address(0), "Invalid TRAC address");
        require(_neuroToken != address(0), "Invalid NEURO address");

        tracToken = IERC20(_tracToken);
        neuroToken = IERC20(_neuroToken);
        reputationOracle = msg.sender; // Owner is initial oracle
    }

    /**
     * @notice Stake TRAC and/or NEURO tokens
     * @param _tracAmount Amount of TRAC to stake
     * @param _neuroAmount Amount of NEURO to stake
     */
    function stake(
        uint256 _tracAmount,
        uint256 _neuroAmount
    ) external nonReentrant whenNotPaused {
        require(
            _tracAmount >= BRONZE_THRESHOLD || stakes[msg.sender].tracAmount > 0,
            "Minimum stake not met"
        );
        require(!stakes[msg.sender].isSlashed, "Address is slashed");

        Stake storage userStake = stakes[msg.sender];

        // If first time staking, increment staker count
        if (userStake.tracAmount == 0 && userStake.neuroAmount == 0) {
            totalStakers++;
        }

        // Transfer tokens from user
        if (_tracAmount > 0) {
            require(
                tracToken.transferFrom(msg.sender, address(this), _tracAmount),
                "TRAC transfer failed"
            );
            userStake.tracAmount += _tracAmount;
            totalTracStaked += _tracAmount;
        }

        if (_neuroAmount > 0) {
            require(
                neuroToken.transferFrom(msg.sender, address(this), _neuroAmount),
                "NEURO transfer failed"
            );
            userStake.neuroAmount += _neuroAmount;
            totalNeuroStaked += _neuroAmount;
        }

        // Update stake info
        userStake.stakedAt = block.timestamp;
        userStake.unlockedAt = block.timestamp + LOCK_PERIOD;
        userStake.tier = _calculateTier(userStake.tracAmount);
        userStake.reputationBoost = _calculateReputationBoost(userStake.tier);

        emit Staked(
            msg.sender,
            _tracAmount,
            _neuroAmount,
            userStake.tier,
            block.timestamp
        );
    }

    /**
     * @notice Unstake all tokens after lock period
     */
    function unstake() external nonReentrant {
        Stake storage userStake = stakes[msg.sender];

        require(
            userStake.tracAmount > 0 || userStake.neuroAmount > 0,
            "No stake found"
        );
        require(block.timestamp >= userStake.unlockedAt, "Stake still locked");
        require(!userStake.isSlashed, "Cannot unstake slashed stake");

        uint256 tracAmount = userStake.tracAmount;
        uint256 neuroAmount = userStake.neuroAmount;

        // Update totals
        totalTracStaked -= tracAmount;
        totalNeuroStaked -= neuroAmount;
        totalStakers--;

        // Clear stake
        delete stakes[msg.sender];

        // Transfer tokens back to user
        if (tracAmount > 0) {
            require(
                tracToken.transfer(msg.sender, tracAmount),
                "TRAC transfer failed"
            );
        }

        if (neuroAmount > 0) {
            require(
                neuroToken.transfer(msg.sender, neuroAmount),
                "NEURO transfer failed"
            );
        }

        emit Unstaked(msg.sender, tracAmount, neuroAmount, block.timestamp);
    }

    /**
     * @notice Emergency unstake with penalty (10% fee)
     * @dev Can be called before lock period ends
     */
    function emergencyUnstake() external nonReentrant {
        Stake storage userStake = stakes[msg.sender];

        require(
            userStake.tracAmount > 0 || userStake.neuroAmount > 0,
            "No stake found"
        );
        require(!userStake.isSlashed, "Cannot unstake slashed stake");

        uint256 tracAmount = userStake.tracAmount;
        uint256 neuroAmount = userStake.neuroAmount;

        // Calculate penalty (10%)
        uint256 tracPenalty = (tracAmount * 1000) / 10000;
        uint256 neuroPenalty = (neuroAmount * 1000) / 10000;

        uint256 tracToReturn = tracAmount - tracPenalty;
        uint256 neuroToReturn = neuroAmount - neuroPenalty;

        // Update totals
        totalTracStaked -= tracAmount;
        totalNeuroStaked -= neuroAmount;
        totalStakers--;

        // Clear stake
        delete stakes[msg.sender];

        // Transfer tokens (minus penalty) back to user
        if (tracToReturn > 0) {
            require(
                tracToken.transfer(msg.sender, tracToReturn),
                "TRAC transfer failed"
            );
        }

        if (neuroToReturn > 0) {
            require(
                neuroToken.transfer(msg.sender, neuroToReturn),
                "NEURO transfer failed"
            );
        }

        // Penalties go to contract owner (treasury)
        if (tracPenalty > 0) {
            require(
                tracToken.transfer(owner(), tracPenalty),
                "TRAC penalty transfer failed"
            );
        }

        if (neuroPenalty > 0) {
            require(
                neuroToken.transfer(owner(), neuroPenalty),
                "NEURO penalty transfer failed"
            );
        }

        emit Unstaked(msg.sender, tracToReturn, neuroToReturn, block.timestamp);
    }

    /**
     * @notice Slash a user's stake for malicious behavior
     * @param _user Address to slash
     * @param _percentage Percentage to slash (0-100)
     * @param _reason Reason for slashing
     */
    function slash(
        address _user,
        uint256 _percentage,
        string calldata _reason
    ) external onlyOracle {
        require(_percentage <= 100, "Invalid percentage");

        Stake storage userStake = stakes[_user];
        require(
            userStake.tracAmount > 0 || userStake.neuroAmount > 0,
            "No stake to slash"
        );

        // Calculate slash amounts
        uint256 tracSlashAmount = (userStake.tracAmount * _percentage) / 100;
        uint256 neuroSlashAmount = (userStake.neuroAmount * _percentage) / 100;

        // Update stake
        userStake.tracAmount -= tracSlashAmount;
        userStake.neuroAmount -= neuroSlashAmount;
        userStake.isSlashed = true;
        userStake.tier = _calculateTier(userStake.tracAmount);

        // Update totals
        totalTracStaked -= tracSlashAmount;
        totalNeuroStaked -= neuroSlashAmount;

        // Slashed tokens go to treasury
        if (tracSlashAmount > 0) {
            require(
                tracToken.transfer(owner(), tracSlashAmount),
                "TRAC slash transfer failed"
            );
        }

        if (neuroSlashAmount > 0) {
            require(
                neuroToken.transfer(owner(), neuroSlashAmount),
                "NEURO slash transfer failed"
            );
        }

        emit Slashed(_user, tracSlashAmount + neuroSlashAmount, _reason, block.timestamp);
    }

    /**
     * @notice Update reputation score (called by oracle)
     * @param _user User address
     * @param _score Reputation score (0-1000)
     */
    function updateReputationScore(
        address _user,
        uint256 _score
    ) external onlyOracle {
        require(_score <= 1000, "Score out of range");

        reputationScores[_user] = _score;

        emit ReputationUpdated(_user, _score, block.timestamp);
    }

    /**
     * @notice Get effective reputation score (base + boost from staking)
     * @param _user User address
     * @return Effective reputation score
     */
    function getEffectiveReputation(address _user) external view returns (uint256) {
        uint256 baseScore = reputationScores[_user];
        Stake memory userStake = stakes[_user];

        if (userStake.tracAmount == 0) {
            return baseScore;
        }

        // Apply tier multiplier
        uint256 multiplier = _getTierMultiplier(userStake.tier);
        uint256 boostedScore = (baseScore * multiplier) / 10000;

        // Cap at 1000
        return boostedScore > 1000 ? 1000 : boostedScore;
    }

    /**
     * @notice Get staking tier for an address
     * @param _user User address
     * @return Staking tier
     */
    function getStakingTier(address _user) external view returns (StakingTier) {
        return stakes[_user].tier;
    }

    /**
     * @notice Get total staked value in TRAC equivalent
     * @param _user User address
     * @return Total staked value
     */
    function getTotalStaked(address _user) external view returns (uint256) {
        Stake memory userStake = stakes[_user];
        // Simplified: assumes NEURO = TRAC (in production, use oracle price)
        return userStake.tracAmount + userStake.neuroAmount;
    }

    /**
     * @notice Set reputation oracle address
     * @param _newOracle New oracle address
     */
    function setReputationOracle(address _newOracle) external onlyOwner {
        require(_newOracle != address(0), "Invalid oracle address");

        address oldOracle = reputationOracle;
        reputationOracle = _newOracle;

        emit OracleUpdated(oldOracle, _newOracle);
    }

    /**
     * @notice Pause staking (emergency)
     */
    function pause() external onlyOwner {
        _pause();
    }

    /**
     * @notice Unpause staking
     */
    function unpause() external onlyOwner {
        _unpause();
    }

    /**
     * @dev Calculate staking tier based on TRAC amount
     */
    function _calculateTier(uint256 _tracAmount) internal pure returns (StakingTier) {
        if (_tracAmount >= PLATINUM_THRESHOLD) return StakingTier.Platinum;
        if (_tracAmount >= GOLD_THRESHOLD) return StakingTier.Gold;
        if (_tracAmount >= SILVER_THRESHOLD) return StakingTier.Silver;
        if (_tracAmount >= BRONZE_THRESHOLD) return StakingTier.Bronze;
        return StakingTier.None;
    }

    /**
     * @dev Calculate reputation boost based on tier
     */
    function _calculateReputationBoost(StakingTier _tier) internal pure returns (uint256) {
        if (_tier == StakingTier.Platinum) return 200; // +200 points
        if (_tier == StakingTier.Gold) return 150;     // +150 points
        if (_tier == StakingTier.Silver) return 100;   // +100 points
        if (_tier == StakingTier.Bronze) return 50;    // +50 points
        return 0;
    }

    /**
     * @dev Get tier multiplier
     */
    function _getTierMultiplier(StakingTier _tier) internal pure returns (uint256) {
        if (_tier == StakingTier.Platinum) return PLATINUM_MULTIPLIER;
        if (_tier == StakingTier.Gold) return GOLD_MULTIPLIER;
        if (_tier == StakingTier.Silver) return SILVER_MULTIPLIER;
        if (_tier == StakingTier.Bronze) return BRONZE_MULTIPLIER;
        return 10000; // 1x (no boost)
    }
}
