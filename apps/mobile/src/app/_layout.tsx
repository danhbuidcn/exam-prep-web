import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Slot } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { useEffect, useState } from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";

import { UpdateScreen } from "@/features/version/UpdateScreen";
import { useVersionStatus } from "@/features/version/useVersionStatus";
import { loadSavedLanguage } from "@/i18n";

SplashScreen.preventAutoHideAsync();

const queryClient = new QueryClient({ defaultOptions: { queries: { retry: 1 } } });

export default function RootLayout() {
  const [languageLoaded, setLanguageLoaded] = useState(false);
  useEffect(() => {
    loadSavedLanguage().finally(() => {
      setLanguageLoaded(true);
      SplashScreen.hideAsync();
    });
  }, []);
  if (!languageLoaded) return null;
  return (
    <SafeAreaProvider>
      <QueryClientProvider client={queryClient}>
        <StatusBar style="auto" />
        <Gate />
      </QueryClientProvider>
    </SafeAreaProvider>
  );
}

function Gate() {
  const version = useVersionStatus();
  if (version.data?.kind === "update") return <UpdateScreen updateUrl={version.data.updateUrl} />;
  return <Slot />;
}
