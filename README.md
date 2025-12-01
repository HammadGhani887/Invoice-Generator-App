## Invoice Generator App

A cross-platform **React Native** application (built with **Expo Router**) for creating, managing, and exporting professional invoices on **Android** and **iOS**.

---

### Features

- **Dashboard**
  - At-a-glance stats (total revenue, paid/pending/overdue invoices)
  - Recent invoices list

- **Invoices**
  - Create, edit, and delete invoices
  - Dynamic line items (quantity, price, totals auto-calculated)
  - Tax and discount support
  - Status tracking (paid, pending, overdue)
  - Detail view for each invoice

- **PDF & Sharing**
  - Generate a nicely formatted invoice PDF
  - Share PDF or print directly (Expo Print & Sharing)

- **Settings**
  - Business details (name, email, phone, address)
  - Default currency
  - Tax settings
  - Light/Dark aware UI

- **Technical**
  - Type-safe with TypeScript
  - Context-based state for invoices and settings
  - Utility layer for all invoice calculations
  - Expo Router for modern, file-based navigation

---

### Tech Stack

- **Core**: React Native, React, TypeScript, Expo SDK 54
- **Navigation**: Expo Router
- **State & Data**:
  - React Context (invoices, settings)
  - @tanstack/react-query (server-style data handling if extended)
- **UI & UX**:
  - Custom UI components (`Button`, `Card`, `Input`, `InvoiceCard`, `StatCard`)
  - `lucide-react-native` icons
  - `expo-linear-gradient`, `expo-blur` (optional styling)
- **Platform APIs**:
  - `expo-print`, `expo-sharing` for PDF generation & export
  - `@react-native-async-storage/async-storage` for persistence

---

### Project Structure

```text
app/
  _layout.tsx            # Root layout (providers, navigation stack)
  index.tsx              # Redirect / initial route
  (tabs)/                # Bottom tab navigation
    _layout.tsx          # Tabs config (Dashboard, Invoices, Settings)
    dashboard/
      index.tsx
    invoices/
      index.tsx
    settings/
      index.tsx
  invoices/
    _layout.tsx          # Stack for invoice routes
    create.tsx           # Create invoice screen
    [id].tsx             # Invoice detail screen
  +not-found.tsx         # 404 / not found screen

components/
  ui/
    Button.tsx
    Card.tsx
    Input.tsx
    InvoiceCard.tsx
    StatCard.tsx

constants/
  colors.ts
  sampleData.ts

contexts/
  InvoiceContext.tsx
  SettingsContext.tsx

types/
  invoice.ts             # Invoice, InvoiceItem, form-related types

utils/
  calculations.ts        # All invoice math & formatting
  pdf.ts                 # PDF generation helpers

assets/
  images/
    icon.png
    splash-icon.png
    adaptive-icon.png
    favicon.png
```

---

### Getting Started

#### Prerequisites

- Node.js (LTS recommended)
- npm or yarn
- Android Studio (for Android emulator) and/or Xcode (for iOS simulator)
- Expo CLI (via `npx` is fine)

#### Install Dependencies

```bash
# inside the project folder
npm install --legacy-peer-deps
```

#### Run on Android

```bash
npm run android
```

> Make sure an Android emulator is running in Android Studio **or** a physical device is connected with USB debugging enabled.

#### Run on iOS (macOS only)

```bash
npm run ios
```

#### Run in Browser (Web)

```bash
npm run web
```

---

### Scripts

```text
"scripts": {
  "start": "expo start",
  "android": "expo start --android",
  "ios": "expo start --ios",
  "web": "expo start --web",
  "lint": "expo lint"
}
```

---

### Configuration

- **TypeScript**: configured in `tsconfig.json` with `@/*` path alias.
- **ESLint**: configured via `eslint.config.cjs` using `eslint-config-expo/flat`.
- **Expo App Config**: `app.json` controls app name, icons, splash, and platform-specific settings.

---

### Future Improvements

- Authentication and multi-tenant support
- Cloud sync / backend integration
- More export formats (CSV, Excel)
- Localization (multi-language & multi-currency presets)

---

### License

This project is for personal and commercial use by the author.  
You may adapt or extend it for your own learning or internal projects as needed.
