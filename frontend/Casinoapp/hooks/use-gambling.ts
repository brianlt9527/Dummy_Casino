import { useState, useEffect } from 'react';
import { ethers } from 'ethers';
import { GAMBLING_ABI, CONTRACT_ADDRESSES, CHOICE } from '@/constants/contracts';
import { WalletState } from './use-wallet';

export interface GameResult {
  player: string;
  amount: string;
  choice: number;
  won: boolean;
  result: number;
}

export function useGambling(wallet: WalletState, approve: (spender: string, amount: string) => Promise<any>) {
  const [contract, setContract] = useState<ethers.Contract | null>(null);
  const [houseBalance, setHouseBalance] = useState<string>('0');
  const [isPlacingBet, setIsPlacingBet] = useState(false);

  useEffect(() => {
    if (wallet.signer) {
      const address = CONTRACT_ADDRESSES.BSC_TESTNET.GAMBLING;
      if (address && address !== '0x0000000000000000000000000000000000000000') {
        try {
          const gamblingContract = new ethers.Contract(address, GAMBLING_ABI, wallet.signer);
          setContract(gamblingContract);
        } catch (error) {
          console.error('Error initializing Gambling contract:', error);
        }
      } else {
        console.warn('Gambling contract address not set! Please update constants/contracts.ts');
      }
    }
  }, [wallet.signer]);

  const refreshHouseBalance = async () => {
    if (contract) {
      try {
        const balance = await contract.houseBalance();
        setHouseBalance(ethers.formatEther(balance));
      } catch (error) {
        console.error('Error fetching house balance:', error);
      }
    }
  };

  useEffect(() => {
    if (contract) {
      refreshHouseBalance();
      
      // Listen for GamePlayed events
      contract.on('GamePlayed', () => {
        refreshHouseBalance();
      });

      return () => {
        contract.removeAllListeners();
      };
    }
  }, [contract]);

  const placeBet = async (amount: string, choice: number): Promise<GameResult | null> => {
    if (!contract || !wallet.signer) {
      throw new Error('Contract or wallet not initialized');
    }

    setIsPlacingBet(true);
    try {
      const amountWei = ethers.parseEther(amount);
      const gamblingAddress = CONTRACT_ADDRESSES.BSC_TESTNET.GAMBLING;

      // Approve tokens first - ensure approval is sufficient
      console.log('Approving tokens...', { amount, gamblingAddress });
      try {
        await approve(gamblingAddress, amount);
        console.log('Approval successful');
      } catch (approvalError: any) {
        console.error('Approval failed:', approvalError);
        throw new Error(`Token approval failed: ${approvalError?.message || 'Please try again'}`);
      }

      // Place bet
      console.log('Placing bet...', { amountWei: amountWei.toString(), choice });
      const tx = await contract.PlaceBet(amountWei, choice);
      console.log('Transaction sent:', tx.hash);
      const receipt = await tx.wait();
      console.log('Transaction confirmed:', receipt.hash);

      // Find GamePlayed event in receipt
      const event = receipt.logs.find((log: ethers.Log) => {
        try {
          const parsed = contract.interface.parseLog(log);
          return parsed?.name === 'GamePlayed';
        } catch {
          return false;
        }
      });

      if (event) {
        const parsed = contract.interface.parseLog(event);
        const eventChoice = Number(parsed?.args[2]);
        const eventWon = parsed?.args[3];
        const eventResult = Number(parsed?.args[4]);
        
        console.log('GamePlayed event parsed:', {
          player: parsed?.args[0],
          amount: ethers.formatEther(parsed?.args[1]),
          choice: eventChoice,
          choiceName: eventChoice === 0 ? 'Small' : eventChoice === 1 ? 'Big' : 'Unknown',
          won: eventWon,
          result: eventResult,
          expectedWin: (eventChoice === 1 && eventResult >= 11) || (eventChoice === 0 && eventResult <= 10),
        });
        
        const result: GameResult = {
          player: parsed?.args[0],
          amount: ethers.formatEther(parsed?.args[1]),
          choice: eventChoice,
          won: eventWon,
          result: eventResult,
        };
        return result;
      }

      return null;
    } catch (error: any) {
      console.error('Error placing bet:', error);
      
      // Check if it's a transaction execution reverted error
      const isTransactionReverted = 
        error?.code === 'CALL_EXCEPTION' ||
        error?.message?.includes('transaction execution reverted') ||
        error?.message?.includes('execution reverted');
      
      if (isTransactionReverted) {
        // Create a simplified error with details
        const simplifiedError: any = new Error('Transaction failure');
        simplifiedError.isTransactionFailure = true;
        simplifiedError.details = error.message || JSON.stringify(error, null, 2);
        simplifiedError.originalError = error;
        throw simplifiedError;
      }
      
      // Parse error to provide better messages for other errors
      let errorMessage = 'Failed to place bet';
      
      if (error?.data) {
        // Check for common ERC20 errors
        const errorData = error.data;
        if (typeof errorData === 'string' && errorData.includes('0x118cdaa7')) {
          errorMessage = 'Insufficient token allowance. Please approve the gambling contract to spend your tokens.';
        } else if (error?.reason) {
          errorMessage = error.reason;
        } else if (error?.message) {
          if (error.message.includes('insufficient allowance') || error.message.includes('ERC20InsufficientAllowance')) {
            errorMessage = 'Insufficient token allowance. Please approve the gambling contract to spend your tokens.';
          } else if (error.message.includes('insufficient balance') || error.message.includes('ERC20InsufficientBalance')) {
            errorMessage = 'Insufficient token balance.';
          } else {
            errorMessage = error.message;
          }
        }
      } else if (error?.reason) {
        errorMessage = error.reason;
      } else if (error?.message) {
        errorMessage = error.message;
      }
      
      throw new Error(errorMessage);
    } finally {
      setIsPlacingBet(false);
    }
  };

  return {
    contract,
    houseBalance,
    placeBet,
    isPlacingBet,
    refreshHouseBalance,
  };
}

