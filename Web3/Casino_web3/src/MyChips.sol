// SPDX-License-Identifier: UNLICENSED
pragma solidity ^0.8.20;

import {ERC20} from "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import {ERC20Permit} from "@openzeppelin/contracts/token/ERC20/extensions/ERC20Permit.sol";
import {Ownable} from "@openzeppelin/contracts/access/Ownable.sol";

contract MyChips is ERC20, Ownable, ERC20Permit {
    constructor()
        ERC20("MyChips", "CHIPS")
        Ownable(msg.sender)
        ERC20Permit("MyChips")
   {
        uint256 supply = 1_000_000 * 10 ** decimals();
        _mint(msg.sender, supply);
    }

    function mint(address to, uint256 amount) public onlyOwner {
        _mint(to, amount);
    }
    
}

contract Gambling {
    MyChips public immutable token;
    address public owner;

    enum Choice { Small, Big }

    event GamePlayed(address indexed player, uint256 amount, Choice choice, bool won, uint256 result);

    constructor(address tokenAddress) {
        token = MyChips(tokenAddress);
        owner = msg.sender;
    }

    function PlaceBet (uint256 amount, Choice choice) external {
        require(amount > 0, "Amount must be greater than 0");
        require(token.balanceOf(msg.sender) >= amount, "Insufficient balance");
        token.transferFrom(msg.sender, address(this), amount);

        uint256 result = (uint256(keccak256(abi.encodePacked(block.timestamp, msg.sender))) % 16) + 3;

        bool won = false;
        if ((choice == Choice.Big && result >= 11) || (choice == Choice.Small && result <= 10)) {
            won = true;
        }

        if (won) {
            uint256 payout = amount * 2;
            token.transfer(msg.sender, payout);
        }

        emit GamePlayed(msg.sender, amount, choice, won, result);
        }

        function houseBalance() external view returns (uint256) {
        return token.balanceOf(address(this));
        }

        modifier onlyOwner() {
        require(msg.sender == owner, "Not owner");
        _;
        }

        function withdraw(uint256 amount) external onlyOwner {
        token.transfer(msg.sender, amount);
        }
}


