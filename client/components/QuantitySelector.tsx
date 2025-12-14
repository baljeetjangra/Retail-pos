import React from "react";
import { View, StyleSheet, Pressable } from "react-native";
import { Feather } from "@expo/vector-icons";
import { ThemedText } from "@/components/ThemedText";
import { useTheme } from "@/hooks/useTheme";
import { BorderRadius, Spacing } from "@/constants/theme";

interface QuantitySelectorProps {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
}

export function QuantitySelector({
  value,
  onChange,
  min = 1,
  max = 999,
}: QuantitySelectorProps) {
  const { theme } = useTheme();

  const handleDecrement = () => {
    if (value > min) {
      onChange(value - 1);
    }
  };

  const handleIncrement = () => {
    if (value < max) {
      onChange(value + 1);
    }
  };

  return (
    <View style={[styles.container, { borderColor: theme.border }]}>
      <Pressable
        style={[
          styles.button,
          { backgroundColor: theme.backgroundSecondary },
        ]}
        onPress={handleDecrement}
        disabled={value <= min}
      >
        <Feather
          name="minus"
          size={18}
          color={value <= min ? theme.textDisabled : theme.text}
        />
      </Pressable>
      <View style={styles.valueContainer}>
        <ThemedText style={styles.value}>{value}</ThemedText>
      </View>
      <Pressable
        style={[
          styles.button,
          { backgroundColor: theme.backgroundSecondary },
        ]}
        onPress={handleIncrement}
        disabled={value >= max}
      >
        <Feather
          name="plus"
          size={18}
          color={value >= max ? theme.textDisabled : theme.text}
        />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderRadius: BorderRadius.sm,
    overflow: "hidden",
  },
  button: {
    width: 36,
    height: 36,
    alignItems: "center",
    justifyContent: "center",
  },
  valueContainer: {
    minWidth: 40,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: Spacing.sm,
  },
  value: {
    fontSize: 16,
    fontWeight: "600",
  },
});
