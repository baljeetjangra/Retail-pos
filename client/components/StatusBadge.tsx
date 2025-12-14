import React from "react";
import { View, StyleSheet } from "react-native";
import { ThemedText } from "@/components/ThemedText";
import { useTheme } from "@/hooks/useTheme";
import { BorderRadius, Spacing } from "@/constants/theme";

type BadgeType = "success" | "warning" | "error" | "info" | "gst";

interface StatusBadgeProps {
  type: BadgeType;
  label: string;
}

export function StatusBadge({ type, label }: StatusBadgeProps) {
  const { theme } = useTheme();

  const getColors = () => {
    switch (type) {
      case "success":
        return { bg: theme.successLight, text: theme.success };
      case "warning":
        return { bg: theme.warningLight, text: theme.warning };
      case "error":
        return { bg: theme.errorLight, text: theme.error };
      case "info":
        return { bg: theme.infoLight, text: theme.info };
      case "gst":
        return { bg: theme.gstBadgeBg, text: theme.gstBadgeText };
      default:
        return { bg: theme.backgroundSecondary, text: theme.text };
    }
  };

  const colors = getColors();

  return (
    <View style={[styles.badge, { backgroundColor: colors.bg }]}>
      <ThemedText
        style={[styles.text, { color: colors.text }]}
        type="small"
      >
        {label}
      </ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.badge,
  },
  text: {
    fontWeight: "600",
    fontSize: 12,
  },
});
