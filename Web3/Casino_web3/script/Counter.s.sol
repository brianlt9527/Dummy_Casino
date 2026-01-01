// SPDX-License-Identifier: UNLICENSED
pragma solidity ^0.8.13;

import {Script, console} from "forge-std/Script.sol";
import {MyChips, Gambling} from "../src/MyChips.sol";

contract CounterScript is Script {

    function setUp() public {}

    function run() public {
        vm.startBroadcast();

        MyChips myChips = new MyChips();

        Gambling gambling = new Gambling(address(myChips));
        console.log("Copy these addresses to frontend/Casinoapp/constants/contracts.ts:");
        console.log("MYCHIPS:", address(myChips));
        console.log("GAMBLING:", address(gambling));

        myChips.approve(address(gambling), type(uint256).max);

        myChips.transfer(address(gambling), 500_000 ether);
        vm.stopBroadcast();
    }
}
