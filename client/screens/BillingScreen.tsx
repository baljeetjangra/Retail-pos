import React, { useState, useCallback } from "react";
import {
  View,
  StyleSheet,
  ScrollView,
  Pressable,
  Alert,
  Platform,
} from "react-native";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useBottomTabBarHeight } from "@react-navigation/bottom-tabs";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { ThemedText } from "@/components/ThemedText";
import { SearchBar } from "@/components/SearchBar";
import { QuantitySelector } from "@/components/QuantitySelector";
import { StatusBadge } from "@/components/StatusBadge";
import { Button } from "@/components/Button";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius, Shadows } from "@/constants/theme";
import { apiRequest, queryClient } from "@/lib/query-client";
import type { RootStackParamList } from "@/navigation/RootStackNavigator";

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

interface Product {
  id: string;
  name: string;
  sku: string;
  basePrice: string;
  taxRate: string;
}

interface Store {
  id: string;
  name: string;
}

interface CartItem {
  product: Product;
  quantity: number;
}

type PaymentMethod = "cash" | "upi" | "card" | "wallet";

export default function BillingScreen() {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const tabBarHeight = useBottomTabBarHeight();
  const navigation = useNavigation<NavigationProp>();

  const [searchQuery, setSearchQuery] = useState("");
  const [cart, setCart] = useState<CartItem[]>([]);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("cash");
  const [isProcessing, setIsProcessing] = useState(false);

  const { data: stores } = useQuery<Store[]>({
    queryKey: ["/api/stores"],
  });

  const currentStore = stores?.[0];

  const { data: products } = useQuery<Product[]>({
    queryKey: ["/api/products"],
  });

  const createSaleMutation = useMutation({
    mutationFn: async (saleData: any) => {
      const res = await apiRequest("POST", "/api/sales", saleData);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/sales"] });
      queryClient.invalidateQueries({ queryKey: ["/api/inventory"] });
    },
  });

  const filteredProducts = products?.filter(
    (product) =>
      searchQuery !== "" &&
      (product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        product.sku.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const addToCart = useCallback(
    (product: Product) => {
      if (Platform.OS !== "web") {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      }
      setCart((prev) => {
        const existing = prev.find((item) => item.product.id === product.id);
        if (existing) {
          return prev.map((item) =>
            item.product.id === product.id
              ? { ...item, quantity: item.quantity + 1 }
              : item
          );
        }
        return [...prev, { product, quantity: 1 }];
      });
      setSearchQuery("");
    },
    []
  );

  const updateQuantity = useCallback((productId: string, quantity: number) => {
    if (quantity <= 0) {
      setCart((prev) => prev.filter((item) => item.product.id !== productId));
    } else {
      setCart((prev) =>
        prev.map((item) =>
          item.product.id === productId ? { ...item, quantity } : item
        )
      );
    }
  }, []);

  const removeFromCart = useCallback((productId: string) => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
    setCart((prev) => prev.filter((item) => item.product.id !== productId));
  }, []);

  const calculateSubtotal = () => {
    return cart.reduce(
      (sum, item) => sum + parseFloat(item.product.basePrice) * item.quantity,
      0
    );
  };

  const calculateTax = () => {
    return cart.reduce((sum, item) => {
      const price = parseFloat(item.product.basePrice) * item.quantity;
      const taxRate = parseFloat(item.product.taxRate) / 100;
      return sum + price * taxRate;
    }, 0);
  };

  const calculateTotal = () => {
    return calculateSubtotal() + calculateTax();
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      minimumFractionDigits: 2,
    }).format(amount);
  };

  const handleCheckout = async () => {
    if (cart.length === 0) {
      Alert.alert("Empty Cart", "Please add items to the cart before checkout.");
      return;
    }

    setIsProcessing(true);

    try {
      const subtotal = calculateSubtotal();
      const taxAmount = calculateTax();
      const totalAmount = calculateTotal();

      const saleData = {
        storeId: currentStore?.id,
        subtotal: subtotal.toFixed(2),
        taxAmount: taxAmount.toFixed(2),
        totalAmount: totalAmount.toFixed(2),
        paymentMethod,
        items: cart.map((item) => ({
          productId: item.product.id,
          productName: item.product.name,
          quantity: item.quantity,
          unitPrice: item.product.basePrice,
          taxRate: item.product.taxRate,
          taxAmount: (
            parseFloat(item.product.basePrice) *
            item.quantity *
            (parseFloat(item.product.taxRate) / 100)
          ).toFixed(2),
          totalPrice: (
            parseFloat(item.product.basePrice) *
            item.quantity *
            (1 + parseFloat(item.product.taxRate) / 100)
          ).toFixed(2),
        })),
      };

      await createSaleMutation.mutateAsync(saleData);

      if (Platform.OS !== "web") {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }

      Alert.alert(
        "Sale Complete",
        `Total: ${formatCurrency(totalAmount)}\nPayment: ${paymentMethod.toUpperCase()}`,
        [{ text: "OK", onPress: () => setCart([]) }]
      );
    } catch (error) {
      Alert.alert("Error", "Failed to complete sale. Please try again.");
    } finally {
      setIsProcessing(false);
    }
  };

  const paymentMethods: { id: PaymentMethod; label: string; icon: keyof typeof Feather.glyphMap }[] = [
    { id: "cash", label: "Cash", icon: "dollar-sign" },
    { id: "upi", label: "UPI", icon: "smartphone" },
    { id: "card", label: "Card", icon: "credit-card" },
    { id: "wallet", label: "Wallet", icon: "briefcase" },
  ];

  return (
    <View style={[styles.container, { backgroundColor: theme.backgroundRoot }]}>
      <View style={[styles.header, { paddingTop: insets.top + Spacing.lg }]}>
        <View style={styles.searchRow}>
          <View style={styles.searchContainer}>
            <SearchBar
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholder="Search or scan product..."
            />
          </View>
          <Pressable
            style={[
              styles.scanButton,
              { backgroundColor: theme.primary },
            ]}
            onPress={() => navigation.navigate("BarcodeScanner")}
          >
            <Feather name="camera" size={22} color="#FFFFFF" />
          </Pressable>
        </View>

        {filteredProducts && filteredProducts.length > 0 ? (
          <View
            style={[
              styles.searchResults,
              { backgroundColor: theme.backgroundDefault },
              Shadows.card,
            ]}
          >
            {filteredProducts.slice(0, 5).map((product) => (
              <Pressable
                key={product.id}
                style={[
                  styles.searchResultItem,
                  { borderBottomColor: theme.border },
                ]}
                onPress={() => addToCart(product)}
              >
                <View style={styles.searchResultContent}>
                  <ThemedText numberOfLines={1} style={styles.searchResultName}>
                    {product.name}
                  </ThemedText>
                  <ThemedText
                    style={[styles.searchResultSku, { color: theme.textSecondary }]}
                  >
                    {product.sku}
                  </ThemedText>
                </View>
                <ThemedText style={[styles.searchResultPrice, { color: theme.currency }]}>
                  {formatCurrency(parseFloat(product.basePrice))}
                </ThemedText>
                <Feather name="plus-circle" size={24} color={theme.primary} />
              </Pressable>
            ))}
          </View>
        ) : null}
      </View>

      <ScrollView
        style={styles.cartContainer}
        contentContainerStyle={styles.cartContent}
        showsVerticalScrollIndicator={false}
      >
        {cart.length === 0 ? (
          <View style={styles.emptyCart}>
            <View
              style={[
                styles.emptyCartIcon,
                { backgroundColor: theme.backgroundSecondary },
              ]}
            >
              <Feather name="shopping-cart" size={48} color={theme.textSecondary} />
            </View>
            <ThemedText type="h4" style={{ color: theme.textSecondary }}>
              Cart is Empty
            </ThemedText>
            <ThemedText style={[styles.emptyCartText, { color: theme.textSecondary }]}>
              Search for products or scan a barcode to add items
            </ThemedText>
          </View>
        ) : (
          cart.map((item) => (
            <View
              key={item.product.id}
              style={[
                styles.cartItem,
                { backgroundColor: theme.backgroundDefault },
                Shadows.card,
              ]}
            >
              <View style={styles.cartItemContent}>
                <ThemedText numberOfLines={1} style={styles.cartItemName}>
                  {item.product.name}
                </ThemedText>
                <ThemedText
                  style={[styles.cartItemPrice, { color: theme.textSecondary }]}
                >
                  {formatCurrency(parseFloat(item.product.basePrice))} each
                </ThemedText>
              </View>
              <QuantitySelector
                value={item.quantity}
                onChange={(qty) => updateQuantity(item.product.id, qty)}
              />
              <ThemedText style={[styles.cartItemTotal, { color: theme.currency }]}>
                {formatCurrency(parseFloat(item.product.basePrice) * item.quantity)}
              </ThemedText>
              <Pressable
                onPress={() => removeFromCart(item.product.id)}
                hitSlop={8}
              >
                <Feather name="trash-2" size={20} color={theme.error} />
              </Pressable>
            </View>
          ))
        )}
      </ScrollView>

      <View
        style={[
          styles.footer,
          {
            backgroundColor: theme.backgroundDefault,
            paddingBottom: tabBarHeight + Spacing.md,
          },
          Shadows.fab,
        ]}
      >
        <View style={styles.summaryRow}>
          <ThemedText style={{ color: theme.textSecondary }}>Subtotal</ThemedText>
          <ThemedText>{formatCurrency(calculateSubtotal())}</ThemedText>
        </View>
        <View style={styles.summaryRow}>
          <View style={styles.taxRow}>
            <ThemedText style={{ color: theme.textSecondary }}>GST</ThemedText>
            <StatusBadge type="gst" label="18%" />
          </View>
          <ThemedText>{formatCurrency(calculateTax())}</ThemedText>
        </View>
        <View style={[styles.summaryRow, styles.totalRow]}>
          <ThemedText type="h3">Total</ThemedText>
          <ThemedText type="h2" style={{ color: theme.currency }}>
            {formatCurrency(calculateTotal())}
          </ThemedText>
        </View>

        <View style={styles.paymentMethods}>
          {paymentMethods.map((method) => (
            <Pressable
              key={method.id}
              style={[
                styles.paymentMethod,
                {
                  backgroundColor:
                    paymentMethod === method.id
                      ? theme.primaryLight
                      : theme.backgroundSecondary,
                  borderColor:
                    paymentMethod === method.id ? theme.primary : "transparent",
                },
              ]}
              onPress={() => setPaymentMethod(method.id)}
            >
              <Feather
                name={method.icon}
                size={18}
                color={paymentMethod === method.id ? theme.primary : theme.text}
              />
              <ThemedText
                style={[
                  styles.paymentMethodLabel,
                  {
                    color:
                      paymentMethod === method.id ? theme.primary : theme.text,
                  },
                ]}
              >
                {method.label}
              </ThemedText>
            </Pressable>
          ))}
        </View>

        <Button
          onPress={handleCheckout}
          disabled={cart.length === 0 || isProcessing}
          style={styles.checkoutButton}
        >
          {isProcessing ? "Processing..." : `Complete Sale - ${formatCurrency(calculateTotal())}`}
        </Button>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.md,
    zIndex: 10,
  },
  searchRow: {
    flexDirection: "row",
    gap: Spacing.sm,
  },
  searchContainer: {
    flex: 1,
  },
  scanButton: {
    width: Spacing.inputHeight,
    height: Spacing.inputHeight,
    borderRadius: BorderRadius.sm,
    alignItems: "center",
    justifyContent: "center",
  },
  searchResults: {
    position: "absolute",
    top: "100%",
    left: Spacing.lg,
    right: Spacing.lg,
    borderRadius: BorderRadius.md,
    marginTop: Spacing.sm,
    maxHeight: 300,
    zIndex: 100,
  },
  searchResultItem: {
    flexDirection: "row",
    alignItems: "center",
    padding: Spacing.md,
    borderBottomWidth: 1,
    gap: Spacing.md,
  },
  searchResultContent: {
    flex: 1,
  },
  searchResultName: {
    fontWeight: "500",
  },
  searchResultSku: {
    fontSize: 12,
  },
  searchResultPrice: {
    fontWeight: "600",
  },
  cartContainer: {
    flex: 1,
  },
  cartContent: {
    padding: Spacing.lg,
    gap: Spacing.md,
  },
  emptyCart: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: Spacing["3xl"],
  },
  emptyCartIcon: {
    width: 96,
    height: 96,
    borderRadius: 48,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: Spacing.lg,
  },
  emptyCartText: {
    marginTop: Spacing.sm,
    textAlign: "center",
  },
  cartItem: {
    flexDirection: "row",
    alignItems: "center",
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    gap: Spacing.md,
  },
  cartItemContent: {
    flex: 1,
  },
  cartItemName: {
    fontWeight: "500",
  },
  cartItemPrice: {
    fontSize: 13,
  },
  cartItemTotal: {
    fontWeight: "700",
    minWidth: 80,
    textAlign: "right",
  },
  footer: {
    padding: Spacing.lg,
    borderTopLeftRadius: BorderRadius.xl,
    borderTopRightRadius: BorderRadius.xl,
  },
  summaryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Spacing.sm,
  },
  taxRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
  },
  totalRow: {
    paddingTop: Spacing.sm,
    borderTopWidth: 1,
    borderTopColor: "#E5E7EB",
    marginBottom: Spacing.lg,
  },
  paymentMethods: {
    flexDirection: "row",
    gap: Spacing.sm,
    marginBottom: Spacing.lg,
  },
  paymentMethod: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: Spacing.xs,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.sm,
    borderWidth: 2,
  },
  paymentMethodLabel: {
    fontSize: 13,
    fontWeight: "500",
  },
  checkoutButton: {
    borderRadius: BorderRadius.md,
  },
});
