import AsyncStorage from '@react-native-async-storage/async-storage'

/** Web preview only (used for screenshots during development): browser storage. */
export const sessionStorage = {
  getItem: (key: string) => (typeof window === 'undefined' ? null : AsyncStorage.getItem(key)),
  setItem: (key: string, value: string) => (typeof window === 'undefined' ? undefined : AsyncStorage.setItem(key, value)),
  removeItem: (key: string) => (typeof window === 'undefined' ? undefined : AsyncStorage.removeItem(key)),
}
