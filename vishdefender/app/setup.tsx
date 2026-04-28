import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, SafeAreaView, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { Feather } from '@expo/vector-icons';
import { requestDialerRole } from '../modules/vishdefender-telecom';
import { GlassCard } from '../components/ui/GlassCard';

export default function SetupScreen() {
  const router = useRouter();
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSetup = async () => {
    if (Platform.OS !== 'android') {
      setError("This feature requires an Android device.");
      return;
    }
    
    setIsProcessing(true);
    setError(null);
    try {
      const granted = await requestDialerRole();
      if (granted) {
        router.replace('/');
      } else {
        setError("Dialer role is required to protect your calls.");
      }
    } catch (e: any) {
      setError(e.message || "Failed to request dialer role.");
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Feather name="shield" size={80} color="#3b82f6" style={styles.icon} />
        <Text style={styles.title}>Protect Your Calls</Text>
        
        <GlassCard intensity={80} style={styles.card}>
          <Text style={styles.description}>
            To actively protect you from scammers, VishDefender needs to be set as your Default Phone App.
          </Text>
          <Text style={styles.description}>
            This allows the AI engine to detect threats during an active call and put the scammer on hold automatically.
          </Text>
        </GlassCard>

        {error && <Text style={styles.errorText}>{error}</Text>}

        <TouchableOpacity 
          style={styles.btn} 
          onPress={handleSetup}
          disabled={isProcessing}
        >
          <Text style={styles.btnText}>
            {isProcessing ? "Processing..." : "Enable Protection"}
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity style={styles.skipBtn} onPress={() => router.replace('/')}>
          <Text style={styles.skipText}>Skip for now (Simulation Mode)</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#030712',
  },
  content: {
    flex: 1,
    padding: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  icon: {
    marginBottom: 24,
  },
  title: {
    fontSize: 32,
    fontWeight: '800',
    color: '#f9fafb',
    marginBottom: 32,
    textAlign: 'center',
  },
  card: {
    marginBottom: 32,
    width: '100%',
  },
  description: {
    fontSize: 16,
    color: '#d1d5db',
    lineHeight: 24,
    marginBottom: 16,
    textAlign: 'center',
  },
  btn: {
    backgroundColor: '#3b82f6',
    paddingVertical: 18,
    paddingHorizontal: 32,
    borderRadius: 16,
    width: '100%',
    alignItems: 'center',
    marginBottom: 16,
    shadowColor: '#3b82f6',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
  },
  btnText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
  },
  skipBtn: {
    padding: 16,
  },
  skipText: {
    color: '#6b7280',
    fontSize: 14,
    textDecorationLine: 'underline',
  },
  errorText: {
    color: '#ef4444',
    marginBottom: 16,
    textAlign: 'center',
  }
});
