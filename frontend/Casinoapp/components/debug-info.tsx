import React from 'react';
import { StyleSheet, TouchableOpacity } from 'react-native';
import { ThemedText } from './themed-text';
import { ThemedView } from './themed-view';
import { useWallet } from '@/hooks/use-wallet';
import { useMyChips } from '@/hooks/use-mychips';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { Colors } from '@/constants/theme';
import { CONTRACT_ADDRESSES } from '@/constants/contracts';
import { ethers } from 'ethers';

export function DebugInfo() {
  const { wallet } = useWallet();
  const { chipBalance, contract, refreshBalance } = useMyChips(wallet);
  const colorScheme = useColorScheme();

  const checkContractInfo = async () => {
    if (!contract || !wallet.signer) return;
    
    try {
      const name = await contract.name();
      const symbol = await contract.symbol();
      const totalSupply = await contract.totalSupply();
      const deployerBalance = await contract.balanceOf(wallet.address);
      
      console.log('=== Contract Info ===');
      console.log('Name:', name);
      console.log('Symbol:', symbol);
      console.log('Total Supply:', ethers.formatEther(totalSupply));
      console.log('Your Balance:', ethers.formatEther(deployerBalance));
      console.log('Contract Address:', CONTRACT_ADDRESSES.BSC_TESTNET.MYCHIPS);
      console.log('Your Address:', wallet.address);
    } catch (error: any) {
      console.error('Error checking contract:', error);
    }
  };

  if (!wallet.isConnected) return null;

  return (
    <ThemedView style={styles.debugContainer}>
      <ThemedText style={styles.debugTitle}>Debug Info</ThemedText>
      <ThemedText style={styles.debugText}>
        Contract: {CONTRACT_ADDRESSES.BSC_TESTNET.MYCHIPS.slice(0, 10)}...
      </ThemedText>
      <ThemedText style={styles.debugText}>
        Wallet: {wallet.address?.slice(0, 10)}...
      </ThemedText>
      <ThemedText style={styles.debugText}>
        Balance: {chipBalance} CHIPS
      </ThemedText>
      <TouchableOpacity 
        onPress={checkContractInfo}
        style={[styles.debugButton, { backgroundColor: colorScheme === 'dark' ? '#007AFF' : Colors[colorScheme ?? 'light'].tint }]}>
        <ThemedText style={styles.debugButtonText}>Check Contract Info (Console)</ThemedText>
      </TouchableOpacity>
      <TouchableOpacity 
        onPress={refreshBalance}
        style={[styles.debugButton, { backgroundColor: '#8E8E93' }]}>
        <ThemedText style={styles.debugButtonText}>Refresh Balance</ThemedText>
      </TouchableOpacity>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  debugContainer: {
    margin: 16,
    padding: 12,
    borderRadius: 8,
    backgroundColor: 'rgba(142, 142, 147, 0.1)',
  },
  debugTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  debugText: {
    fontSize: 11,
    marginBottom: 4,
    fontFamily: 'monospace',
  },
  debugButton: {
    padding: 8,
    borderRadius: 6,
    marginTop: 8,
    alignItems: 'center',
  },
  debugButtonText: {
    color: '#FFFFFF',
    fontSize: 12,
  },
});

