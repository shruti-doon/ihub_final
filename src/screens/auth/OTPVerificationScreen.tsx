import React, { useState, useRef, useEffect } from 'react';
import {
  View, Text, StyleSheet, TextInput, TouchableOpacity,
  KeyboardAvoidingView, Platform, ActivityIndicator, Animated
} from 'react-native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RouteProp } from '@react-navigation/native';
import { AuthStackParamList } from '../../types';
import { Colors } from '../../constants/colors';
import { FontFamily, FontSize } from '../../constants/typography';
import { Spacing, BorderRadius, Shadow } from '../../constants/spacing';
import { Feather } from '@expo/vector-icons';
import { verifyOTP } from '../../services/api/authAPI';
import { useAuthStore } from '../../store/authStore';
import { maskPhone } from '../../utils/validators';
import { haptics } from '../../utils/haptics';

type Props = { 
  navigation: StackNavigationProp<AuthStackParamList, 'OTPVerification'>;
  route: RouteProp<AuthStackParamList, 'OTPVerification'>;
};

const OTP_LENGTH = 6;

export default function OTPVerificationScreen({ navigation, route }: Props) {
  const { phone, countryCode } = route.params;
  const [otp, setOtp] = useState<string[]>(Array(OTP_LENGTH).fill(''));
  const [activeIdx, setActiveIdx] = useState(0);
  const [countdown, setCountdown] = useState(45);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  
  const inputRefs = useRef<Array<TextInput | null>>([]);
  const shakeAnim = useRef(new Animated.Value(0)).current;
  const { setAuth } = useAuthStore();

  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (countdown > 0) {
      timer = setInterval(() => setCountdown(c => c - 1), 1000);
    }
    return () => clearInterval(timer);
  }, [countdown]);

  const triggerShake = () => {
    haptics.error();
    shakeAnim.setValue(0);
    Animated.sequence([
      Animated.timing(shakeAnim, { toValue: 10, duration: 50, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: -10, duration: 50, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 10, duration: 50, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 0, duration: 50, useNativeDriver: true })
    ]).start();
  };

  const handleVerify = async () => {
    const otpValue = otp.join('');
    if (otpValue.length !== OTP_LENGTH) return;
    
    setIsLoading(true);
    setError('');
    
    try {
      const resp = await verifyOTP(phone, otpValue);
      haptics.success();
      // Wait a moment for UX
      setTimeout(() => {
        setAuth(resp.user, resp.token);
      }, 500);
    } catch (err: any) {
      triggerShake();
      setError(err.message || 'Invalid OTP');
      // Clear inputs
      setOtp(Array(OTP_LENGTH).fill(''));
      setActiveIdx(0);
      inputRefs.current[0]?.focus();
    } finally {
      setIsLoading(false);
    }
  };

  const handleChange = (text: string, index: number) => {
    const newOtp = [...otp];
    // Pasting multiple digits
    if (text.length > 1) {
      const digits = text.replace(/[^0-9]/g, '').split('').slice(0, OTP_LENGTH);
      digits.forEach((d, i) => { newOtp[i] = d; });
      setOtp(newOtp);
      const nextIdx = Math.min(digits.length, OTP_LENGTH - 1);
      setActiveIdx(nextIdx);
      inputRefs.current[nextIdx]?.focus();
      
      if (digits.length === OTP_LENGTH) {
        // Auto submit if full
        setTimeout(() => handleVerify(), 300);
      }
      return;
    }

    // Normal single char input
    newOtp[index] = text.replace(/[^0-9]/g, '');
    setOtp(newOtp);
    setError('');

    // Advance focus
    if (text !== '' && index < OTP_LENGTH - 1) {
      setActiveIdx(index + 1);
      inputRefs.current[index + 1]?.focus();
    }

    // Auto submit on last char
    if (text !== '' && index === OTP_LENGTH - 1 && newOtp.every(v => v !== '')) {
      setTimeout(() => {
        // use state timeout to ensure UI updates first
      }, 0);
    }
  };

  useEffect(() => {
    if (otp.every(v => v !== '')) {
      handleVerify();
    }
  }, [otp]);

  const handleKeyPress = (e: any, index: number) => {
    if (e.nativeEvent.key === 'Backspace' && !otp[index] && index > 0) {
      setActiveIdx(index - 1);
      inputRefs.current[index - 1]?.focus();
    }
  };

  return (
    <View style={styles.container}>
      <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
        <Feather name="chevron-left" size={28} color={Colors.primary} />
      </TouchableOpacity>

      <KeyboardAvoidingView 
        style={styles.content} 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <View style={styles.header}>
          <Text style={styles.title}>Verify Your Number</Text>
          <Text style={styles.subtitle}>
            Enter the 6-digit code sent to +91 {maskPhone(phone)}
          </Text>
        </View>

        <Animated.View 
          style={[styles.otpContainer, { transform: [{ translateX: shakeAnim }] }]}
        >
          {otp.map((digit, idx) => (
            <TextInput
              key={idx}
              ref={el => inputRefs.current[idx] = el}
              style={[
                styles.otpInput,
                activeIdx === idx && styles.otpInputActive,
                error ? styles.otpInputError : null
              ]}
              value={digit}
              onChangeText={(text) => handleChange(text, idx)}
              onKeyPress={(e) => handleKeyPress(e, idx)}
              onFocus={() => setActiveIdx(idx)}
              keyboardType="number-pad"
              maxLength={OTP_LENGTH}
              selectTextOnFocus
              editable={!isLoading}
            />
          ))}
        </Animated.View>

        {error ? (
          <Text style={styles.errorText}>{error}</Text>
        ) : (
          <View style={{ height: 20 }} />
        )}

        <View style={styles.resendContainer}>
          {countdown > 0 ? (
            <Text style={styles.resendTextMuted}>Resend code in 0:{countdown.toString().padStart(2, '0')}</Text>
          ) : (
            <TouchableOpacity onPress={() => setCountdown(45)}>
              <Text style={styles.resendTextActive}>Resend OTP</Text>
            </TouchableOpacity>
          )}
        </View>

        <TouchableOpacity 
          style={[
            styles.button, 
            (!otp.every(v => v !== '') || isLoading) && styles.buttonDisabled
          ]} 
          onPress={handleVerify}
          disabled={!otp.every(v => v !== '') || isLoading}
        >
          {isLoading ? (
            <ActivityIndicator color={Colors.white} />
          ) : (
            <Text style={styles.buttonText}>Verify & Continue</Text>
          )}
        </TouchableOpacity>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  backButton: {
    padding: Spacing.base,
    marginTop: Platform.OS === 'ios' ? 44 : 20,
  },
  content: {
    flex: 1,
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.lg,
  },
  header: {
    marginBottom: Spacing['3xl'],
  },
  title: {
    fontFamily: FontFamily.display,
    fontSize: FontSize['2xl'],
    color: Colors.textPrimary,
    marginBottom: Spacing.xs,
  },
  subtitle: {
    fontFamily: FontFamily.body,
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    lineHeight: 20,
  },
  otpContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: Spacing.lg,
  },
  otpInput: {
    width: 48,
    height: 60,
    backgroundColor: Colors.surfaceAlt,
    borderWidth: 1,
    borderColor: Colors.accent,
    borderRadius: BorderRadius.md,
    fontFamily: FontFamily.bodyBold,
    fontSize: FontSize.xl,
    color: Colors.textPrimary,
    textAlign: 'center',
  },
  otpInputActive: {
    borderColor: Colors.primary,
    backgroundColor: Colors.surface,
    ...Shadow.card,
  },
  otpInputError: {
    borderColor: Colors.danger,
    backgroundColor: '#FFF0F0',
    color: Colors.danger,
  },
  errorText: {
    fontFamily: FontFamily.body,
    fontSize: 13,
    color: Colors.danger,
    textAlign: 'center',
    marginBottom: Spacing.lg,
  },
  resendContainer: {
    alignItems: 'center',
    marginBottom: Spacing['3xl'],
  },
  resendTextMuted: {
    fontFamily: FontFamily.body,
    fontSize: 13,
    color: Colors.textHint,
  },
  resendTextActive: {
    fontFamily: FontFamily.bodyMedium,
    fontSize: 14,
    color: Colors.primary,
    textDecorationLine: 'underline',
  },
  button: {
    backgroundColor: Colors.primary,
    height: 56,
    borderRadius: BorderRadius.lg,
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadow.button,
  },
  buttonDisabled: {
    backgroundColor: Colors.primaryLight,
    shadowOpacity: 0,
    elevation: 0,
  },
  buttonText: {
    fontFamily: FontFamily.displayMedium,
    fontSize: FontSize.lg,
    color: Colors.white,
  },
});
