import React, { useCallback } from "react";
import {
  View,
  StyleSheet,
  ScrollView,
  RefreshControl,
  Pressable,
} from "react-native";
import { useQuery } from "@tanstack/react-query";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useBottomTabBarHeight } from "@react-navigation/bottom-tabs";
import { Feather } from "@expo/vector-icons";
import { ThemedText } from "@/components/ThemedText";
import { Card } from "@/components/Card";
import { StatusBadge } from "@/components/StatusBadge";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius, Shadows } from "@/constants/theme";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import type { RootStackParamList } from "@/navigation/RootStackNavigator";

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

interface Store {
  id: string;
  name: string;
}

interface DailySales {
  total: number;
  count: number;
  tax: number;
}

interface LowStockProduct {
  id: string;
  name: string;
  sku: string;
  quantity: number;
  reorderLevel: number;
}

export default function HomeScreen() {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const tabBarHeight = useBottomTabBarHeight();
  const navigation = useNavigation<NavigationProp>();

  const { data: stores } = useQuery<Store[]>({
    queryKey: ["/api/stores"],
  });

  const currentStore = stores?.[0];

  const {
    data: dailySales,
    refetch: refetchSales,
  } = useQuery<DailySales>({
    queryKey: ["/api/sales/daily", currentStore?.id],
    enabled: !!currentStore?.id,
  });

  const {
    data: lowStock,
    refetch: refetchLowStock,
  } = useQuery<LowStockProduct[]>({
    queryKey: ["/api/inventory/low-stock"],
    enabled: !!currentStore?.id,
  });

  const [refreshing, setRefreshing] = React.useState(false);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await Promise.all([refetchSales(), refetchLowStock()]);
    setRefreshing(false);
  }, [refetchSales, refetchLowStock]);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const quickActions = [
    {
      icon: "shopping-cart" as const,
      label: "New Sale",
      color: theme.primary,
      onPress: () => navigation.getParent()?.navigate("BillingTab"),
    },
    {
      icon: "plus-circle" as const,
      label: "Add Product",
      color: theme.success,
      onPress: () => navigation.navigate("ProductForm", {}),
    },
    {
      icon: "users" as const,
      label: "Customers",
      color: theme.info,
      onPress: () => navigation.navigate("Customers"),
    },
    {
      icon: "bar-chart-2" as const,
      label: "Reports",
      color: theme.warning,
      onPress: () => navigation.getParent()?.navigate("ReportsTab"),
    },
  ];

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
          <View style={styles.headerLeft}>
            <View
              style={[
                styles.logoContainer,
                { backgroundColor: theme.primaryLight },
              ]}
            >
              <Feather name="shopping-bag" size={24} color={theme.primary} />
            </View>
            <View>
              <ThemedText type="h3">{currentStore?.name || "RetailPOS"}</ThemedText>
              <ThemedText
                style={[styles.subtitle, { color: theme.textSecondary }]}
              >
                {new Date().toLocaleDateString("en-IN", {
                  weekday: "long",
                  day: "numeric",
                  month: "short",
                })}
              </ThemedText>
            </View>
          </View>
          <Pressable
            style={[
              styles.settingsButton,
              { backgroundColor: theme.backgroundDefault },
            ]}
            onPress={() => navigation.navigate("Settings")}
          >
            <Feather name="settings" size={22} color={theme.text} />
          </Pressable>
        </View>

        <View style={styles.section}>
          <ThemedText type="h4" style={styles.sectionTitle}>
            Today&apos;s Summary
          </ThemedText>
          <View style={styles.summaryCards}>
            <Card
              elevation={1}
              style={[styles.summaryCard, { backgroundColor: theme.backgroundDefault }]}
            >
              <View style={styles.summaryIconRow}>
                <View
                  style={[
                    styles.summaryIcon,
                    { backgroundColor: theme.successLight },
                  ]}
                >
                  <Feather name="trending-up" size={20} color={theme.success} />
                </View>
              </View>
              <ThemedText
                style={[styles.summaryLabel, { color: theme.textSecondary }]}
              >
                Revenue
              </ThemedText>
              <ThemedText type="h2" style={{ color: theme.currency }}>
                {formatCurrency(dailySales?.total || 0)}
              </ThemedText>
            </Card>

            <Card
              elevation={1}
              style={[styles.summaryCard, { backgroundColor: theme.backgroundDefault }]}
            >
              <View style={styles.summaryIconRow}>
                <View
                  style={[
                    styles.summaryIcon,
                    { backgroundColor: theme.primaryLight },
                  ]}
                >
                  <Feather name="file-text" size={20} color={theme.primary} />
                </View>
              </View>
              <ThemedText
                style={[styles.summaryLabel, { color: theme.textSecondary }]}
              >
                Transactions
              </ThemedText>
              <ThemedText type="h2">{dailySales?.count || 0}</ThemedText>
            </Card>

            <Card
              elevation={1}
              style={[styles.summaryCard, { backgroundColor: theme.backgroundDefault }]}
            >
              <View style={styles.summaryIconRow}>
                <StatusBadge type="gst" label="GST" />
              </View>
              <ThemedText
                style={[styles.summaryLabel, { color: theme.textSecondary }]}
              >
                Tax Collected
              </ThemedText>
              <ThemedText type="h3">
                {formatCurrency(dailySales?.tax || 0)}
              </ThemedText>
            </Card>
          </View>
        </View>

        <View style={styles.section}>
          <ThemedText type="h4" style={styles.sectionTitle}>
            Quick Actions
          </ThemedText>
          <View style={styles.quickActions}>
            {quickActions.map((action, index) => (
              <Pressable
                key={index}
                style={[
                  styles.quickAction,
                  { backgroundColor: theme.backgroundDefault },
                  Shadows.card,
                ]}
                onPress={action.onPress}
              >
                <View
                  style={[
                    styles.quickActionIcon,
                    { backgroundColor: `${action.color}15` },
                  ]}
                >
                  <Feather name={action.icon} size={24} color={action.color} />
                </View>
                <ThemedText style={styles.quickActionLabel}>
                  {action.label}
                </ThemedText>
              </Pressable>
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <ThemedText type="h4">Low Stock Alerts</ThemedText>
            <StatusBadge
              type={lowStock && lowStock.length > 0 ? "warning" : "success"}
              label={`${lowStock?.length || 0} items`}
            />
          </View>
          {lowStock && lowStock.length > 0 ? (
            <View style={styles.lowStockList}>
              {lowStock.slice(0, 5).map((product) => (
                <Pressable
                  key={product.id}
                  style={[
                    styles.lowStockItem,
                    { backgroundColor: theme.backgroundDefault },
                    Shadows.card,
                  ]}
                  onPress={() =>
                    navigation.navigate("ProductForm", { productId: product.id })
                  }
                >
                  <View
                    style={[
                      styles.lowStockIcon,
                      { backgroundColor: theme.warningLight },
                    ]}
                  >
                    <Feather name="alert-triangle" size={18} color={theme.warning} />
                  </View>
                  <View style={styles.lowStockContent}>
                    <ThemedText numberOfLines={1} style={styles.lowStockName}>
                      {product.name}
                    </ThemedText>
                    <ThemedText
                      style={[styles.lowStockSku, { color: theme.textSecondary }]}
                    >
                      {product.sku}
                    </ThemedText>
                  </View>
                  <View style={styles.lowStockQty}>
                    <ThemedText
                      style={[
                        styles.lowStockQtyValue,
                        {
                          color:
                            product.quantity <= 0 ? theme.error : theme.warning,
                        },
                      ]}
                    >
                      {product.quantity}
                    </ThemedText>
                    <ThemedText
                      style={[styles.lowStockQtyLabel, { color: theme.textSecondary }]}
                    >
                      left
                    </ThemedText>
                  </View>
                </Pressable>
              ))}
            </View>
          ) : (
            <Card
              elevation={1}
              style={[styles.emptyAlert, { backgroundColor: theme.backgroundDefault }]}
            >
              <View
                style={[
                  styles.emptyAlertIcon,
                  { backgroundColor: theme.successLight },
                ]}
              >
                <Feather name="check-circle" size={24} color={theme.success} />
              </View>
              <ThemedText style={{ color: theme.textSecondary }}>
                All products are well stocked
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
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: Spacing.xl,
  },
  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.md,
  },
  logoContainer: {
    width: 48,
    height: 48,
    borderRadius: BorderRadius.md,
    alignItems: "center",
    justifyContent: "center",
  },
  subtitle: {
    fontSize: 13,
  },
  settingsButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
  },
  section: {
    marginBottom: Spacing.xl,
  },
  sectionTitle: {
    marginBottom: Spacing.md,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: Spacing.md,
  },
  summaryCards: {
    gap: Spacing.md,
  },
  summaryCard: {
    padding: Spacing.lg,
  },
  summaryIconRow: {
    marginBottom: Spacing.sm,
  },
  summaryIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  summaryLabel: {
    fontSize: 13,
    marginBottom: Spacing.xs,
  },
  quickActions: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: Spacing.md,
  },
  quickAction: {
    width: "47%",
    padding: Spacing.lg,
    borderRadius: BorderRadius.md,
    alignItems: "center",
  },
  quickActionIcon: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: Spacing.sm,
  },
  quickActionLabel: {
    fontSize: 14,
    fontWeight: "500",
  },
  lowStockList: {
    gap: Spacing.sm,
  },
  lowStockItem: {
    flexDirection: "row",
    alignItems: "center",
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    gap: Spacing.md,
  },
  lowStockIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  lowStockContent: {
    flex: 1,
  },
  lowStockName: {
    fontWeight: "500",
  },
  lowStockSku: {
    fontSize: 12,
  },
  lowStockQty: {
    alignItems: "center",
  },
  lowStockQtyValue: {
    fontSize: 18,
    fontWeight: "700",
  },
  lowStockQtyLabel: {
    fontSize: 11,
  },
  emptyAlert: {
    flexDirection: "row",
    alignItems: "center",
    padding: Spacing.lg,
    gap: Spacing.md,
  },
  emptyAlertIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
  },
});
