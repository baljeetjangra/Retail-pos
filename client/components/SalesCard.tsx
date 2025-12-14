import React from "react";
import { View, StyleSheet, Pressable } from "react-native";
import { Feather } from "@expo/vector-icons";
import { ThemedText } from "@/components/ThemedText";
import { StatusBadge } from "@/components/StatusBadge";
import { useTheme } from "@/hooks/useTheme";
import { BorderRadius, Spacing, Shadows } from "@/constants/theme";

interface SalesCardProps {
  invoiceNumber: string;
  totalAmount: string;
  paymentMethod: string;
  createdAt: Date | null;
  onPress?: () => void;
}

export function SalesCard({
  invoiceNumber,
  totalAmount,
  paymentMethod,
  createdAt,
  onPress,
}: SalesCardProps) {
  const { theme } = useTheme();

  const formatDate = (date: Date | null) => {
    if (!date) return "";
    return new Intl.DateTimeFormat("en-IN", {
      day: "2-digit",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    }).format(date);
  };

  const getPaymentIcon = (): keyof typeof Feather.glyphMap => {
    switch (paymentMethod.toLowerCase()) {
      case "upi":
        return "smartphone";
      case "card":
        return "credit-card";
      case "wallet":
        return "briefcase";
      default:
        return "dollar-sign";
    }
  };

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
          { backgroundColor: theme.successLight },
        ]}
      >
        <Feather name="file-text" size={20} color={theme.success} />
      </View>
      <View style={styles.content}>
        <ThemedText type="body" style={styles.invoice}>
          {invoiceNumber}
        </ThemedText>
        <ThemedText
          style={[styles.date, { color: theme.textSecondary }]}
        >
          {formatDate(createdAt)}
        </ThemedText>
      </View>
      <View style={styles.rightSection}>
        <ThemedText style={[styles.amount, { color: theme.currency }]}>
          {"\u20B9"}{parseFloat(totalAmount).toFixed(2)}
        </ThemedText>
        <View style={styles.paymentRow}>
          <Feather
            name={getPaymentIcon()}
            size={14}
            color={theme.textSecondary}
          />
          <ThemedText
            style={[styles.payment, { color: theme.textSecondary }]}
          >
            {paymentMethod.toUpperCase()}
          </ThemedText>
        </View>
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
    width: 40,
    height: 40,
    borderRadius: BorderRadius.sm,
    alignItems: "center",
    justifyContent: "center",
  },
  content: {
    flex: 1,
  },
  invoice: {
    fontWeight: "600",
  },
  date: {
    fontSize: 13,
  },
  rightSection: {
    alignItems: "flex-end",
  },
  amount: {
    fontSize: 16,
    fontWeight: "700",
  },
  paymentRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.xs,
  },
  payment: {
    fontSize: 12,
    fontWeight: "500",
  },
});
