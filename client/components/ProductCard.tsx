import React from "react";
import { View, StyleSheet, Pressable } from "react-native";
import { Feather } from "@expo/vector-icons";
import { ThemedText } from "@/components/ThemedText";
import { StatusBadge } from "@/components/StatusBadge";
import { useTheme } from "@/hooks/useTheme";
import { BorderRadius, Spacing, Shadows, Typography } from "@/constants/theme";

interface ProductCardProps {
  name: string;
  sku: string;
  price: string;
  quantity: number;
  reorderLevel?: number;
  onPress?: () => void;
}

export function ProductCard({
  name,
  sku,
  price,
  quantity,
  reorderLevel = 10,
  onPress,
}: ProductCardProps) {
  const { theme } = useTheme();

  const getStockStatus = () => {
    if (quantity <= 0) return { type: "error" as const, label: "Out of Stock" };
    if (quantity <= reorderLevel)
      return { type: "warning" as const, label: "Low Stock" };
    return { type: "success" as const, label: "In Stock" };
  };

  const stockStatus = getStockStatus();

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
          styles.iconContainer,
          { backgroundColor: theme.primaryLight },
        ]}
      >
        <Feather name="package" size={24} color={theme.primary} />
      </View>
      <View style={styles.content}>
        <ThemedText type="body" numberOfLines={1} style={styles.name}>
          {name}
        </ThemedText>
        <ThemedText
          style={[styles.sku, { color: theme.textSecondary }]}
        >
          {sku}
        </ThemedText>
        <View style={styles.row}>
          <ThemedText style={[styles.price, { color: theme.currency }]}>
            {"\u20B9"}{parseFloat(price).toFixed(2)}
          </ThemedText>
          <StatusBadge type={stockStatus.type} label={stockStatus.label} />
        </View>
      </View>
      <View style={styles.quantityContainer}>
        <ThemedText
          style={[styles.quantity, { color: theme.textSecondary }]}
        >
          Qty
        </ThemedText>
        <ThemedText type="h3">{quantity}</ThemedText>
      </View>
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
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: BorderRadius.sm,
    alignItems: "center",
    justifyContent: "center",
  },
  content: {
    flex: 1,
    gap: Spacing.xs,
  },
  name: {
    fontWeight: "600",
  },
  sku: {
    ...Typography.sku,
    fontSize: 12,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
  },
  price: {
    fontSize: 16,
    fontWeight: "700",
  },
  quantityContainer: {
    alignItems: "center",
  },
  quantity: {
    fontSize: 12,
  },
});
