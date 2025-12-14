import React from "react";
import { View, StyleSheet, Pressable } from "react-native";
import { Feather } from "@expo/vector-icons";
import { ThemedText } from "@/components/ThemedText";
import { useTheme } from "@/hooks/useTheme";
import { BorderRadius, Spacing, Shadows } from "@/constants/theme";

interface CustomerCardProps {
  name: string;
  phone?: string | null;
  email?: string | null;
  loyaltyPoints?: number;
  onPress?: () => void;
}

export function CustomerCard({
  name,
  phone,
  email,
  loyaltyPoints = 0,
  onPress,
}: CustomerCardProps) {
  const { theme } = useTheme();

  return (
    <Pressable
      style={[
        styles.container,
        { backgroundColor: theme.backgroundDefault },
        Shadows.card,
      ]}
      onPress={onPress}
    >
      <View
        style={[
          styles.avatar,
          { backgroundColor: theme.primaryLight },
        ]}
      >
        <Feather name="user" size={24} color={theme.primary} />
      </View>
      <View style={styles.content}>
        <ThemedText type="body" numberOfLines={1} style={styles.name}>
          {name}
        </ThemedText>
        {phone ? (
          <ThemedText
            style={[styles.detail, { color: theme.textSecondary }]}
          >
            {phone}
          </ThemedText>
        ) : null}
        {email ? (
          <ThemedText
            style={[styles.detail, { color: theme.textSecondary }]}
            numberOfLines={1}
          >
            {email}
          </ThemedText>
        ) : null}
      </View>
      <View style={styles.pointsContainer}>
        <Feather name="star" size={16} color={theme.warning} />
        <ThemedText style={[styles.points, { color: theme.warning }]}>
          {loyaltyPoints}
        </ThemedText>
      </View>
      <Feather name="chevron-right" size={20} color={theme.textSecondary} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    padding: Spacing.lg,
    borderRadius: BorderRadius.md,
    gap: Spacing.md,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
  },
  content: {
    flex: 1,
  },
  name: {
    fontWeight: "600",
  },
  detail: {
    fontSize: 13,
  },
  pointsContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.xs,
  },
  points: {
    fontSize: 14,
    fontWeight: "600",
  },
});
