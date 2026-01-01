import { useState, useEffect } from 'react';
import { ethers } from 'ethers';
import { MYCHIPS_ABI, CONTRACT_ADDRESSES, NETWORKS } from '@/constants/contracts';
import { WalletState } from './use-wallet';

export function useMyChips(wallet: WalletState) {
  const [chipBalance, setChipBalance] = useState<string>('0');
  const [contract, setContract] = useState<ethers.Contract | null>(null);

  useEffect(() => {
    if (wallet.signer) {
      // Use BSC Testnet for now - you can make this configurable
      const address = CONTRACT_ADDRESSES.BSC_TESTNET.MYCHIPS;
      if (address && address !== '0x0000000000000000000000000000000000000000') {
        try {
          console.log('Initializing MyChips contract at:', address);
          const chipContract = new ethers.Contract(address, MYCHIPS_ABI, wallet.signer);
          
          // Test if contract exists by calling a view function
          chipContract.name().then((name: string) => {
            console.log('MyChips contract connected! Token name:', name);
            setContract(chipContract);
          }).catch((error: any) => {
            console.error('Failed to connect to MyChips contract:', error);
            console.error('Make sure you are on BSC Testnet and contract is deployed');
          });
        } catch (error) {
          console.error('Error initializing MyChips contract:', error);
        }
      } else {
        console.warn('MyChips contract address not set! Please update constants/contracts.ts');
      }
    }
  }, [wallet.signer]);

  const refreshBalance = async () => {
    if (contract && wallet.address) {
      try {
        console.log('Fetching balance for:', wallet.address);
        const balance = await contract.balanceOf(wallet.address);
        const formatted = ethers.formatEther(balance);
        console.log('CHIPS balance:', formatted);
        setChipBalance(formatted);
      } catch (error: any) {
        console.error('Error fetching chip balance:', error);
        console.error('Error details:', error.message, error.code);
        // Set to '0' on error to show something
        setChipBalance('0');
      }
    } else {
      console.log('Cannot refresh balance - contract:', !!contract, 'address:', wallet.address);
    }
  };

  useEffect(() => {
    if (contract && wallet.address) {
      refreshBalance();
      
      // Listen for Transfer events
      const filter = contract.filters.Transfer(wallet.address, null);
      contract.on(filter, () => {
        refreshBalance();
      });

      const filterFrom = contract.filters.Transfer(null, wallet.address);
      contract.on(filterFrom, () => {
        refreshBalance();
      });

      return () => {
        contract.removeAllListeners();
      };
    }
  }, [contract, wallet.address]);

  const approve = async (spender: string, amount: string) => {
    if (!contract || !wallet.address) throw new Error('Contract or wallet not initialized');
    
    const amountWei = ethers.parseEther(amount);
    
    // Check current allowance first
    try {
      const currentAllowance = await contract.allowance(wallet.address, spender);
      console.log('Current allowance:', ethers.formatEther(currentAllowance), 'CHIPS');
      console.log('Required amount:', amount, 'CHIPS');
      
      // If allowance is sufficient, skip approval
      if (currentAllowance >= amountWei) {
        console.log('Allowance sufficient, skipping approval');
        return { hash: '0x', wait: async () => ({ status: 1 }) };
      }
    } catch (error) {
      console.error('Error checking allowance:', error);
    }
    
    // Approve tokens
    console.log('Approving', amount, 'CHIPS for spender:', spender);
    try {
      const tx = await contract.approve(spender, amountWei);
      console.log('Approval transaction sent:', tx.hash);
      const receipt = await tx.wait();
      console.log('Approval confirmed:', receipt.hash);
      return receipt;
    } catch (error: any) {
      console.error('Approval error:', error);
      throw new Error(`Approval failed: ${error?.reason || error?.message || 'Unknown error'}`);
    }
  };

  return {
    chipBalance,
    contract,
    refreshBalance,
    approve,
  };
}

