import * as Application from "expo-application";

/** Version and build number of the installed app (0 when run in a dev client without a native build). */
export const appVersion = Application.nativeApplicationVersion ?? "0.0.0";
export const buildCode = Number(Application.nativeBuildVersion) || 0;
