import Constants from 'expo-constants';

const API_PORT = 3000;

/**
 * API, Expo sunucusuyla aynı bilgisayarda çalışır. Bilgisayarın yerel ağ adresini
 * Expo'dan alınca gerçek telefonda elle IP yazmak gerekmez.
 */
function getDefaultBaseUrl(): string {
  const host = Constants.expoConfig?.hostUri?.split(':')[0] ?? 'localhost';
  return `http://${host}:${API_PORT}`;
}

export const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL ?? getDefaultBaseUrl();
