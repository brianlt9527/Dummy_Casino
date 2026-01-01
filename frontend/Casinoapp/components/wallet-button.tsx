import React from 'react';
import { StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { ThemedText } from './themed-text';
import { ThemedView } from './themed-view';
import { useWallet } from '@/hooks/use-wallet';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { Colors } from '@/constants/theme';

export function WalletButton() {
  const { wallet, connectWallet, disconnectWallet } = useWallet();
  const colorScheme = useColorScheme();

  const handlePress = () => {
    if (wallet.isConnected) {
      Alert.alert(
        'Disconnect Wallet',
        `Connected: ${wallet.address?.slice(0, 6)}...${wallet.address?.slice(-4)}`,
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Disconnect', onPress: disconnectWallet, style: 'destructive' },
        ]
      );
    } else {
      connectWallet();
    }
  };

  return (
    <TouchableOpacity
      style={[
        styles.button,
        {
          backgroundColor: wallet.isConnected
            ? (colorScheme === 'dark' ? '#007AFF' : Colors[colorScheme ?? 'light'].tint)
            : '#007AFF',
        },
      ]}
      onPress={handlePress}>
      <ThemedText style={styles.buttonText}>
        {wallet.isConnected
          ? `${wallet.address?.slice(0, 6)}...${wallet.address?.slice(-4)}`
          : 'Connect Wallet'}
      </ThemedText>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 150,
  },
  buttonText: {
    color: '#FFFFFF',
    fontWeight: '600',
    fontSize: 16,
  },
});

