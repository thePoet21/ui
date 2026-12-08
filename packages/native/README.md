# @thepoet21/native

The same components, theme, icons and Excel/PDF export as `@thepoet21/ui`, built for React Native and Expo.

```bash
npx expo install @thepoet21/native react-native-svg react-native-safe-area-context
# for export: npx expo install expo-file-system expo-sharing expo-print
```

```tsx
import { SafeAreaProvider } from 'react-native-safe-area-context'
import { PoetProvider, presets } from '@thepoet21/native'
import { poetExporter } from '@thepoet21/native/export'

<SafeAreaProvider>
  <PoetProvider theme={presets.default} exporter={poetExporter}>…</PoetProvider>
</SafeAreaProvider>
```

More: https://github.com/thePoet21/ui
