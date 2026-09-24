import AsyncStorage from '@react-native-async-storage/async-storage';
import { APP_CACHE_STORAGE } from '../constants/storage';

export async function getLastUsername(): Promise<string | null> {
  try {
    return await AsyncStorage.getItem(APP_CACHE_STORAGE.LAST_USERNAME);
  } catch {
    return null;
  }
}

export async function saveLastUsername(username: string): Promise<void> {
  try {
    await AsyncStorage.setItem(APP_CACHE_STORAGE.LAST_USERNAME, username);
  } catch {
    // A cache write failure must not fail a successful authentication.
  }
}
