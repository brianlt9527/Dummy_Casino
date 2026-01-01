// SPDX-License-Identifier: UNLICENSED
pragma solidity ^0.8.20;

import {Test} from "forge-std/Test.sol";
import {MyChips} from "../src/MyChips.sol";
import {Gambling} from "../src/MyChips.sol";

contract MyTokenTest is Test {
    MyChips public token;
    Gambling public gambling;
    address public player = address(0x1111);

    function setUp() public {
        token = new MyChips();
        gambling = new Gambling(address(token));
    }

    function test_InitialSupply() public {
        assertEq(token.totalSupply(), 1_000_000 * 10**18);
        assertEq(token.balanceOf(address(this)), 1_000_000 * 10**18);
    }

    function test_TokenName() public {
        assertEq(token.name(), "MyChips");
        assertEq(token.symbol(), "CHIPS");
    }

    function test_Transfer() public {
        address recipient = address(0x1);
        uint256 amount = 10 * 10**18;
        
        token.transfer(recipient, amount);
        
        assertEq(token.balanceOf(recipient), amount);
    }

    function test_Mint() public {
        address recipient = address(0x2);
        uint256 amount = 50 * 10**18;
        
        token.mint(recipient, amount);
        
        assertEq(token.balanceOf(recipient), amount);
        assertEq(token.totalSupply(), 1_000_000 * 10**18 + amount);
    }

    function test_GamblingEmitsEvent() public {
        uint256 betAmount = 10 * 10**18;
        
        token.transfer(player, betAmount);
        vm.prank(player);
        token.approve(address(gambling), betAmount);
        
        vm.expectEmit(true, false, false, false);
        emit Gambling.GamePlayed(player, betAmount, Gambling.Choice.Small, false, 0);
        
        vm.prank(player);
        gambling.PlaceBet(betAmount, Gambling.Choice.Small);
    }

    function test_PlayerWinsAndHouseTransfersTokens() public {
        uint256 betAmount = 100 * 10**18;
        uint256 payout = betAmount * 2;
        
        token.transfer(address(gambling), payout);
        token.transfer(player, betAmount);

        vm.prank(player);
        token.approve(address(gambling), betAmount);
        
        uint256 houseBalanceBefore = gambling.houseBalance();
        uint256 playerBalanceBefore = token.balanceOf(player);
        
        vm.prank(player);
        gambling.PlaceBet(betAmount, Gambling.Choice.Big);
        
        uint256 houseBalanceAfter = gambling.houseBalance();
        uint256 playerBalanceAfter = token.balanceOf(player);

        assertEq(
            houseBalanceAfter + playerBalanceAfter,
            houseBalanceBefore + playerBalanceBefore
        );
    }
    
    function test_Withdraw() public {
        uint256 amount = 100 * 10**18;
        uint256 ownerBalanceBefore = token.balanceOf(address(this));
        token.transfer(address(gambling), amount);
        gambling.withdraw(amount);
        assertEq(token.balanceOf(address(gambling)), 0);
        assertEq(token.balanceOf(address(this)), ownerBalanceBefore);
    }
}
