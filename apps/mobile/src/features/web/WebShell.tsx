import { useCallback, useEffect, useRef, useState, type ComponentRef } from "react";
import { useTranslation } from "react-i18next";
import { ActivityIndicator, BackHandler, Linking, Platform, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { WebView, type WebViewNavigation } from "react-native-webview";

import { Button, Screen } from "@/features/shell/ui";
import { CHROME_USER_AGENT, LOAD_RETRY_DELAY_MS, shouldRetryLoad, staysInApp } from "@/features/web/navigation";
import { config } from "@/lib/config";

export function WebShell() {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const webView = useRef<ComponentRef<typeof WebView>>(null);
  const canGoBack = useRef(false);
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

  const onNavigationStateChange = useCallback((state: WebViewNavigation) => {
    canGoBack.current = state.canGoBack;
  }, []);

  useEffect(() => () => clearTimeout(retryTimer.current), []);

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
        <Text style={styles.message}>{t("offline.body")}</Text>
        <Button label={t("offline.retry")} onPress={retry} />
      </Screen>
    );

  return (
    <View
      style={[
        styles.container,
        { paddingTop: insets.top, paddingBottom: insets.bottom, paddingLeft: insets.left, paddingRight: insets.right },
      ]}
    >
      <WebView
        key={attempt}
        ref={webView}
        source={{ uri: config.apiUrl }}
        style={styles.web}
        userAgent={CHROME_USER_AGENT}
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
          if (staysInApp(request.url, config.apiUrl)) return true;
          void Linking.openURL(request.url);
          return false;
        }}
      />
      {loading ? <ActivityIndicator style={styles.spinner} size="large" color="#0F766E" /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F8FAFA" },
  web: { flex: 1, backgroundColor: "transparent" },
  message: { fontSize: 16, lineHeight: 24, color: "#475569" },
  spinner: { position: "absolute", top: "50%", left: 0, right: 0 },
});
