export const config = {
  apiUrl: process.env.EXPO_PUBLIC_API_URL ?? "",
  webviewDebugging: process.env.EXPO_PUBLIC_WEBVIEW_DEBUG === "1",
  supabaseUrl: process.env.EXPO_PUBLIC_SUPABASE_URL ?? "",
  supabaseAnonKey: process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ?? "",
};
