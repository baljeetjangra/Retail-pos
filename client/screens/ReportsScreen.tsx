import React, { useState, useCallback } from "react";
import {
  View,
  StyleSheet,
  ScrollView,
  RefreshControl,
  Pressable,
  Dimensions,
} from "react-native";
import { useQuery } from "@tanstack/react-query";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useBottomTabBarHeight } from "@react-navigation/bottom-tabs";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { Feather } from "@expo/vector-icons";
import { ThemedText } from "@/components/ThemedText";
import { Card } from "@/components/Card";
import { SalesCard } from "@/components/SalesCard";
import { StatusBadge } from "@/components/StatusBadge";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius, Shadows } from "@/constants/theme";
import type { RootStackParamList } from "@/navigation/RootStackNavigator";

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

interface Sale {
  id: string;
  invoiceNumber: string;
  totalAmount: string;
  taxAmount: string;
  paymentMethod: string;
  createdAt: string;
}

interface Store {
  id: string;
  name: string;
}

type Period = "today" | "week" | "month";

const screenWidth = Dimensions.get("window").width;

export default function ReportsScreen() {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const tabBarHeight = useBottomTabBarHeight();
  const navigation = useNavigation<NavigationProp>();

  const [period, setPeriod] = useState<Period>("today");
  const [refreshing, setRefreshing] = useState(false);

  const { data: stores } = useQuery<Store[]>({
    queryKey: ["/api/stores"],
  });

  const currentStore = stores?.[0];

  const getDateRange = () => {
    const now = new Date();
    const startDate = new Date();
    
    switch (period) {
      case "today":
        startDate.setHours(0, 0, 0, 0);
        break;
      case "week":
        startDate.setDate(now.getDate() - 7);
        break;
      case "month":
        startDate.setMonth(now.getMonth() - 1);
        break;
    }
    
    return {
      startDate: startDate.toISOString(),
      endDate: now.toISOString(),
    };
  };

  const { startDate, endDate } = getDateRange();

  const {
    data: sales,
    refetch: refetchSales,
  } = useQuery<Sale[]>({
    queryKey: ["/api/sales", { startDate, endDate }],
  });

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await refetchSales();
    setRefreshing(false);
  }, [refetchSales]);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const totalRevenue = sales?.reduce(
    (sum, sale) => sum + parseFloat(sale.totalAmount),
    0
  ) || 0;

  const totalTax = sales?.reduce(
    (sum, sale) => sum + parseFloat(sale.taxAmount),
    0
  ) || 0;

  const totalTransactions = sales?.length || 0;

  const averageTicket = totalTransactions > 0 ? totalRevenue / totalTransactions : 0;

  const paymentBreakdown = sales?.reduce(
    (acc, sale) => {
      const method = sale.paymentMethod.toLowerCase();
      acc[method] = (acc[method] || 0) + parseFloat(sale.totalAmount);
      return acc;
    },
    {} as Record<string, number>
  ) || {};

  const periods: { id: Period; label: string }[] = [
    { id: "today", label: "Today" },
    { id: "week", label: "This Week" },
    { id: "month", label: "This Month" },
  ];

  const paymentColors: Record<string, string> = {
    cash: theme.success,
    upi: theme.primary,
    card: theme.info,
    wallet: theme.warning,
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.backgroundRoot }]}>
      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          {
            paddingTop: insets.top + Spacing.lg,
            paddingBottom: tabBarHeight + Spacing.xl,
          },
        ]}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <ThemedText type="h2">Reports</ThemedText>
          <Pressable
            style={[
              styles.exportButton,
              { backgroundColor: theme.backgroundDefault },
            ]}
          >
            <Feather name="download" size={20} color={theme.primary} />
            <ThemedText style={{ color: theme.primary }}>Export</ThemedText>
          </Pressable>
        </View>

        <View style={styles.periodTabs}>
          {periods.map((p) => (
            <Pressable
              key={p.id}
              style={[
                styles.periodTab,
                {
                  backgroundColor:
                    period === p.id ? theme.primary : theme.backgroundDefault,
                },
              ]}
              onPress={() => setPeriod(p.id)}
            >
              <ThemedText
                style={[
                  styles.periodTabText,
                  { color: period === p.id ? "#FFFFFF" : theme.text },
                ]}
              >
                {p.label}
              </ThemedText>
            </Pressable>
          ))}
        </View>

        <View style={styles.section}>
          <ThemedText type="h4" style={styles.sectionTitle}>
            Summary
          </ThemedText>
          <View style={styles.summaryGrid}>
            <Card
              elevation={1}
              style={[styles.summaryCard, { backgroundColor: theme.backgroundDefault }]}
            >
              <View
                style={[
                  styles.summaryIcon,
                  { backgroundColor: theme.successLight },
                ]}
              >
                <Feather name="trending-up" size={20} color={theme.success} />
              </View>
              <ThemedText
                style={[styles.summaryLabel, { color: theme.textSecondary }]}
              >
                Total Revenue
              </ThemedText>
              <ThemedText type="h3" style={{ color: theme.currency }}>
                {formatCurrency(totalRevenue)}
              </ThemedText>
            </Card>

            <Card
              elevation={1}
              style={[styles.summaryCard, { backgroundColor: theme.backgroundDefault }]}
            >
              <View
                style={[
                  styles.summaryIcon,
                  { backgroundColor: theme.primaryLight },
                ]}
              >
                <Feather name="file-text" size={20} color={theme.primary} />
              </View>
              <ThemedText
                style={[styles.summaryLabel, { color: theme.textSecondary }]}
              >
                Transactions
              </ThemedText>
              <ThemedText type="h3">{totalTransactions}</ThemedText>
            </Card>

            <Card
              elevation={1}
              style={[styles.summaryCard, { backgroundColor: theme.backgroundDefault }]}
            >
              <View
                style={[
                  styles.summaryIcon,
                  { backgroundColor: theme.infoLight },
                ]}
              >
                <Feather name="bar-chart" size={20} color={theme.info} />
              </View>
              <ThemedText
                style={[styles.summaryLabel, { color: theme.textSecondary }]}
              >
                Avg. Ticket
              </ThemedText>
              <ThemedText type="h3">{formatCurrency(averageTicket)}</ThemedText>
            </Card>

            <Card
              elevation={1}
              style={[styles.summaryCard, { backgroundColor: theme.backgroundDefault }]}
            >
              <StatusBadge type="gst" label="GST" />
              <ThemedText
                style={[styles.summaryLabel, { color: theme.textSecondary, marginTop: Spacing.sm }]}
              >
                Tax Collected
              </ThemedText>
              <ThemedText type="h3">{formatCurrency(totalTax)}</ThemedText>
            </Card>
          </View>
        </View>

        <View style={styles.section}>
          <ThemedText type="h4" style={styles.sectionTitle}>
            Payment Methods
          </ThemedText>
          <Card
            elevation={1}
            style={[styles.paymentCard, { backgroundColor: theme.backgroundDefault }]}
          >
            {Object.entries(paymentBreakdown).length > 0 ? (
              Object.entries(paymentBreakdown).map(([method, amount]) => {
                const percentage = totalRevenue > 0 ? (amount / totalRevenue) * 100 : 0;
                return (
                  <View key={method} style={styles.paymentRow}>
                    <View style={styles.paymentInfo}>
                      <View
                        style={[
                          styles.paymentDot,
                          { backgroundColor: paymentColors[method] || theme.textSecondary },
                        ]}
                      />
                      <ThemedText style={styles.paymentMethod}>
                        {method.toUpperCase()}
                      </ThemedText>
                    </View>
                    <View style={styles.paymentBarContainer}>
                      <View
                        style={[
                          styles.paymentBar,
                          {
                            width: `${percentage}%`,
                            backgroundColor: paymentColors[method] || theme.textSecondary,
                          },
                        ]}
                      />
                    </View>
                    <ThemedText style={styles.paymentAmount}>
                      {formatCurrency(amount)}
                    </ThemedText>
                  </View>
                );
              })
            ) : (
              <View style={styles.noDataContainer}>
                <ThemedText style={{ color: theme.textSecondary }}>
                  No transactions in this period
                </ThemedText>
              </View>
            )}
          </Card>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <ThemedText type="h4">Recent Transactions</ThemedText>
            <StatusBadge type="info" label={`${sales?.length || 0} total`} />
          </View>
          {sales && sales.length > 0 ? (
            <View style={styles.salesList}>
              {sales.slice(0, 10).map((sale) => (
                <SalesCard
                  key={sale.id}
                  invoiceNumber={sale.invoiceNumber}
                  totalAmount={sale.totalAmount}
                  paymentMethod={sale.paymentMethod}
                  createdAt={sale.createdAt ? new Date(sale.createdAt) : null}
                  onPress={() => navigation.navigate("SaleDetail", { saleId: sale.id })}
                />
              ))}
            </View>
          ) : (
            <Card
              elevation={1}
              style={[styles.emptyCard, { backgroundColor: theme.backgroundDefault }]}
            >
              <Feather name="inbox" size={32} color={theme.textSecondary} />
              <ThemedText style={{ color: theme.textSecondary }}>
                No transactions found
              </ThemedText>
            </Card>
          )}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: Spacing.lg,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Spacing.lg,
  },
  exportButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.xs,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.sm,
  },
  periodTabs: {
    flexDirection: "row",
    gap: Spacing.sm,
    marginBottom: Spacing.xl,
  },
  periodTab: {
    flex: 1,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.sm,
    alignItems: "center",
  },
  periodTabText: {
    fontWeight: "500",
  },
  section: {
    marginBottom: Spacing.xl,
  },
  sectionTitle: {
    marginBottom: Spacing.md,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Spacing.md,
  },
  summaryGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: Spacing.md,
  },
  summaryCard: {
    width: (screenWidth - Spacing.lg * 2 - Spacing.md) / 2,
    padding: Spacing.md,
  },
  summaryIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: Spacing.sm,
  },
  summaryLabel: {
    fontSize: 12,
    marginBottom: Spacing.xs,
  },
  paymentCard: {
    padding: Spacing.lg,
  },
  paymentRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: Spacing.md,
  },
  paymentInfo: {
    flexDirection: "row",
    alignItems: "center",
    width: 60,
  },
  paymentDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: Spacing.xs,
  },
  paymentMethod: {
    fontSize: 12,
    fontWeight: "500",
  },
  paymentBarContainer: {
    flex: 1,
    height: 8,
    backgroundColor: "#E5E7EB",
    borderRadius: 4,
    marginHorizontal: Spacing.sm,
    overflow: "hidden",
  },
  paymentBar: {
    height: "100%",
    borderRadius: 4,
  },
  paymentAmount: {
    width: 80,
    textAlign: "right",
    fontWeight: "600",
  },
  noDataContainer: {
    alignItems: "center",
    paddingVertical: Spacing.lg,
  },
  salesList: {
    gap: Spacing.sm,
  },
  emptyCard: {
    alignItems: "center",
    justifyContent: "center",
    padding: Spacing.xl,
    gap: Spacing.sm,
  },
});
