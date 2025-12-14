import React from "react";
import { View, StyleSheet, ScrollView, Alert } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { useRoute } from "@react-navigation/native";
import { useQuery } from "@tanstack/react-query";
import { Feather } from "@expo/vector-icons";
import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { Button } from "@/components/Button";
import { StatusBadge } from "@/components/StatusBadge";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius } from "@/constants/theme";
import type { Sale, SaleItem, Customer } from "@shared/schema";

function formatCurrency(amount: number | string): string {
  const num = typeof amount === "string" ? parseFloat(amount) : amount;
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 2,
  }).format(num);
}

function formatDate(dateString: string | Date | null): string {
  if (!dateString) return "N/A";
  const date = new Date(dateString);
  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function SaleDetailScreen() {
  const { theme } = useTheme();
  const route = useRoute();
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();

  const saleId = (route.params as any)?.saleId;

  const { data: sale } = useQuery<Sale>({
    queryKey: ["/api/sales", saleId],
    enabled: !!saleId,
  });

  const { data: saleItems = [] } = useQuery<SaleItem[]>({
    queryKey: ["/api/sales", saleId, "items"],
    enabled: !!saleId,
  });

  const { data: customer } = useQuery<Customer>({
    queryKey: ["/api/customers", sale?.customerId],
    enabled: !!sale?.customerId,
  });

  const handlePrint = () => {
    Alert.alert("Print Invoice", "Invoice printing functionality will be available soon");
  };

  const handleShare = () => {
    Alert.alert("Share Invoice", "Invoice sharing functionality will be available soon");
  };

  if (!sale) {
    return (
      <ThemedView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ThemedText style={{ color: theme.textSecondary }}>Loading sale details...</ThemedText>
        </View>
      </ThemedView>
    );
  }

  const paymentMethodLabel: Record<string, string> = {
    cash: "Cash",
    upi: "UPI",
    card: "Card",
    wallet: "Wallet",
  };

  return (
    <ThemedView style={styles.container}>
      <ScrollView
        contentContainerStyle={[
          styles.content,
          {
            paddingTop: headerHeight + Spacing.lg,
            paddingBottom: insets.bottom + Spacing.xl,
          },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View style={[styles.invoiceHeader, { backgroundColor: theme.backgroundDefault }]}>
          <View style={styles.invoiceTitle}>
            <View>
              <ThemedText type="h3">Invoice</ThemedText>
              <ThemedText style={[styles.invoiceNumber, { color: theme.textSecondary }]}>
                #{sale.invoiceNumber}
              </ThemedText>
            </View>
            <StatusBadge
              label={sale.paymentStatus === "completed" ? "Paid" : "Pending"}
              variant={sale.paymentStatus === "completed" ? "success" : "warning"}
            />
          </View>
          <View style={[styles.divider, { backgroundColor: theme.border }]} />
          <View style={styles.invoiceInfo}>
            <View style={styles.infoRow}>
              <Feather name="calendar" size={16} color={theme.textSecondary} />
              <ThemedText style={[styles.infoText, { color: theme.textSecondary }]}>
                {formatDate(sale.createdAt)}
              </ThemedText>
            </View>
            <View style={styles.infoRow}>
              <Feather name="credit-card" size={16} color={theme.textSecondary} />
              <ThemedText style={[styles.infoText, { color: theme.textSecondary }]}>
                {paymentMethodLabel[sale.paymentMethod] || sale.paymentMethod}
              </ThemedText>
            </View>
          </View>
        </View>

        {customer ? (
          <View style={[styles.card, { backgroundColor: theme.backgroundDefault }]}>
            <ThemedText type="h4" style={styles.sectionTitle}>
              Customer
            </ThemedText>
            <View style={styles.customerInfo}>
              <View style={[styles.avatar, { backgroundColor: theme.primaryLight }]}>
                <Feather name="user" size={20} color={theme.primary} />
              </View>
              <View style={styles.customerDetails}>
                <ThemedText type="body">{customer.name}</ThemedText>
                {customer.phone ? (
                  <ThemedText style={[styles.customerSubtext, { color: theme.textSecondary }]}>
                    {customer.phone}
                  </ThemedText>
                ) : null}
              </View>
            </View>
          </View>
        ) : null}

        <View style={[styles.card, { backgroundColor: theme.backgroundDefault }]}>
          <ThemedText type="h4" style={styles.sectionTitle}>
            Items ({saleItems.length})
          </ThemedText>
          {saleItems.map((item, index) => (
            <View key={item.id}>
              {index > 0 ? (
                <View style={[styles.divider, { backgroundColor: theme.border }]} />
              ) : null}
              <View style={styles.itemRow}>
                <View style={styles.itemInfo}>
                  <ThemedText type="body" numberOfLines={1}>
                    {item.productName}
                  </ThemedText>
                  <ThemedText style={[styles.itemSubtext, { color: theme.textSecondary }]}>
                    {formatCurrency(item.unitPrice)} x {item.quantity}
                  </ThemedText>
                </View>
                <ThemedText style={[styles.itemTotal, { color: theme.currency }]}>
                  {formatCurrency(item.totalPrice)}
                </ThemedText>
              </View>
            </View>
          ))}
        </View>

        <View style={[styles.card, { backgroundColor: theme.backgroundDefault }]}>
          <ThemedText type="h4" style={styles.sectionTitle}>
            Summary
          </ThemedText>
          <View style={styles.summaryRow}>
            <ThemedText style={{ color: theme.textSecondary }}>Subtotal</ThemedText>
            <ThemedText>{formatCurrency(sale.subtotal)}</ThemedText>
          </View>
          <View style={styles.summaryRow}>
            <ThemedText style={{ color: theme.textSecondary }}>GST</ThemedText>
            <ThemedText>{formatCurrency(sale.taxAmount)}</ThemedText>
          </View>
          {parseFloat(sale.discountAmount || "0") > 0 ? (
            <View style={styles.summaryRow}>
              <ThemedText style={{ color: theme.textSecondary }}>Discount</ThemedText>
              <ThemedText style={{ color: theme.success }}>
                -{formatCurrency(sale.discountAmount || 0)}
              </ThemedText>
            </View>
          ) : null}
          <View style={[styles.divider, { backgroundColor: theme.border }]} />
          <View style={styles.summaryRow}>
            <ThemedText type="h4">Total</ThemedText>
            <ThemedText style={[styles.totalAmount, { color: theme.currency }]}>
              {formatCurrency(sale.totalAmount)}
            </ThemedText>
          </View>
        </View>

        {sale.notes ? (
          <View style={[styles.card, { backgroundColor: theme.backgroundDefault }]}>
            <ThemedText type="h4" style={styles.sectionTitle}>
              Notes
            </ThemedText>
            <ThemedText style={{ color: theme.textSecondary }}>
              {sale.notes}
            </ThemedText>
          </View>
        ) : null}

        <View style={styles.actions}>
          <Button
            variant="secondary"
            onPress={handleShare}
            style={styles.actionButton}
          >
            <View style={styles.buttonContent}>
              <Feather name="share-2" size={18} color={theme.primary} />
              <ThemedText style={{ color: theme.primary, fontWeight: "600" }}>
                Share
              </ThemedText>
            </View>
          </Button>
          <Button onPress={handlePrint} style={styles.actionButton}>
            <View style={styles.buttonContent}>
              <Feather name="printer" size={18} color="#FFFFFF" />
              <ThemedText style={{ color: "#FFFFFF", fontWeight: "600" }}>
                Print
              </ThemedText>
            </View>
          </Button>
        </View>
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    padding: Spacing.lg,
  },
  loadingContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  invoiceHeader: {
    borderRadius: BorderRadius.md,
    padding: Spacing.lg,
    marginBottom: Spacing.md,
  },
  invoiceTitle: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  invoiceNumber: {
    fontSize: 14,
    marginTop: 2,
  },
  invoiceInfo: {
    flexDirection: "row",
    gap: Spacing.xl,
  },
  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
  },
  infoText: {
    fontSize: 14,
  },
  card: {
    borderRadius: BorderRadius.md,
    padding: Spacing.lg,
    marginBottom: Spacing.md,
  },
  sectionTitle: {
    marginBottom: Spacing.md,
  },
  divider: {
    height: 1,
    marginVertical: Spacing.md,
  },
  customerInfo: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.md,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  customerDetails: {
    flex: 1,
  },
  customerSubtext: {
    fontSize: 13,
  },
  itemRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: Spacing.sm,
  },
  itemInfo: {
    flex: 1,
    marginRight: Spacing.md,
  },
  itemSubtext: {
    fontSize: 13,
    marginTop: 2,
  },
  itemTotal: {
    fontSize: 16,
    fontWeight: "600",
  },
  summaryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: Spacing.xs,
  },
  totalAmount: {
    fontSize: 20,
    fontWeight: "700",
  },
  actions: {
    flexDirection: "row",
    gap: Spacing.md,
    marginTop: Spacing.md,
  },
  actionButton: {
    flex: 1,
  },
  buttonContent: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
  },
});
