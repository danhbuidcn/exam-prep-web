import type { ExpoConfig } from 'expo/config';

// `version` and `versionCode` are bumped at the end of each sprint (docs/release.md, scripts/release.sh).
const config: ExpoConfig = {
  name: 'Exam Prep',
  slug: 'exam-prep',
  scheme: 'examprep',
  version: '1.0.3',
  orientation: 'default',
  icon: './assets/icon.png',
  userInterfaceStyle: 'automatic',
  ios: { bundleIdentifier: 'com.danhbuidcn.examprep', supportsTablet: true },
  android: {
    package: 'com.danhbuidcn.examprep',
    versionCode: 17,
    // WebView getUserMedia (speaking recorder) needs both in the manifest.
    permissions: ['android.permission.RECORD_AUDIO', 'android.permission.MODIFY_AUDIO_SETTINGS'],
    adaptiveIcon: {
      backgroundColor: '#3730A3',
      foregroundImage: './assets/android-icon-foreground.png',
      monochromeImage: './assets/android-icon-monochrome.png',
    },
    predictiveBackGestureEnabled: false,
  },
  plugins: [
    'expo-router',
    [
      'expo-speech-recognition',
      {
        microphonePermission: 'Exam Prep uses the microphone for speaking practice.',
        speechRecognitionPermission: 'Exam Prep uses speech recognition to check your shadowing.',
      },
    ],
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
