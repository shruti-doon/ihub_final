import apiClient from './apiClient';

export interface SendOTPResponse {
  success: boolean;
  message: string;
}

export interface VerifyOTPResponse {
  token: string;
  user: {
    userId: string;
    phone: string;
    name: string;
    createdAt: string;
  };
}

export async function sendOTP(phone: string, countryCode: string): Promise<SendOTPResponse> {
  const res = await apiClient.post<SendOTPResponse>('/auth/send-otp', { phone, countryCode });
  return res.data;
}

export async function verifyOTP(
  phone: string,
  otp: string
): Promise<VerifyOTPResponse> {
  const res = await apiClient.post<VerifyOTPResponse>('/auth/verify-otp', { phone, otp });
  return res.data;
}
