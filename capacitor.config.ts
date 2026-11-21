import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.egenesio.colorgame',
  appName: 'Color Game',
  webDir: 'www',
  plugins: {
    SystemBars: {
      // index.html has viewport-fit=cover; telling Capacitor up front avoids
      // a layout jump and lets new WebViews (>= 140) draw under the bars
      initialViewportFitValueHint: 'cover',
    },
  },
};

export default config;
