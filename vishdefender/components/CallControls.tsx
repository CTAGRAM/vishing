import React from 'react';
import { View, StyleSheet, TouchableOpacity, Text } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { twilioService } from '../services/telecom/TwilioService';

interface CallControlsProps {
  isHolding: boolean;
  onHoldToggle: () => void;
  callState: number | null;
}

export const CallControls: React.FC<CallControlsProps> = ({ isHolding, onHoldToggle, callState }) => {
  const handleHold = () => {
    onHoldToggle();
  };

  const handleDisconnect = () => {
    twilioService.disconnectCall();
  };

  const handleAnswer = () => {
    twilioService.acceptCall();
  };

  return (
    <View style={styles.container}>
      {callState === 2 ? (
        // STATE_RINGING
        <>
          <TouchableOpacity 
            style={[styles.btn, styles.btnAnswer]} 
            onPress={handleAnswer}
          >
            <Feather name="phone" size={28} color="#fff" />
            <Text style={styles.btnText}>Answer</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={[styles.btn, styles.btnDisconnect]} 
            onPress={handleDisconnect}
          >
            <Feather name="phone-off" size={28} color="#fff" />
            <Text style={styles.btnText}>Decline</Text>
          </TouchableOpacity>
        </>
      ) : (
        // STATE_ACTIVE or others
        <>
          <TouchableOpacity 
            style={[styles.btn, isHolding && styles.btnActive]} 
            onPress={handleHold}
          >
            <Feather name={isHolding ? "play" : "pause"} size={28} color="#fff" />
            <Text style={styles.btnText}>{isHolding ? "Resume" : "Hold Call"}</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={[styles.btn, styles.btnDisconnect]} 
            onPress={handleDisconnect}
          >
            <Feather name="phone-off" size={28} color="#fff" />
            <Text style={styles.btnText}>Disconnect</Text>
          </TouchableOpacity>
        </>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 24,
    paddingVertical: 32,
  },
  btn: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  btnActive: {
    backgroundColor: 'rgba(234, 179, 8, 0.8)', // Amber
    borderColor: 'rgba(234, 179, 8, 1)',
  },
  btnAnswer: {
    backgroundColor: 'rgba(34, 197, 94, 0.8)', // Green
    borderColor: 'rgba(34, 197, 94, 1)',
  },
  btnDisconnect: {
    backgroundColor: 'rgba(239, 68, 68, 0.8)', // Crimson
    borderColor: 'rgba(239, 68, 68, 1)',
  },
  btnText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
    marginTop: 8,
  }
});
