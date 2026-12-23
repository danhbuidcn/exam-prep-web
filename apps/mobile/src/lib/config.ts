export const config = {
  apiUrl: process.env.EXPO_PUBLIC_API_URL ?? "",
  webviewDebugging: process.env.EXPO_PUBLIC_WEBVIEW_DEBUG === "1",
  supabaseUrl: process.env.EXPO_PUBLIC_SUPABASE_URL ?? "",
  googleWebClientId: process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID ?? "",
  supabaseAnonKey: process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ?? "",
};
