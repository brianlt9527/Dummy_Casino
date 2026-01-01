import React, { useState } from 'react';
import { StyleSheet, TouchableOpacity, TextInput, Alert, ScrollView, ActivityIndicator } from 'react-native';
import { ThemedText } from './themed-text';
import { ThemedView } from './themed-view';
import { useWallet } from '@/hooks/use-wallet';
import { useMyChips } from '@/hooks/use-mychips';
import { useGambling } from '@/hooks/use-gambling';
import { CHOICE } from '@/constants/contracts';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { Colors } from '@/constants/theme';
import { DiceAnimation } from './dice-animation';

export function CasinoScreen() {
  const { wallet } = useWallet();
  const { chipBalance, refreshBalance, approve } = useMyChips(wallet);
  const { houseBalance, placeBet, isPlacingBet, refreshHouseBalance } = useGambling(wallet, approve);
  const [betAmount, setBetAmount] = useState('');
  const [selectedChoice, setSelectedChoice] = useState<number | null>(null);
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [errorDetails, setErrorDetails] = useState<string>('');
  const [showErrorDetails, setShowErrorDetails] = useState(false);
  const [lastResult, setLastResult] = useState<{
    player: string;
    amount: string;
    choice: number;
    won: boolean;
    result: number;
  } | null>(null);
  const colorScheme = useColorScheme();

  const handlePlaceBet = async () => {
    // Clear any previous error
    setErrorMessage('');
    setErrorDetails('');
    setShowErrorDetails(false);

    // Check if bet amount is entered
    if (!betAmount || betAmount.trim() === '' || betAmount === '0') {
      setErrorMessage('⚠️ Please enter the amount of CHIPS you want to bet.');
      return;
    }

    // Check if bet amount is valid (greater than 0)
    const amount = parseFloat(betAmount.trim());
    if (isNaN(amount) || amount <= 0) {
      setErrorMessage('⚠️ Please enter a valid bet amount greater than 0.');
      return;
    }

    // Check if choice is selected
    if (selectedChoice === null || selectedChoice === undefined) {
      setErrorMessage('⚠️ Please select either "Small (3-10)" or "Big (11-18)" before placing your bet.');
      return;
    }

    if (!wallet.isConnected) {
      setErrorMessage('⚠️ Please connect your wallet first to place bets.');
      return;
    }

    // Check if user has sufficient balance
    const balance = parseFloat(chipBalance);
    if (isNaN(balance) || amount > balance) {
      setErrorMessage(`⚠️ You don't have enough CHIPS. Your balance: ${balance.toFixed(2)} CHIPS.`);
      return;
    }

    try {
      const result = await placeBet(betAmount, selectedChoice);
      if (result) {
        setLastResult(result);
        setErrorMessage(''); // Clear error on success
        const message = result.won
          ? `🎉 You won! Result: ${result.result}`
          : `😔 You lost. Result: ${result.result}`;
        Alert.alert(result.won ? 'Winner!' : 'Better luck next time', message);
        refreshBalance();
        setBetAmount('');
        setSelectedChoice(null);
      }
    } catch (error: any) {
      // Check if it's a transaction failure error
      if (error?.isTransactionFailure) {
        setErrorMessage('❌ Transaction failure');
        setErrorDetails(error.details || error.message || 'Unknown error');
      } else {
        setErrorMessage(`❌ ${error.message || 'Failed to place bet'}`);
        setErrorDetails('');
      }
    }
  };

  if (!wallet.isConnected) {
    return (
      <ThemedView style={styles.container}>
        <ThemedText type="title" style={styles.title}>Casino</ThemedText>
        <ThemedText style={styles.message}>Please connect your wallet to start playing</ThemedText>
      </ThemedView>
    );
  }

  // Check if contract addresses are set
  const { CONTRACT_ADDRESSES } = require('@/constants/contracts');
  const myChipsAddress = CONTRACT_ADDRESSES.BSC_TESTNET.MYCHIPS;
  const gamblingAddress = CONTRACT_ADDRESSES.BSC_TESTNET.GAMBLING;
  
  if (myChipsAddress === '0x0000000000000000000000000000000000000000' || 
      gamblingAddress === '0x0000000000000000000000000000000000000000') {
    return (
      <ThemedView style={styles.container}>
        <ThemedText type="title" style={styles.title}>⚠️ Configuration Required</ThemedText>
        <ThemedText style={styles.message}>
          Contract addresses not configured.{'\n\n'}
          Please update constants/contracts.ts with your deployed contract addresses.
        </ThemedText>
        <ThemedText style={[styles.message, { marginTop: 20, fontSize: 12, color: '#8E8E93' }]}>
          See TROUBLESHOOTING.md for instructions.
        </ThemedText>
      </ThemedView>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <ThemedView style={styles.content}>
        <ThemedText type="title" style={styles.title}>🎰 Casino</ThemedText>

        {/* Balance Display */}
        <ThemedView style={styles.balanceContainer}>
          <ThemedText style={styles.balanceLabel}>Your CHIPS Balance:</ThemedText>
          <ThemedText type="defaultSemiBold" style={styles.balanceAmount}>
            {parseFloat(chipBalance).toFixed(2)} CHIPS
          </ThemedText>
          <ThemedText style={[styles.balanceLabel, { fontSize: 12, marginTop: 8, color: '#8E8E93' }]}>
            Wallet: {wallet.address?.slice(0, 6)}...{wallet.address?.slice(-4)}
          </ThemedText>
        </ThemedView>

        <ThemedView style={styles.balanceContainer}>
          <ThemedText style={styles.balanceLabel}>House Balance:</ThemedText>
          <ThemedText type="defaultSemiBold" style={styles.balanceAmount}>
            {parseFloat(houseBalance).toFixed(2)} CHIPS
          </ThemedText>
          <ThemedText style={[styles.balanceLabel, { fontSize: 12, marginTop: 8, color: '#8E8E93' }]}>
            Gambling Contract: {gamblingAddress.slice(0, 6)}...{gamblingAddress.slice(-4)}
          </ThemedText>
          <TouchableOpacity 
            onPress={() => {
              refreshBalance();
              refreshHouseBalance();
            }}
            style={{ marginTop: 8, padding: 8 }}>
            <ThemedText style={{ fontSize: 12, color: Colors[colorScheme ?? 'light'].tint }}>
              🔄 Refresh Balance
            </ThemedText>
          </TouchableOpacity>
        </ThemedView>

        {/* Bet Amount Input */}
        <ThemedView style={styles.inputContainer}>
          <ThemedText style={styles.label}>Bet Amount (CHIPS):</ThemedText>
          <TextInput
            style={[
              styles.input,
              {
                backgroundColor: colorScheme === 'dark' ? '#2C2C2E' : '#F2F2F7',
                color: colorScheme === 'dark' ? '#FFFFFF' : '#000000',
              },
            ]}
            value={betAmount}
            onChangeText={(text) => {
              setBetAmount(text);
              if (errorMessage) setErrorMessage('');
            }}
            placeholder="Enter amount"
            placeholderTextColor={colorScheme === 'dark' ? '#8E8E93' : '#8E8E93'}
            keyboardType="numeric"
          />
        </ThemedView>

        {/* Choice Selection */}
        <ThemedView style={styles.choiceContainer}>
          <ThemedText style={styles.label}>Choose:</ThemedText>
          <ThemedView style={styles.choiceButtons}>
            <TouchableOpacity
              style={[
                styles.choiceButton,
                selectedChoice === CHOICE.SMALL && styles.choiceButtonSelected,
                {
                  backgroundColor:
                    selectedChoice === CHOICE.SMALL
                      ? colorScheme === 'dark' ? '#007AFF' : Colors[colorScheme ?? 'light'].tint
                      : colorScheme === 'dark'
                      ? '#2C2C2E'
                      : '#F2F2F7',
                },
              ]}
              onPress={() => {
                setSelectedChoice(CHOICE.SMALL);
                if (errorMessage) setErrorMessage('');
              }}>
              <ThemedText
                style={[
                  styles.choiceButtonText,
                  selectedChoice === CHOICE.SMALL 
                    ? { color: '#FFFFFF' }
                    : { color: colorScheme === 'dark' ? '#FFFFFF' : '#000000' },
                ]}>
                Small (3-10)
              </ThemedText>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.choiceButton,
                selectedChoice === CHOICE.BIG && styles.choiceButtonSelected,
                {
                  backgroundColor:
                    selectedChoice === CHOICE.BIG
                      ? colorScheme === 'dark' ? '#007AFF' : Colors[colorScheme ?? 'light'].tint
                      : colorScheme === 'dark'
                      ? '#2C2C2E'
                      : '#F2F2F7',
                },
              ]}
              onPress={() => {
                setSelectedChoice(CHOICE.BIG);
                if (errorMessage) setErrorMessage('');
              }}>
              <ThemedText
                style={[
                  styles.choiceButtonText,
                  selectedChoice === CHOICE.BIG 
                    ? { color: '#FFFFFF' }
                    : { color: colorScheme === 'dark' ? '#FFFFFF' : '#000000' },
                ]}>
                Big (11-18)
              </ThemedText>
            </TouchableOpacity>
          </ThemedView>
        </ThemedView>

        {/* Error Message */}
        {errorMessage && (
          <ThemedView style={styles.errorContainer}>
            <ThemedText style={styles.errorText}>{errorMessage}</ThemedText>
            {errorDetails && (
              <>
                <TouchableOpacity
                  onPress={() => setShowErrorDetails(!showErrorDetails)}
                  style={styles.errorDetailsToggle}>
                  <ThemedText style={styles.errorDetailsToggleText}>
                    {showErrorDetails ? '▼ Hide Details' : '▶ Show Details'}
                  </ThemedText>
                </TouchableOpacity>
                {showErrorDetails && (
                  <ThemedView style={styles.errorDetailsContainer}>
                    <ThemedText style={styles.errorDetailsText}>{errorDetails}</ThemedText>
                  </ThemedView>
                )}
              </>
            )}
          </ThemedView>
        )}

        {/* Place Bet Button */}
        <TouchableOpacity
          style={[
            styles.betButton,
            {
              backgroundColor: colorScheme === 'dark' ? '#007AFF' : Colors[colorScheme ?? 'light'].tint,
              opacity: isPlacingBet ? 0.6 : 1,
            },
          ]}
          onPress={() => {
            console.log('Place Bet button pressed', { betAmount, selectedChoice });
            handlePlaceBet();
          }}
          disabled={isPlacingBet}>
          {isPlacingBet ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <ThemedText style={styles.betButtonText}>Place Bet</ThemedText>
          )}
        </TouchableOpacity>

        {/* Last Game Result */}
        {lastResult && (
          <ThemedView style={[
            styles.resultContainer,
            {
              backgroundColor: lastResult.won 
                ? 'rgba(52, 199, 89, 0.1)' 
                : 'rgba(255, 59, 48, 0.1)',
              borderColor: lastResult.won ? '#34C759' : '#FF3B30',
            }
          ]}>
            {/* Dice Animation */}
            <DiceAnimation result={lastResult.result} />
            
            <ThemedText type="subtitle" style={styles.resultTitle}>
              {lastResult.won ? '🎉 You Won!' : '😔 You Lost'}
            </ThemedText>
            <ThemedView style={styles.resultDetails}>
              <ThemedText style={styles.resultLabel}>Player:</ThemedText>
              <ThemedText style={styles.resultValue}>
                {lastResult.player.slice(0, 6)}...{lastResult.player.slice(-4)}
              </ThemedText>
            </ThemedView>
            <ThemedView style={styles.resultDetails}>
              <ThemedText style={styles.resultLabel}>Bet Amount:</ThemedText>
              <ThemedText style={styles.resultValue}>{lastResult.amount} CHIPS</ThemedText>
            </ThemedView>
            <ThemedView style={styles.resultDetails}>
              <ThemedText style={styles.resultLabel}>Choice:</ThemedText>
              <ThemedText style={styles.resultValue}>
                {lastResult.choice === 0 ? 'Small (3-10)' : 'Big (11-18)'}
              </ThemedText>
            </ThemedView>
            <ThemedView style={styles.resultDetails}>
              <ThemedText style={styles.resultLabel}>Result:</ThemedText>
              <ThemedText style={[styles.resultValue, styles.resultNumber]}>
                {lastResult.result}
              </ThemedText>
            </ThemedView>
            <ThemedView style={styles.resultDetails}>
              <ThemedText style={styles.resultLabel}>Status:</ThemedText>
              <ThemedText style={[
                styles.resultValue,
                { color: lastResult.won ? '#34C759' : '#FF3B30', fontWeight: 'bold' }
              ]}>
                {lastResult.won ? 'WON' : 'LOST'}
              </ThemedText>
            </ThemedView>
          </ThemedView>
        )}

        {/* Game Rules */}
        <ThemedView style={styles.rulesContainer}>
          <ThemedText type="subtitle" style={styles.rulesTitle}>Game Rules:</ThemedText>
          <ThemedText style={styles.rulesText}>
            • Choose Small (3-10) or Big (11-18){'\n'}
            • A random number between 3-18 will be generated{'\n'}
            • If you win, you get 2x your bet amount{'\n'}
            • If you lose, your bet goes to the house
          </ThemedText>
        </ThemedView>

      </ThemedView>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    padding: 20,
    gap: 20,
  },
  title: {
    textAlign: 'center',
    marginBottom: 10,
    fontSize: 32,
  },
  message: {
    textAlign: 'center',
    marginTop: 20,
    fontSize: 16,
  },
  balanceContainer: {
    padding: 16,
    borderRadius: 12,
    backgroundColor: 'rgba(0, 122, 255, 0.1)',
    alignItems: 'center',
  },
  balanceLabel: {
    fontSize: 14,
    marginBottom: 4,
  },
  balanceAmount: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  inputContainer: {
    gap: 8,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
  },
  input: {
    padding: 16,
    borderRadius: 8,
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#E5E5EA',
  },
  choiceContainer: {
    gap: 12,
  },
  choiceButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  choiceButton: {
    flex: 1,
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  choiceButtonSelected: {
    borderColor: '#007AFF',
  },
  choiceButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000000', // Default text color for unselected buttons
  },
  choiceButtonTextSelected: {
    color: '#FFFFFF',
  },
  errorContainer: {
    marginTop: 12,
    padding: 12,
    borderRadius: 8,
    backgroundColor: 'rgba(255, 59, 48, 0.1)',
    borderWidth: 1,
    borderColor: '#FF3B30',
  },
  errorText: {
    color: '#FF3B30',
    fontSize: 14,
    fontWeight: '500',
    textAlign: 'center',
  },
  errorDetailsToggle: {
    marginTop: 8,
    paddingVertical: 4,
  },
  errorDetailsToggleText: {
    color: '#FF3B30',
    fontSize: 12,
    textAlign: 'center',
    textDecorationLine: 'underline',
  },
  errorDetailsContainer: {
    marginTop: 8,
    padding: 8,
    backgroundColor: 'rgba(0, 0, 0, 0.05)',
    borderRadius: 4,
  },
  errorDetailsText: {
    color: '#FF3B30',
    fontSize: 11,
    fontFamily: 'monospace',
    lineHeight: 16,
  },
  betButton: {
    padding: 18,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 10,
  },
  betButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
  rulesContainer: {
    marginTop: 20,
    padding: 16,
    borderRadius: 12,
    backgroundColor: 'rgba(142, 142, 147, 0.1)',
  },
  rulesTitle: {
    marginBottom: 8,
  },
  rulesText: {
    fontSize: 14,
    lineHeight: 20,
  },
  resultContainer: {
    marginTop: 20,
    padding: 16,
    borderRadius: 12,
    borderWidth: 2,
  },
  resultTitle: {
    textAlign: 'center',
    marginBottom: 12,
    fontSize: 20,
  },
  resultDetails: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(142, 142, 147, 0.2)',
  },
  resultLabel: {
    fontSize: 14,
    fontWeight: '600',
    flex: 1,
  },
  resultValue: {
    fontSize: 14,
    flex: 1,
    textAlign: 'right',
  },
  resultNumber: {
    fontSize: 18,
    fontWeight: 'bold',
  },
});

