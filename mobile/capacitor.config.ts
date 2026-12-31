import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  // Fixed for good once a build is uploaded to either store.
  appId: 'com.hazelvillena.nooklings',
  appName: 'Nooklings',
  webDir: 'www',
  backgroundColor: '#b8de6f',
  plugins: {
    SplashScreen: { launchAutoHide: false, backgroundColor: '#b8de6f' },
    SystemBars: { insetsHandling: 'native', initialViewportFitValueHint: 'cover' },
    LocalNotifications: { smallIcon: 'ic_stat_nookling', iconColor: '#46632f' },
  },
};

export default config;
