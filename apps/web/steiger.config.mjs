import { defineConfig } from "steiger";
import fsd from "@feature-sliced/steiger-plugin";

const legacyFolders = ["./src/app/**", "./src/components/**", "./src/lib/**", "./src/test/**"];

export default defineConfig([
  ...fsd.configs.recommended,
  { rules: { "fsd/typo-in-layer-name": "off" } },
  { ignores: legacyFolders },
]);
