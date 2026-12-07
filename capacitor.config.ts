import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.poultrypoint.monitoring',
  appName: 'Poultry Monitoring',
  webDir: 'dist-android',
  android: {
    // Capacitor bridge logs can include request bodies and native session data.
    loggingBehavior: 'none',
  },
  plugins: {
    StatusBar: {
      overlaysWebView: true,
      style: 'DARK',
      backgroundColor: '#00000000',
    },
  },
};

export default config;
