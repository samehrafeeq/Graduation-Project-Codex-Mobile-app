import AsyncStorage from '@react-native-async-storage/async-storage';

const KEYS = {
  TOKEN: 'khadamati_token',
  USER: 'khadamati_user',
} as const;

export const storage = {
  getToken: () => AsyncStorage.getItem(KEYS.TOKEN),
  setToken: (token: string) => AsyncStorage.setItem(KEYS.TOKEN, token),
  removeToken: () => AsyncStorage.removeItem(KEYS.TOKEN),

  getUser: async () => {
    const raw = await AsyncStorage.getItem(KEYS.USER);
    return raw ? JSON.parse(raw) : null;
  },
  setUser: (user: object) => AsyncStorage.setItem(KEYS.USER, JSON.stringify(user)),
  removeUser: () => AsyncStorage.removeItem(KEYS.USER),

  clear: async () => {
    await AsyncStorage.multiRemove([KEYS.TOKEN, KEYS.USER]);
  },
};
