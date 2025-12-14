import React from "react";
import { View, StyleSheet, Pressable } from "react-native";
import { Feather } from "@expo/vector-icons";
import { ThemedText } from "@/components/ThemedText";
import { useTheme } from "@/hooks/useTheme";
import { Spacing } from "@/constants/theme";

interface ListItemProps {
  icon?: keyof typeof Feather.glyphMap;
  title: string;
  subtitle?: string;
  rightText?: string;
  showChevron?: boolean;
  onPress?: () => void;
  iconColor?: string;
  danger?: boolean;
}

export function ListItem({
  icon,
  title,
  subtitle,
  rightText,
  showChevron = true,
  onPress,
  iconColor,
  danger = false,
}: ListItemProps) {
  const { theme } = useTheme();

  return (
    <Pressable
      style={({ pressed }) => [
        styles.container,
        {
          backgroundColor: pressed
            ? theme.backgroundSecondary
            : theme.backgroundDefault,
          borderBottomColor: theme.border,
        },
      ]}
      onPress={onPress}
    >
      {icon ? (
        <View
          style={[
            styles.iconContainer,
            {
              backgroundColor: danger
                ? theme.errorLight
                : theme.backgroundSecondary,
            },
          ]}
        >
          <Feather
            name={icon}
            size={20}
            color={danger ? theme.error : iconColor || theme.text}
          />
        </View>
      ) : null}
      <View style={styles.content}>
        <ThemedText
          type="body"
          style={[styles.title, danger && { color: theme.error }]}
        >
          {title}
        </ThemedText>
        {subtitle ? (
          <ThemedText
            style={[styles.subtitle, { color: theme.textSecondary }]}
          >
            {subtitle}
          </ThemedText>
        ) : null}
      </View>
      {rightText ? (
        <ThemedText style={[styles.rightText, { color: theme.textSecondary }]}>
          {rightText}
        </ThemedText>
      ) : null}
      {showChevron ? (
        <Feather
          name="chevron-right"
          size={20}
          color={theme.textSecondary}
        />
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    minHeight: Spacing.listItemHeight,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    gap: Spacing.md,
    borderBottomWidth: 1,
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  content: {
    flex: 1,
  },
  title: {
    fontWeight: "500",
  },
  subtitle: {
    fontSize: 13,
    marginTop: 2,
  },
  rightText: {
    fontSize: 14,
  },
});
