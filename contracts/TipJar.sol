// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/// @title TipJar — minimal Celo POC
/// @notice Anyone can send CELO with a short public message. The owner can withdraw.
contract TipJar {
    struct Tip {
        address from;
        uint256 amount;
        string message;
        uint64 timestamp;
    }

    uint256 public constant MAX_MESSAGE_LENGTH = 140;

    address public immutable owner;
    Tip[] private tips;
    uint256 public totalTipped;

    event Tipped(address indexed from, uint256 amount, string message);
    event Withdrawn(address indexed to, uint256 amount);

    error EmptyTip();
    error MessageTooLong();
    error NotOwner();
    error NothingToWithdraw();
    error TransferFailed();

    constructor() {
        owner = msg.sender;
    }

    /// @notice Send a tip (in CELO) with a message.
    function tip(string calldata message) external payable {
        if (msg.value == 0) revert EmptyTip();
        if (bytes(message).length > MAX_MESSAGE_LENGTH) revert MessageTooLong();

        tips.push(Tip(msg.sender, msg.value, message, uint64(block.timestamp)));
        totalTipped += msg.value;
        emit Tipped(msg.sender, msg.value, message);
    }

    /// @notice Owner pulls the whole balance.
    function withdraw() external {
        if (msg.sender != owner) revert NotOwner();
        uint256 bal = address(this).balance;
        if (bal == 0) revert NothingToWithdraw();

        (bool ok, ) = owner.call{value: bal}("");
        if (!ok) revert TransferFailed();
        emit Withdrawn(owner, bal);
    }

    function tipCount() external view returns (uint256) {
        return tips.length;
    }

    /// @notice Latest `n` tips, newest first (keeps reads cheap as the list grows).
    function latestTips(uint256 n) external view returns (Tip[] memory out) {
        uint256 len = tips.length;
        if (n > len) n = len;
        out = new Tip[](n);
        for (uint256 i = 0; i < n; i++) {
            out[i] = tips[len - 1 - i];
        }
    }
}
