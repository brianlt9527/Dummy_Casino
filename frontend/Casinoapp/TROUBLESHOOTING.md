# Troubleshooting: Frontend Not Connecting to Contracts

## Common Issues and Solutions

### 1. ❌ Contract Addresses Not Set

**Problem:** Contract addresses are still `0x0000...0000` (placeholder)

**Solution:**
1. Deploy your contracts using Foundry:
   ```bash
   cd Web3/Casino_web3
   make deploy_bnb_testnet
   ```
2. Copy the deployed addresses from the terminal output
3. Update `constants/contracts.ts`:
   ```typescript
   export const CONTRACT_ADDRESSES = {
     BSC_TESTNET: {
       MYCHIPS: "0xYourActualMyChipsAddress",
       GAMBLING: "0xYourActualGamblingAddress",
     },
   };
   ```

### 2. ❌ Wrong Network

**Problem:** Wallet is connected to wrong network (e.g., Ethereum Mainnet instead of BSC Testnet)

**Solution:**
- Switch MetaMask to BSC Testnet (Chain ID: 97)
- Or update `constants/contracts.ts` to match your network
- The app uses BSC_TESTNET by default

### 3. ❌ Contract Not Deployed

**Problem:** Contracts haven't been deployed yet

**Solution:**
1. Make sure you have:
   - `.env` file with `PRIVATE_KEY` and `BSC_TESTNET_RPC_URL`
   - Testnet BNB for gas fees
2. Deploy contracts:
   ```bash
   cd Web3/Casino_web3
   forge script script/Counter.s.sol:CounterScript \
     --rpc-url $BSC_TESTNET_RPC_URL \
     --private-key $PRIVATE_KEY \
     --broadcast
   ```

### 4. ❌ ABI Mismatch

**Problem:** Contract ABI doesn't match actual contract interface

**Solution:**
- Get the full ABI from your deployment or use Foundry's artifacts:
  ```bash
  cat Web3/Casino_web3/out/MyChips.sol/MyChips.json | jq .abi
  ```
- Update `constants/contracts.ts` with the complete ABI

### 5. ❌ No Tokens/CHIPS

**Problem:** Wallet has no CHIPS tokens to bet with

**Solution:**
- The deployer gets 1,000,000 CHIPS automatically
- Transfer some CHIPS to your test wallet
- Or use the `mint` function if you're the owner

### 6. ❌ Approval Not Given

**Problem:** Gambling contract not approved to spend tokens

**Solution:**
- The app should handle this automatically
- First bet will require approval transaction
- Check MetaMask for pending approval transaction

## Debugging Steps

### Step 1: Check Contract Addresses
Open browser console and check:
```javascript
// In browser console after connecting wallet
console.log('MyChips Address:', '0x...'); // Check constants/contracts.ts
console.log('Gambling Address:', '0x...'); // Check constants/contracts.ts
```

### Step 2: Verify Network
```javascript
// Check current network
window.ethereum.request({ method: 'eth_chainId' }).then(console.log);
// Should return: "0x61" (97 in hex = BSC Testnet)
```

### Step 3: Test Contract Connection
```javascript
// Test if contract exists
const provider = new ethers.BrowserProvider(window.ethereum);
const code = await provider.getCode('0xYourContractAddress');
console.log('Contract code:', code); // Should not be "0x"
```

### Step 4: Check Wallet Balance
```javascript
// Check CHIPS balance
const tokenContract = new ethers.Contract(
  '0xYourMyChipsAddress',
  ['function balanceOf(address) view returns (uint256)'],
  provider
);
const balance = await tokenContract.balanceOf('0xYourWalletAddress');
console.log('CHIPS Balance:', ethers.formatEther(balance));
```

## Quick Fix Checklist

- [ ] Contracts deployed to BSC Testnet
- [ ] Contract addresses updated in `constants/contracts.ts`
- [ ] Wallet connected to BSC Testnet (Chain ID: 97)
- [ ] Wallet has testnet BNB for gas
- [ ] Wallet has CHIPS tokens
- [ ] Browser console shows no errors
- [ ] MetaMask is installed and unlocked

## Getting Contract Addresses After Deployment

After deploying, you'll see output like:
```
== Return ==
0x1234567890123456789012345678901234567890  # MyChips address
0x0987654321098765432109876543210987654321  # Gambling address
```

Copy these addresses to `constants/contracts.ts`.

## Testing the Connection

1. Open the app in browser
2. Open browser DevTools (F12)
3. Go to Console tab
4. Connect wallet
5. Check for any error messages
6. Try to view balance - should show your CHIPS balance
7. Try to place a small bet

## Still Not Working?

1. Check browser console for specific error messages
2. Verify contract addresses are correct (not 0x0000...0000)
3. Ensure you're on the correct network
4. Make sure contracts are actually deployed (check on BSCScan)
5. Verify you have the latest code changes

