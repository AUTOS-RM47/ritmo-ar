import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'ar.ritmo.fitness',
  appName: 'RitmoAR',
  webDir: 'dist',
  android: {
    allowMixedContent: false,
  },
};

export default config;
