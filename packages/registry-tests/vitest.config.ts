import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

const at = (path: string) => fileURLToPath(new URL(path, import.meta.url));

// Registry sources import React Native and the installed theme; the pure parts only need stand-ins.
export default defineConfig({
  resolve: {
    alias: {
      "react-native": at("./src/react-native.stub.ts"),
      clsx: at("../../apps/native-preview/node_modules/clsx"),
      "tailwind-merge": at("../../apps/native-preview/node_modules/tailwind-merge"),
      "react/jsx-runtime": at("./src/react-native.stub.ts"),
      "react/jsx-dev-runtime": at("./src/react-native.stub.ts"),
      "lucide-react-native": at("./src/react-native.stub.ts"),
      "@/components/ui/Pressable": at("./src/react-native.stub.ts"),
      "@/components/ui/CountryPicker": at("./src/react-native.stub.ts"),
      "@/components/ui/countries": at("../../registry/default/components/country-picker/countries.ts"),
      react: at("./src/react-native.stub.ts"),
      "@/hooks/use-theme-colors": at("../../registry/default/hooks/use-theme-colors/use-theme-colors.ts"),
      "@/hooks/use-elastic": at("../../registry/default/hooks/use-elastic/use-elastic.ts"),
      "@/hooks/use-reduced-motion": at("../../registry/default/hooks/use-reduced-motion/use-reduced-motion.ts"),
      "@/lib/themes/theme": at("../../registry/default/themes/zinc/theme.ts"),
      "@/lib/themes/style": at("../../registry/default/styles/crisp/style.ts"),
    },
  },
});
