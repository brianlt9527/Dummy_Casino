# Casino App Setup Guide

This frontend app connects to your MyChips and Gambling smart contracts.

## Prerequisites

1. **Deploy your contracts** to BSC Testnet (or your preferred network)
2. **Get contract addresses** from deployment
3. **Install dependencies**

## Setup Steps

### 1. Install Dependencies

```bash
cd frontend/Casinoapp
npm install
```

### 2. Update Contract Addresses

Edit `constants/contracts.ts` and update the contract addresses:

```typescript
export const CONTRACT_ADDRESSES = {
  BSC_TESTNET: {
    MYCHIPS: "0xYourMyChipsAddress",      // Replace with your deployed MyChips address
    GAMBLING: "0xYourGamblingAddress",    // Replace with your deployed Gambling address
  },
  // ... other networks
};
```

### 3. Run the App

```bash
# For web (recommended for testing)
npm run web

# For iOS
npm run ios

# For Android
npm run android
```

## Features

- ✅ **Wallet Connection**: Connect MetaMask or other Web3 wallets
- ✅ **CHIPS Balance**: View your token balance
- ✅ **Place Bets**: Bet on Small (3-10) or Big (11-18)
- ✅ **Real-time Updates**: Balance updates automatically after transactions
- ✅ **House Balance**: View the casino's balance

## How to Use

1. **Connect Wallet**: Click "Connect Wallet" button and approve in MetaMask
2. **View Balance**: Your CHIPS balance is displayed at the top
3. **Place Bet**:
   - Enter bet amount
   - Select Small or Big
   - Click "Place Bet"
   - Approve token spending (first time only)
   - Confirm transaction in MetaMask
4. **View Results**: Win/loss notification appears after transaction

## Game Rules

- **Small**: Win if random number is 3-10
- **Big**: Win if random number is 11-18
- **Payout**: 2x your bet if you win
- **Random Number**: Generated from block timestamp and your address (3-18 range)

## Network Configuration

The app is configured for **BSC Testnet** by default. To change networks:

1. Update `NETWORKS` in `constants/contracts.ts`
2. Update `CONTRACT_ADDRESSES` for your network
3. Make sure your wallet is connected to the correct network

## Troubleshooting

### "Please install MetaMask"
- Install MetaMask browser extension
- Or use a mobile wallet that supports WalletConnect

### "Contract not initialized"
- Check that contract addresses are set correctly
- Ensure addresses are not `0x0000...0000`
- Verify you're on the correct network

### "Insufficient balance"
- Make sure you have enough CHIPS tokens
- Check that you've approved the gambling contract to spend tokens

### Transaction Fails
- Check you have enough BNB/ETH for gas fees
- Verify contract addresses are correct
- Ensure you're on the correct network

## Development Notes

- The app uses **ethers.js v6** for Web3 interactions
- Contract ABIs are simplified - full ABIs can be added if needed
- Event listeners automatically update balances
- The app works best on web browsers with MetaMask

## Next Steps

1. Deploy contracts to your network
2. Update contract addresses in `constants/contracts.ts`
3. Test the app with small amounts first
4. Customize UI/UX as needed

