import React from "react";
import { ScrollView, Pressable, StyleSheet } from "react-native";
import { ThemedText } from "@/components/ThemedText";
import { useTheme } from "@/hooks/useTheme";
import { BorderRadius, Spacing } from "@/constants/theme";

interface FilterChipsProps {
  options: { id: string; label: string }[];
  selectedId: string | null;
  onSelect: (id: string | null) => void;
  showAll?: boolean;
}

export function FilterChips({
  options,
  selectedId,
  onSelect,
  showAll = true,
}: FilterChipsProps) {
  const { theme } = useTheme();

  const allOptions = showAll
    ? [{ id: "all", label: "All" }, ...options]
    : options;

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.container}
    >
      {allOptions.map((option) => {
        const isSelected =
          option.id === "all" ? selectedId === null : selectedId === option.id;

        return (
          <Pressable
            key={option.id}
            style={[
              styles.chip,
              {
                backgroundColor: isSelected
                  ? theme.primary
                  : theme.backgroundDefault,
                borderColor: isSelected ? theme.primary : theme.border,
              },
            ]}
            onPress={() =>
              onSelect(option.id === "all" ? null : option.id)
            }
          >
            <ThemedText
              style={[
                styles.chipText,
                { color: isSelected ? "#FFFFFF" : theme.text },
              ]}
            >
              {option.label}
            </ThemedText>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: Spacing.lg,
    gap: Spacing.sm,
  },
  chip: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
    borderWidth: 1,
  },
  chipText: {
    fontSize: 14,
    fontWeight: "500",
  },
});
