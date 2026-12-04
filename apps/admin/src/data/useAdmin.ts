import { useSyncExternalStore } from 'react';
import { adminStore } from './adminStore';

// The store returns the same objects until something changes, so these are safe snapshots.
export const useSettings = () => useSyncExternalStore(adminStore.subscribe, adminStore.settings);
export const useFeatures = () => useSyncExternalStore(adminStore.subscribe, adminStore.features);
export const useChangeLog = () => useSyncExternalStore(adminStore.subscribe, adminStore.log);
export const useStoreStatus = () => useSyncExternalStore(adminStore.subscribe, adminStore.status);
