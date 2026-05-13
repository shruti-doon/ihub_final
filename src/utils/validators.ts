import { parsePhoneNumber, isValidPhoneNumber } from 'libphonenumber-js';

export function validatePhone(phone: string, countryCode: string = 'IN'): boolean {
  try {
    return isValidPhoneNumber(phone, countryCode as any);
  } catch {
    return false;
  }
}

export function formatPhone(phone: string, countryCode: string = 'IN'): string {
  try {
    const parsed = parsePhoneNumber(phone, countryCode as any);
    return parsed.formatInternational();
  } catch {
    return phone;
  }
}

export function validateOTP(otp: string): boolean {
  return /^\d{6}$/.test(otp);
}

export function maskPhone(phone: string): string {
  if (phone.length <= 4) return phone;
  const visible = phone.slice(-4);
  return 'XXXXXX' + visible;
}
