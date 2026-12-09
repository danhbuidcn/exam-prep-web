import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { SafeAreaProvider } from "react-native-safe-area-context";

import { AuthProvider } from "@/features/auth/AuthProvider";
import { useGate } from "@/features/auth/useGate";
import { Button, ErrorText, Screen } from "@/features/auth/ui";
import { UpdateScreen } from "@/features/version/UpdateScreen";
import { useVersionStatus } from "@/features/version/useVersionStatus";
import { loadSavedLanguage } from "@/i18n";

SplashScreen.preventAutoHideAsync();

const queryClient = new QueryClient({ defaultOptions: { queries: { retry: 1, staleTime: 30_000 } } });

export default function RootLayout() {
  const [langLoaded, setLangLoaded] = useState(false);
  useEffect(() => {
    loadSavedLanguage().finally(() => setLangLoaded(true));
  }, []);
  if (!langLoaded) return null;
  return (
    <SafeAreaProvider>
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <StatusBar style="auto" />
          <Routes />
        </AuthProvider>
      </QueryClientProvider>
    </SafeAreaProvider>
  );
}

/** One Stack; each group is reachable only in its gate, so a wrong URL redirects by itself. */
function Routes() {
  const { t } = useTranslation();
  const { gate, profileError, retry } = useGate();
  const version = useVersionStatus();
  useEffect(() => {
    if (gate !== "loading" || profileError) SplashScreen.hideAsync();
  }, [gate, profileError]);
  // A too-old build cannot go on; while the check runs or if it fails, the app opens as usual.
  if (version.data?.kind === "update") return <UpdateScreen updateUrl={version.data.updateUrl} />;
  if (profileError)
    return (
      <Screen title={t("appName")}>
        <ErrorText>{t("auth.profileError")}</ErrorText>
        <Button label={t("auth.retry")} onPress={retry} />
      </Screen>
    );
  if (gate === "loading") return null;
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Protected guard={gate === "signedOut"}>
        <Stack.Screen name="(auth)" />
      </Stack.Protected>
      <Stack.Protected guard={gate === "needsSurvey"}>
        <Stack.Screen name="onboarding" />
      </Stack.Protected>
      <Stack.Protected guard={gate === "ready"}>
        <Stack.Screen name="(app)" />
      </Stack.Protected>
    </Stack>
  );
}
