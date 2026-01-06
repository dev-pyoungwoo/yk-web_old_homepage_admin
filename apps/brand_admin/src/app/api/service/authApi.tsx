// "use client";

import { apiFetch } from "@/app/api/ApiFetch";

// Types for authentication
export type LoginRequest = {
  email: string;
  password: string;
};

export type RegisterRequest = {
  username: string;
  password: string;
  name: string;
  email: string;
};

export type AuthResponse = {
  accessToken: string;
  refreshToken: string;
  expiresIn: string;
  tokenType: string;
  user: {
    id: number;
    email: string;
    name: string;
    role: string;
  };
};

export type RefreshTokenRequest = {
  refreshToken: string;
};

// const BaseUrl = "/auth/login";
// const api = apiFetchFactory(`${BaseUrl}`);

// Authentication API functions
export const login = async (
  loginRequest: LoginRequest
): Promise<AuthResponse> => {
  const response = await apiFetch<AuthResponse>("/auth/login", {
    method: "POST",
    body: JSON.stringify(loginRequest),
  });

  return response as AuthResponse;
};

export const register = async (
  registerRequest: RegisterRequest
): Promise<AuthResponse> => {
  const response = await apiFetch<AuthResponse>("/auth/register", {
    method: "POST",
    body: JSON.stringify(registerRequest),
  });

  return response as AuthResponse;
};

export const refreshToken = async (
  refreshTokenRequest: RefreshTokenRequest
): Promise<AuthResponse> => {
  const response = await apiFetch<AuthResponse>("/auth/refresh", {
    method: "POST",
    body: JSON.stringify(refreshTokenRequest),
  });

  return response as AuthResponse;
};

// Function to check if user is authenticated
export const checkAuth = async (): Promise<boolean> => {
  try {
    const response = await apiFetch<{ authenticated: boolean }>("/auth/check", {
      method: "GET",
    });

    return (response as { authenticated: boolean }).authenticated;
  } catch (error) {
    console.error(error);
    return false;
  }
};
