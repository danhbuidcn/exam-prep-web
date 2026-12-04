import type { ExpoConfig } from 'expo/config';

// `version` and `versionCode` are bumped at the end of each sprint (docs/release.md, scripts/release.sh).
const config: ExpoConfig = {
  name: 'Exam Prep',
  slug: 'exam-prep',
  scheme: 'examprep',
  version: '0.2.0',
  orientation: 'portrait',
  icon: './assets/icon.png',
  userInterfaceStyle: 'automatic',
  ios: { bundleIdentifier: 'com.danhbuidcn.examprep', supportsTablet: true },
  android: {
    package: 'com.danhbuidcn.examprep',
    versionCode: 2,
    adaptiveIcon: {
      backgroundColor: '#0F766E',
      foregroundImage: './assets/android-icon-foreground.png',
      monochromeImage: './assets/android-icon-monochrome.png',
    },
    predictiveBackGestureEnabled: false,
  },
  plugins: [
    'expo-router',
    'expo-secure-store',
    [
      'expo-splash-screen',
      {
        image: './assets/splash-icon.png',
        imageWidth: 120,
        backgroundColor: '#F8FAFA',
        dark: { image: './assets/splash-icon.png', backgroundColor: '#111716' },
      },
    ],
  ],
  experiments: { typedRoutes: true },
};

export default config;
