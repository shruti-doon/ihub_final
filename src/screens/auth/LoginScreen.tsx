import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TextInput, TouchableOpacity,
  KeyboardAvoidingView, Platform, ActivityIndicator
} from 'react-native';
import { StackNavigationProp } from '@react-navigation/stack';
import { AuthStackParamList } from '../../types';
import { Colors } from '../../constants/colors';
import { FontFamily, FontSize } from '../../constants/typography';
import { Spacing, BorderRadius, Shadow } from '../../constants/spacing';
import { Feather } from '@expo/vector-icons';
import { validatePhone } from '../../utils/validators';
import { sendOTP } from '../../services/api/authAPI';
import Svg, { Path } from 'react-native-svg';

type Props = { navigation: StackNavigationProp<AuthStackParamList, 'Login'> };

export default function LoginScreen({ navigation }: Props) {
  const [phone, setPhone] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const isValid = phone.length > 5 && validatePhone(`+91${phone}`, 'IN'); // assuming IN default

  const handleSendOTP = async () => {
    if (!isValid) return;
    setIsLoading(true);
    setError('');
    
    try {
      // Send OTP via API
      await sendOTP(phone, 'IN');
      navigation.navigate('OTPVerification', { phone, countryCode: 'IN' });
    } catch (err: any) {
      setError(err.message || 'Failed to send OTP. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Svg height="150" width="100%" style={styles.decoratorArc}>
        <Path d="M0,0 Q200,100 400,0 Z" fill={Colors.primaryLight} opacity={0.3} />
      </Svg>

      <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
        <Feather name="chevron-left" size={28} color={Colors.primary} />
      </TouchableOpacity>

      <KeyboardAvoidingView 
        style={styles.content} 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <View style={styles.header}>
          <Text style={styles.title}>Welcome Back</Text>
          <Text style={styles.subtitle}>Enter your mobile number to continue</Text>
        </View>

        <View style={styles.inputContainer}>
          <View style={styles.countryCode}>
            <Text style={styles.countryFlag}>🇮🇳</Text>
            <Text style={styles.countryText}>+91</Text>
          </View>
          <TextInput
            style={[styles.input, error && styles.inputError]}
            placeholder="Mobile Number"
            placeholderTextColor={Colors.textHint}
            keyboardType="phone-pad"
            value={phone}
            onChangeText={(text) => {
              setPhone(text.replace(/[^0-9]/g, ''));
              setError('');
            }}
            maxLength={10}
            editable={!isLoading}
          />
        </View>

        {error ? (
          <Text style={styles.errorText}>{error}</Text>
        ) : (
          <Text style={styles.helperText}>We'll send you a 6-digit OTP</Text>
        )}

        <TouchableOpacity 
          style={[styles.button, !isValid && styles.buttonDisabled]} 
          onPress={handleSendOTP}
          disabled={!isValid || isLoading}
        >
          {isLoading ? (
            <ActivityIndicator color={Colors.white} />
          ) : (
            <Text style={styles.buttonText}>Send OTP</Text>
          )}
        </TouchableOpacity>
      </KeyboardAvoidingView>

      <Text style={styles.footer}>
        By continuing, you agree to our{' '}
        <Text style={styles.link}>Terms & Privacy Policy</Text>
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  decoratorArc: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
  },
  backButton: {
    padding: Spacing.base,
    marginTop: Platform.OS === 'ios' ? 44 : 20,
  },
  content: {
    flex: 1,
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.xl,
  },
  header: {
    alignItems: 'center',
    marginBottom: Spacing['2xl'],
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
  },
  inputContainer: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginBottom: Spacing.xs,
  },
  countryCode: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surfaceAlt,
    borderWidth: 1,
    borderColor: Colors.accent,
    borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.md,
    height: 56,
  },
  countryFlag: {
    fontSize: 20,
    marginRight: 4,
  },
  countryText: {
    fontFamily: FontFamily.bodyMedium,
    fontSize: FontSize.base,
    color: Colors.textPrimary,
  },
  input: {
    flex: 1,
    backgroundColor: Colors.surfaceAlt,
    borderWidth: 1,
    borderColor: Colors.accent,
    borderRadius: BorderRadius.md,
    height: 56,
    paddingHorizontal: Spacing.base,
    fontFamily: FontFamily.bodyMedium,
    fontSize: FontSize.md,
    color: Colors.textPrimary,
  },
  inputError: {
    borderColor: Colors.danger,
  },
  helperText: {
    fontFamily: FontFamily.body,
    fontSize: 12,
    color: Colors.textHint,
    marginBottom: Spacing['2xl'],
  },
  errorText: {
    fontFamily: FontFamily.body,
    fontSize: 12,
    color: Colors.danger,
    marginBottom: Spacing['2xl'],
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
  footer: {
    textAlign: 'center',
    fontFamily: FontFamily.body,
    fontSize: 11,
    color: Colors.textSecondary,
    marginBottom: Spacing.xl,
    paddingHorizontal: Spacing.xl,
  },
  link: {
    color: Colors.primary,
    textDecorationLine: 'underline',
  },
});
