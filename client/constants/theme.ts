import { Platform } from "react-native";

export const Colors = {
  light: {
    text: "#111827",
    textSecondary: "#6B7280",
    textDisabled: "#9CA3AF",
    buttonText: "#FFFFFF",
    tabIconDefault: "#6B7280",
    tabIconSelected: "#2563EB",
    link: "#2563EB",
    primary: "#2563EB",
    primaryDark: "#1E40AF",
    primaryLight: "#DBEAFE",
    backgroundRoot: "#F9FAFB",
    backgroundDefault: "#FFFFFF",
    backgroundSecondary: "#F3F4F6",
    backgroundTertiary: "#E5E7EB",
    border: "#E5E7EB",
    success: "#059669",
    successLight: "rgba(5, 150, 105, 0.1)",
    warning: "#F59E0B",
    warningLight: "rgba(245, 158, 11, 0.1)",
    error: "#DC2626",
    errorLight: "rgba(220, 38, 38, 0.1)",
    info: "#0891B2",
    infoLight: "rgba(8, 145, 178, 0.1)",
    gstBadgeBg: "#FEF3C7",
    gstBadgeText: "#92400E",
    currency: "#059669",
    offlineBannerBg: "#FEF3C7",
    offlineBannerText: "#92400E",
  },
  dark: {
    text: "#F9FAFB",
    textSecondary: "#9CA3AF",
    textDisabled: "#6B7280",
    buttonText: "#FFFFFF",
    tabIconDefault: "#6B7280",
    tabIconSelected: "#60A5FA",
    link: "#60A5FA",
    primary: "#3B82F6",
    primaryDark: "#2563EB",
    primaryLight: "#1E3A5F",
    backgroundRoot: "#111827",
    backgroundDefault: "#1F2937",
    backgroundSecondary: "#374151",
    backgroundTertiary: "#4B5563",
    border: "#374151",
    success: "#10B981",
    successLight: "rgba(16, 185, 129, 0.15)",
    warning: "#FBBF24",
    warningLight: "rgba(251, 191, 36, 0.15)",
    error: "#F87171",
    errorLight: "rgba(248, 113, 113, 0.15)",
    info: "#22D3EE",
    infoLight: "rgba(34, 211, 238, 0.15)",
    gstBadgeBg: "#422006",
    gstBadgeText: "#FDE68A",
    currency: "#10B981",
    offlineBannerBg: "#422006",
    offlineBannerText: "#FDE68A",
  },
};

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  "2xl": 32,
  "3xl": 48,
  inputHeight: 48,
  buttonHeight: 48,
  fabSize: 56,
  listItemHeight: 72,
  tabBarHeight: 65,
};

export const BorderRadius = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  "2xl": 32,
  badge: 12,
  full: 9999,
};

export const Typography = {
  h1: {
    fontSize: 28,
    fontWeight: "700" as const,
  },
  h2: {
    fontSize: 22,
    fontWeight: "600" as const,
  },
  h3: {
    fontSize: 18,
    fontWeight: "600" as const,
  },
  h4: {
    fontSize: 16,
    fontWeight: "600" as const,
  },
  body: {
    fontSize: 16,
    fontWeight: "400" as const,
  },
  small: {
    fontSize: 14,
    fontWeight: "400" as const,
  },
  caption: {
    fontSize: 12,
    fontWeight: "400" as const,
  },
  price: {
    fontSize: 24,
    fontWeight: "700" as const,
  },
  sku: {
    fontSize: 14,
    fontWeight: "400" as const,
    fontFamily: Platform.select({
      ios: "ui-monospace",
      android: "monospace",
      default: "monospace",
    }),
  },
  link: {
    fontSize: 16,
    fontWeight: "400" as const,
  },
};

export const Shadows = {
  card: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  },
  fab: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 4,
  },
};

export const Fonts = Platform.select({
  ios: {
    sans: "system-ui",
    serif: "ui-serif",
    rounded: "ui-rounded",
    mono: "ui-monospace",
  },
  default: {
    sans: "normal",
    serif: "serif",
    rounded: "normal",
    mono: "monospace",
  },
  web: {
    sans: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
    serif: "Georgia, 'Times New Roman', serif",
    rounded:
      "'SF Pro Rounded', 'Hiragino Maru Gothic ProN', Meiryo, 'MS PGothic', sans-serif",
    mono: "SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace",
  },
});
