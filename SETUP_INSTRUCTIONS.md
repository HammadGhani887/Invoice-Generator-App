# Setup Instructions

## Installation Steps

### 1. Install Dependencies

Run one of these commands based on your package manager:

```bash
npm install
# or
yarn install
# or
bun install
```

### 2. Install Expo CLI (if not already installed)

```bash
npm install -g expo-cli
# or
npx expo install --fix
```

### 3. Start the Development Server

For local development (without Rork):
```bash
npx expo start
```

For Rork (as configured in package.json):
```bash
npm start
```

### 4. Run on iOS
```bash
npm run ios
# or
npx expo start --ios
```

### 5. Run on Android
```bash
npm run android
# or
npx expo start --android
```

## All Dependencies (Already in package.json)

All required dependencies are already listed in `package.json`. After running `npm install`, all packages will be installed including:

- **Core**: expo, expo-router, react, react-native
- **UI**: lucide-react-native, expo-linear-gradient
- **State Management**: @tanstack/react-query, zustand
- **Storage**: @react-native-async-storage/async-storage
- **PDF**: expo-print, expo-sharing
- **Navigation**: react-native-gesture-handler, react-native-screens
- **Context**: @nkzw/create-context-hook

## Fixed Issues

✅ TypeScript configuration updated with proper JSX and lib settings
✅ Missing route files created (app/invoices/_layout.tsx)
✅ All dependencies verified in package.json

## Notes

- The project uses Expo SDK 54
- React Native 0.81.5
- TypeScript 5.9.2
- All paths use `@/` alias configured in tsconfig.json

