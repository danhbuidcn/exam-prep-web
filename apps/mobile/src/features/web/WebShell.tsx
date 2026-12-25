import { useCallback, useEffect, useRef, useState, type ComponentRef } from "react";
import { useTranslation } from "react-i18next";
import { ActivityIndicator, Alert, BackHandler, Linking, Platform, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { WebView, type WebViewNavigation } from "react-native-webview";

import { Button, Screen, useShellColors } from "@/features/shell/ui";
import {
  CHROME_USER_AGENT,
  googleAuthRequest,
  LOAD_RETRY_DELAY_MS,
  nativeSignInScript,
  shouldRetryLoad,
  staysInApp,
} from "@/features/web/navigation";
import { googleSignInMessage, pickGoogleIdToken } from "@/features/web/googleSignIn";
import { useDeviceSpeech } from "@/features/web/useDeviceSpeech";
import { config } from "@/lib/config";

export function WebShell() {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const colors = useShellColors();
  const webView = useRef<ComponentRef<typeof WebView>>(null);
  const canGoBack = useRef(false);
  const speech = useDeviceSpeech(webView);
  const [failed, setFailed] = useState(false);
  const [loading, setLoading] = useState(true);
  const [attempt, setAttempt] = useState(0);
  const retriesDone = useRef(0);
  const retryTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    if (Platform.OS !== "android") return;
    const subscription = BackHandler.addEventListener("hardwareBackPress", () => {
      if (!canGoBack.current) return false;
      webView.current?.goBack();
      return true;
    });
    return () => subscription.remove();
  }, []);

  const onNavigationStateChange = useCallback(
    (state: WebViewNavigation) => {
      canGoBack.current = state.canGoBack;
      if (state.loading) speech.abort();
    },
    [speech],
  );

  useEffect(() => () => clearTimeout(retryTimer.current), []);

  // Google sign-in: only the phone's account picker (no browser fallback). Any outcome but success returns to /login.
  const signingIn = useRef(false);
  const signInWithGoogle = useCallback(
    async (next: string) => {
      if (signingIn.current) return;
      signingIn.current = true;
      const backToLogin = () => webView.current?.injectJavaScript(`window.location.replace("/login");true;`);
      try {
        const idToken = await pickGoogleIdToken(config.googleWebClientId);
        webView.current?.injectJavaScript(nativeSignInScript(idToken, next));
      } catch (error) {
        backToLogin();
        const message = googleSignInMessage(error);
        if (message) Alert.alert(t("signIn.failedTitle"), t(message));
      } finally {
        signingIn.current = false;
      }
    },
    [t],
  );

  const restart = useCallback(() => {
    setFailed(false);
    setLoading(true);
    setAttempt((count) => count + 1);
  }, []);

  const retry = useCallback(() => {
    retriesDone.current = 0;
    restart();
  }, [restart]);

  const onLoadError = useCallback(() => {
    if (!shouldRetryLoad(retriesDone.current)) {
      setFailed(true);
      return;
    }
    retriesDone.current += 1;
    retryTimer.current = setTimeout(restart, LOAD_RETRY_DELAY_MS);
  }, [restart]);

  if (failed)
    return (
      <Screen title={t("offline.title")}>
        <Text style={[styles.message, { color: colors.text }]}>{t("offline.body")}</Text>
        <Button label={t("offline.retry")} onPress={retry} />
      </Screen>
    );

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: colors.background,
          paddingTop: insets.top,
          paddingBottom: insets.bottom,
          paddingLeft: insets.left,
          paddingRight: insets.right,
        },
      ]}
    >
      <WebView
        key={attempt}
        ref={webView}
        source={{ uri: config.apiUrl }}
        style={styles.web}
        userAgent={CHROME_USER_AGENT}
        injectedJavaScriptBeforeContentLoaded={speech.flagScript}
        onMessage={speech.onMessage}
        sharedCookiesEnabled
        thirdPartyCookiesEnabled
        domStorageEnabled
        javaScriptEnabled
        cacheEnabled
        webviewDebuggingEnabled={config.webviewDebugging}
        cacheMode="LOAD_DEFAULT"
        pullToRefreshEnabled
        allowsBackForwardNavigationGestures
        allowsInlineMediaPlayback
        mediaPlaybackRequiresUserAction={false}
        mediaCapturePermissionGrantType="grant"
        setSupportMultipleWindows={false}
        overScrollMode="never"
        onNavigationStateChange={onNavigationStateChange}
        onLoad={() => {
          retriesDone.current = 0;
          setLoading(false);
        }}
        onError={onLoadError}
        onHttpError={(event) => event.nativeEvent.statusCode >= 500 && setFailed(true)}
        onShouldStartLoadWithRequest={(request) => {
          const google = googleAuthRequest(request.url);
          if (google) {
            void signInWithGoogle(google.next);
            return false;
          }
          if (staysInApp(request.url, config.apiUrl)) return true;
          void Linking.openURL(request.url);
          return false;
        }}
      />
      {loading ? <ActivityIndicator style={styles.spinner} size="large" color={colors.accent} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  web: { flex: 1, backgroundColor: "transparent" },
  message: { fontSize: 16, lineHeight: 24 },
  spinner: { position: "absolute", top: "50%", left: 0, right: 0 },
});
