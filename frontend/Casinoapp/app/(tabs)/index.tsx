import { StyleSheet, View } from 'react-native';
import { ThemedView } from '@/components/themed-view';
import { WalletButton } from '@/components/wallet-button';
import { CasinoScreen } from '@/components/casino-screen';
import { useWallet } from '@/hooks/use-wallet';
import { ThemedText } from '@/components/themed-text';

export default function HomeScreen() {
  const { wallet } = useWallet();

  return (
    <ThemedView style={styles.container}>
      <View style={styles.header}>
        <ThemedText type="title" style={styles.headerTitle}>🎰 Casino App</ThemedText>
        <WalletButton />
      </View>
      <CasinoScreen />
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    padding: 20,
    paddingTop: 60,
    alignItems: 'center',
    gap: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5EA',
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
  },
});
