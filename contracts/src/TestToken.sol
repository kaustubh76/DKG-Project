// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "./MockERC20.sol";

/**
 * @title TestToken
 * @notice Test ERC20 token for Base Sepolia testing (alias for MockERC20)
 * @dev This is only for testing when official TRAC token is not available
 */
contract TestToken is MockERC20 {
    constructor(
        string memory name,
        string memory symbol,
        uint256 initialSupply
    ) MockERC20(name, symbol, 18) {
        // Mint initial supply to deployer
        _mint(msg.sender, initialSupply);
    }
}
