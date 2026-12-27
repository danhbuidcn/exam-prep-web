import * as Speech from "expo-speech";
import { ExpoSpeechRecognitionModule, useSpeechRecognitionEvent } from "expo-speech-recognition";
import { useCallback, useMemo, useRef, type ComponentRef, type RefObject } from "react";
import type { WebView, WebViewMessageEvent } from "react-native-webview";

import { config } from "@/lib/config";
import { appVersion, buildCode } from "@/features/version/build";
import { appFlagScript, parseSpeechCommand, reasonOf, speechEventScript, type SpeechEvent } from "@/features/web/speech-bridge";

function available() {
  try {
    return ExpoSpeechRecognitionModule.isRecognitionAvailable();
  } catch {
    return false;
  }
}

/** Device speech for the web page: recognition (shadowing) and reading aloud. Mic is asked only on `start`. */
export function useDeviceSpeech(webView: RefObject<ComponentRef<typeof WebView> | null>) {
  const session = useRef<number | null>(null);
  const lastText = useRef("");
  const wanted = useRef<number | null>(null); // id of a start still waiting for the mic permission
  const flagScript = useMemo(() => appFlagScript(available(), appVersion, buildCode), []);

  const send = (event: SpeechEvent) => webView.current?.injectJavaScript(speechEventScript(event));

  useSpeechRecognitionEvent("result", (event) => {
    const id = session.current;
    if (id === null) return;
    lastText.current = event.results[0]?.transcript ?? "";
    send({ id, type: event.isFinal ? "final" : "partial", text: lastText.current });
  });
  useSpeechRecognitionEvent("error", (event) => {
    const id = session.current;
    if (id === null) return;
    session.current = null;
    if (event.error !== "aborted") send({ id, type: "error", reason: reasonOf(event.error) });
  });
  useSpeechRecognitionEvent("end", () => {
    const id = session.current;
    if (id === null) return;
    session.current = null;
    send(lastText.current ? { id, type: "final", text: lastText.current } : { id, type: "error", reason: "no-speech" });
  });

  const abort = useCallback(() => {
    session.current = null;
    wanted.current = null;
    ExpoSpeechRecognitionModule.abort();
  }, []);

  const onMessage = useCallback(
    async (event: WebViewMessageEvent) => {
      const cmd = parseSpeechCommand(event.nativeEvent.data, event.nativeEvent.url, config.apiUrl);
      if (!cmd) return;
      if (cmd.type === "say") {
        await Speech.stop();
        Speech.speak(cmd.text, { language: cmd.lang, rate: cmd.rate });
        return;
      }
      if (cmd.type === "stop") {
        if (wanted.current === cmd.id) wanted.current = null;
        if (session.current === cmd.id) ExpoSpeechRecognitionModule.stop();
        return;
      }
      if (session.current !== null) abort();
      wanted.current = cmd.id;
      const permission = await ExpoSpeechRecognitionModule.requestPermissionsAsync();
      if (wanted.current !== cmd.id) return; // stopped while the permission dialog was open
      wanted.current = null;
      if (!permission.granted) return send({ id: cmd.id, type: "error", reason: "denied" });
      session.current = cmd.id;
      lastText.current = "";
      ExpoSpeechRecognitionModule.start({ lang: cmd.lang, interimResults: true, continuous: false });
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [abort],
  );

  return { flagScript, onMessage, abort };
}
