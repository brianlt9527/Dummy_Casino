import React, { useEffect, useState } from 'react';
import { StyleSheet, Animated, View } from 'react-native';
import { ThemedText } from './themed-text';
import { ThemedView } from './themed-view';
import { useColorScheme } from '@/hooks/use-color-scheme';

interface DiceAnimationProps {
  result: number; // Result between 3-18
  onAnimationComplete?: () => void;
}

// Calculate dice values from result (3 dice, each 1-6, sum = result)
function calculateDiceValues(result: number): [number, number, number] {
  // Ensure result is between 3 and 18
  const validResult = Math.max(3, Math.min(18, result));
  
  // Start with minimum values
  let dice1 = 1;
  let dice2 = 1;
  let dice3 = 1;
  
  // Distribute the remaining points
  let remaining = validResult - 3;
  
  // Distribute remaining points, ensuring no die exceeds 6
  while (remaining > 0) {
    if (dice1 < 6 && remaining > 0) {
      const add = Math.min(remaining, 5); // Max 5 more to reach 6
      dice1 += add;
      remaining -= add;
    }
    if (dice2 < 6 && remaining > 0) {
      const add = Math.min(remaining, 5);
      dice2 += add;
      remaining -= add;
    }
    if (dice3 < 6 && remaining > 0) {
      const add = Math.min(remaining, 5);
      dice3 += add;
      remaining -= add;
    }
    
    // Safety check to prevent infinite loop
    if (dice1 === 6 && dice2 === 6 && dice3 === 6 && remaining > 0) {
      break;
    }
  }
  
  // Ensure values are within valid range
  dice1 = Math.max(1, Math.min(6, dice1));
  dice2 = Math.max(1, Math.min(6, dice2));
  dice3 = Math.max(1, Math.min(6, dice3));
  
  return [dice1, dice2, dice3];
}

// Dice face patterns (dots positions for values 1-6)
const DICE_PATTERNS: { [key: number]: number[][] } = {
  1: [[0.5, 0.5]], // Center
  2: [[0.25, 0.25], [0.75, 0.75]], // Diagonal
  3: [[0.25, 0.25], [0.5, 0.5], [0.75, 0.75]], // Diagonal line
  4: [[0.25, 0.25], [0.75, 0.25], [0.25, 0.75], [0.75, 0.75]], // Four corners
  5: [[0.25, 0.25], [0.75, 0.25], [0.5, 0.5], [0.25, 0.75], [0.75, 0.75]], // Four corners + center
  6: [[0.25, 0.2], [0.75, 0.2], [0.25, 0.5], [0.75, 0.5], [0.25, 0.8], [0.75, 0.8]], // Two columns
};

function Dice({ value }: { value: number }) {
  const colorScheme = useColorScheme();
  const dots = DICE_PATTERNS[value] || [];
  const faceSize = 54; // Fixed size matching diceFace style
  const dotSize = 10;

  return (
    <View
      style={[
        styles.dice,
        {
          backgroundColor: colorScheme === 'dark' ? '#1C1C1E' : '#FFFFFF',
          borderColor: colorScheme === 'dark' ? '#007AFF' : '#007AFF',
        },
      ]}>
      <View style={styles.diceFace}>
        {dots.map((dot, index) => {
          // Calculate exact pixel positions within the 54x54 face area
          // dot[0] and dot[1] are 0-1 values (0.25, 0.5, 0.75, etc.)
          // Center the dot by subtracting half its size
          const left = (dot[0] * faceSize) - dotSize / 2;
          const top = (dot[1] * faceSize) - dotSize / 2;
          return (
            <View
              key={index}
              style={[
                styles.diceDot,
                {
                  left,
                  top,
                  backgroundColor: colorScheme === 'dark' ? '#FFFFFF' : '#000000',
                },
              ]}
            />
          );
        })}
      </View>
    </View>
  );
}

export function DiceAnimation({ result, onAnimationComplete }: DiceAnimationProps) {
  const diceValues = calculateDiceValues(result);

  useEffect(() => {
    if (onAnimationComplete) {
      onAnimationComplete();
    }
  }, [onAnimationComplete]);

  return (
    <ThemedView style={styles.container}>
      <View style={styles.diceContainer}>
        <Dice value={diceValues[0]} />
        <Dice value={diceValues[1]} />
        <Dice value={diceValues[2]} />
      </View>
      <ThemedText style={styles.resultText}>
        Result: {result} ({diceValues[0]} + {diceValues[1]} + {diceValues[2]})
      </ThemedText>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    padding: 20,
    marginVertical: 16,
  },
  diceContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 16,
  },
  dice: {
    width: 70,
    height: 70,
    borderRadius: 12,
    borderWidth: 2,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
    padding: 8,
    overflow: 'hidden',
  },
  diceFace: {
    width: 54, // diceSize (70) - padding (8*2) = 54
    height: 54,
    position: 'relative',
  },
  diceDot: {
    position: 'absolute',
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  resultText: {
    marginTop: 16,
    fontSize: 16,
    fontWeight: '600',
  },
});

