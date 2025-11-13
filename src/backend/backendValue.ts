import AsyncStorage from "@react-native-async-storage/async-storage";
import axios from "axios";
import * as SecureStore from "expo-secure-store";
import Constants from "expo-constants";

export const ACCESS_TOKEN_KEY = "access_token";
export const REFRESH_TOKEN_KEY = "refresh_token";
export const USER_ID_KEY = "user_id";

export const SERVER_URL =
  (Constants.expoConfig?.extra?.API_URL as string) ??
  (__DEV__ ? "http://10.0.2.2:3000" : "https://api.example.com");

const opts: SecureStore.SecureStoreOptions = {
  keychainService: "com.billi.tokens",
};

export const api = axios.create({
  baseURL: SERVER_URL,
  timeout: 10000,
  headers: { "Content-Type": "application/json" },
});

export async function setUserId(id: string) {
  await AsyncStorage.setItem(USER_ID_KEY, id);
}

export async function getUserId(): Promise<string | null> {
  return AsyncStorage.getItem(USER_ID_KEY);
}

export async function removeUserId() {
  await AsyncStorage.removeItem(USER_ID_KEY);
}

export async function persistTokens(
  accessToken?: string,
  refreshToken?: string
) {
  const opts: SecureStore.SecureStoreOptions = {
    keychainService: "com.billi.tokens",
  };
  console.log(accessToken);
  if (accessToken)
    await SecureStore.setItemAsync(ACCESS_TOKEN_KEY, accessToken, opts);
  if (refreshToken)
    await SecureStore.setItemAsync(REFRESH_TOKEN_KEY, refreshToken, opts);
  if (accessToken)
    api.defaults.headers.common.Authorization = `Bearer ${accessToken}`;
}

export const getAccessToken = async () => {
  const token = await SecureStore.getItemAsync(ACCESS_TOKEN_KEY, opts);
  return token;
};

export const getRefreshToken = async () => {
  const refreshToken = await SecureStore.getItemAsync(REFRESH_TOKEN_KEY, opts);
  return refreshToken;
};
