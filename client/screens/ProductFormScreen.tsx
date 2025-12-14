import React, { useState, useEffect } from "react";
import { View, StyleSheet, TextInput, Pressable, Platform, Switch, Alert } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useNavigation, useRoute } from "@react-navigation/native";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Feather } from "@expo/vector-icons";
import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { Button } from "@/components/Button";
import { KeyboardAwareScrollViewCompat } from "@/components/KeyboardAwareScrollViewCompat";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius } from "@/constants/theme";
import { apiRequest } from "@/lib/query-client";
import type { Product, Category } from "@shared/schema";

export default function ProductFormScreen() {
  const { theme } = useTheme();
  const navigation = useNavigation();
  const route = useRoute();
  const insets = useSafeAreaInsets();
  const queryClient = useQueryClient();
  
  const productId = (route.params as any)?.productId;
  const isEditing = !!productId;

  const [name, setName] = useState("");
  const [sku, setSku] = useState("");
  const [barcode, setBarcode] = useState("");
  const [description, setDescription] = useState("");
  const [categoryId, setCategoryId] = useState<string | null>(null);
  const [basePrice, setBasePrice] = useState("");
  const [costPrice, setCostPrice] = useState("");
  const [taxRate, setTaxRate] = useState("18");
  const [hsnCode, setHsnCode] = useState("");
  const [unit, setUnit] = useState("pcs");
  const [reorderLevel, setReorderLevel] = useState("10");
  const [isActive, setIsActive] = useState(true);
  const [initialStock, setInitialStock] = useState("0");

  const { data: categories } = useQuery<Category[]>({
    queryKey: ["/api/categories"],
  });

  const { data: product } = useQuery<Product>({
    queryKey: ["/api/products", productId],
    enabled: isEditing,
  });

  useEffect(() => {
    if (product) {
      setName(product.name);
      setSku(product.sku);
      setBarcode(product.barcode || "");
      setDescription(product.description || "");
      setCategoryId(product.categoryId);
      setBasePrice(product.basePrice);
      setCostPrice(product.costPrice || "");
      setTaxRate(product.taxRate);
      setHsnCode(product.hsnCode || "");
      setUnit(product.unit || "pcs");
      setReorderLevel(String(product.reorderLevel || 10));
      setIsActive(product.isActive ?? true);
    }
  }, [product]);

  const createMutation = useMutation({
    mutationFn: async (data: any) => {
      return apiRequest("/api/products", {
        method: "POST",
        body: JSON.stringify(data),
        headers: { "Content-Type": "application/json" },
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/products"] });
      navigation.goBack();
    },
    onError: (error) => {
      Alert.alert("Error", "Failed to create product");
    },
  });

  const updateMutation = useMutation({
    mutationFn: async (data: any) => {
      return apiRequest(`/api/products/${productId}`, {
        method: "PUT",
        body: JSON.stringify(data),
        headers: { "Content-Type": "application/json" },
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/products"] });
      navigation.goBack();
    },
    onError: (error) => {
      Alert.alert("Error", "Failed to update product");
    },
  });

  const handleSave = () => {
    if (!name.trim() || !sku.trim() || !basePrice.trim()) {
      Alert.alert("Required Fields", "Please fill in product name, SKU, and base price");
      return;
    }

    const productData = {
      name: name.trim(),
      sku: sku.trim(),
      barcode: barcode.trim() || null,
      description: description.trim() || null,
      categoryId: categoryId,
      basePrice: basePrice,
      costPrice: costPrice || null,
      taxRate: taxRate || "18",
      hsnCode: hsnCode.trim() || null,
      unit: unit || "pcs",
      reorderLevel: parseInt(reorderLevel) || 10,
      isActive: isActive,
    };

    if (isEditing) {
      updateMutation.mutate(productData);
    } else {
      createMutation.mutate(productData);
    }
  };

  const isPending = createMutation.isPending || updateMutation.isPending;

  const units = ["pcs", "kg", "g", "l", "ml", "box", "pack", "set"];

  return (
    <ThemedView style={styles.container}>
      <KeyboardAwareScrollViewCompat
        contentContainerStyle={[
          styles.content,
          { paddingBottom: insets.bottom + Spacing.xl },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.section}>
          <ThemedText type="h4" style={styles.sectionTitle}>
            Basic Information
          </ThemedText>
          
          <View style={[styles.inputGroup, { backgroundColor: theme.backgroundDefault, borderColor: theme.border }]}>
            <ThemedText style={[styles.label, { color: theme.textSecondary }]}>
              Product Name *
            </ThemedText>
            <TextInput
              style={[styles.input, { color: theme.text }]}
              value={name}
              onChangeText={setName}
              placeholder="Enter product name"
              placeholderTextColor={theme.textDisabled}
            />
          </View>

          <View style={styles.row}>
            <View style={[styles.inputGroup, styles.halfInput, { backgroundColor: theme.backgroundDefault, borderColor: theme.border }]}>
              <ThemedText style={[styles.label, { color: theme.textSecondary }]}>
                SKU *
              </ThemedText>
              <TextInput
                style={[styles.input, { color: theme.text }]}
                value={sku}
                onChangeText={setSku}
                placeholder="e.g., PRD001"
                placeholderTextColor={theme.textDisabled}
                autoCapitalize="characters"
              />
            </View>

            <View style={[styles.inputGroup, styles.halfInput, { backgroundColor: theme.backgroundDefault, borderColor: theme.border }]}>
              <ThemedText style={[styles.label, { color: theme.textSecondary }]}>
                Barcode
              </ThemedText>
              <TextInput
                style={[styles.input, { color: theme.text }]}
                value={barcode}
                onChangeText={setBarcode}
                placeholder="Scan or enter"
                placeholderTextColor={theme.textDisabled}
                keyboardType="numeric"
              />
            </View>
          </View>

          <View style={[styles.inputGroup, { backgroundColor: theme.backgroundDefault, borderColor: theme.border }]}>
            <ThemedText style={[styles.label, { color: theme.textSecondary }]}>
              Description
            </ThemedText>
            <TextInput
              style={[styles.input, styles.textArea, { color: theme.text }]}
              value={description}
              onChangeText={setDescription}
              placeholder="Optional product description"
              placeholderTextColor={theme.textDisabled}
              multiline
              numberOfLines={3}
            />
          </View>
        </View>

        <View style={styles.section}>
          <ThemedText type="h4" style={styles.sectionTitle}>
            Pricing
          </ThemedText>

          <View style={styles.row}>
            <View style={[styles.inputGroup, styles.halfInput, { backgroundColor: theme.backgroundDefault, borderColor: theme.border }]}>
              <ThemedText style={[styles.label, { color: theme.textSecondary }]}>
                Selling Price *
              </ThemedText>
              <View style={styles.priceInput}>
                <ThemedText style={[styles.currencySymbol, { color: theme.textSecondary }]}>
                  ₹
                </ThemedText>
                <TextInput
                  style={[styles.input, { color: theme.text }]}
                  value={basePrice}
                  onChangeText={setBasePrice}
                  placeholder="0.00"
                  placeholderTextColor={theme.textDisabled}
                  keyboardType="decimal-pad"
                />
              </View>
            </View>

            <View style={[styles.inputGroup, styles.halfInput, { backgroundColor: theme.backgroundDefault, borderColor: theme.border }]}>
              <ThemedText style={[styles.label, { color: theme.textSecondary }]}>
                Cost Price
              </ThemedText>
              <View style={styles.priceInput}>
                <ThemedText style={[styles.currencySymbol, { color: theme.textSecondary }]}>
                  ₹
                </ThemedText>
                <TextInput
                  style={[styles.input, { color: theme.text }]}
                  value={costPrice}
                  onChangeText={setCostPrice}
                  placeholder="0.00"
                  placeholderTextColor={theme.textDisabled}
                  keyboardType="decimal-pad"
                />
              </View>
            </View>
          </View>

          <View style={styles.row}>
            <View style={[styles.inputGroup, styles.halfInput, { backgroundColor: theme.backgroundDefault, borderColor: theme.border }]}>
              <ThemedText style={[styles.label, { color: theme.textSecondary }]}>
                GST Rate (%)
              </ThemedText>
              <TextInput
                style={[styles.input, { color: theme.text }]}
                value={taxRate}
                onChangeText={setTaxRate}
                placeholder="18"
                placeholderTextColor={theme.textDisabled}
                keyboardType="decimal-pad"
              />
            </View>

            <View style={[styles.inputGroup, styles.halfInput, { backgroundColor: theme.backgroundDefault, borderColor: theme.border }]}>
              <ThemedText style={[styles.label, { color: theme.textSecondary }]}>
                HSN Code
              </ThemedText>
              <TextInput
                style={[styles.input, { color: theme.text }]}
                value={hsnCode}
                onChangeText={setHsnCode}
                placeholder="e.g., 6204"
                placeholderTextColor={theme.textDisabled}
              />
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <ThemedText type="h4" style={styles.sectionTitle}>
            Inventory
          </ThemedText>

          <View style={styles.row}>
            <View style={[styles.inputGroup, styles.halfInput, { backgroundColor: theme.backgroundDefault, borderColor: theme.border }]}>
              <ThemedText style={[styles.label, { color: theme.textSecondary }]}>
                Unit
              </ThemedText>
              <View style={styles.unitButtons}>
                {units.slice(0, 4).map((u) => (
                  <Pressable
                    key={u}
                    style={[
                      styles.unitButton,
                      {
                        backgroundColor: unit === u ? theme.primary : theme.backgroundSecondary,
                        borderColor: unit === u ? theme.primary : theme.border,
                      },
                    ]}
                    onPress={() => setUnit(u)}
                  >
                    <ThemedText
                      style={[
                        styles.unitText,
                        { color: unit === u ? "#FFFFFF" : theme.text },
                      ]}
                    >
                      {u}
                    </ThemedText>
                  </Pressable>
                ))}
              </View>
            </View>

            <View style={[styles.inputGroup, styles.halfInput, { backgroundColor: theme.backgroundDefault, borderColor: theme.border }]}>
              <ThemedText style={[styles.label, { color: theme.textSecondary }]}>
                Reorder Level
              </ThemedText>
              <TextInput
                style={[styles.input, { color: theme.text }]}
                value={reorderLevel}
                onChangeText={setReorderLevel}
                placeholder="10"
                placeholderTextColor={theme.textDisabled}
                keyboardType="number-pad"
              />
            </View>
          </View>

          {!isEditing ? (
            <View style={[styles.inputGroup, { backgroundColor: theme.backgroundDefault, borderColor: theme.border }]}>
              <ThemedText style={[styles.label, { color: theme.textSecondary }]}>
                Initial Stock
              </ThemedText>
              <TextInput
                style={[styles.input, { color: theme.text }]}
                value={initialStock}
                onChangeText={setInitialStock}
                placeholder="0"
                placeholderTextColor={theme.textDisabled}
                keyboardType="number-pad"
              />
            </View>
          ) : null}
        </View>

        <View style={styles.section}>
          <View style={[styles.switchRow, { backgroundColor: theme.backgroundDefault, borderColor: theme.border }]}>
            <View style={styles.switchContent}>
              <ThemedText type="body">Active</ThemedText>
              <ThemedText style={[styles.switchSubtitle, { color: theme.textSecondary }]}>
                Product is available for sale
              </ThemedText>
            </View>
            <Switch
              value={isActive}
              onValueChange={setIsActive}
              trackColor={{ false: theme.border, true: theme.primary }}
              thumbColor={Platform.OS === "android" ? "#FFFFFF" : undefined}
            />
          </View>
        </View>

        <View style={styles.actions}>
          <Button
            onPress={handleSave}
            disabled={isPending}
            style={styles.saveButton}
          >
            {isPending ? "Saving..." : isEditing ? "Update Product" : "Add Product"}
          </Button>
        </View>
      </KeyboardAwareScrollViewCompat>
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
  section: {
    marginBottom: Spacing.xl,
  },
  sectionTitle: {
    marginBottom: Spacing.md,
  },
  inputGroup: {
    borderRadius: BorderRadius.sm,
    borderWidth: 1,
    padding: Spacing.md,
    marginBottom: Spacing.md,
  },
  label: {
    fontSize: 12,
    marginBottom: Spacing.xs,
  },
  input: {
    fontSize: 16,
    padding: 0,
  },
  textArea: {
    height: 80,
    textAlignVertical: "top",
  },
  row: {
    flexDirection: "row",
    gap: Spacing.md,
  },
  halfInput: {
    flex: 1,
  },
  priceInput: {
    flexDirection: "row",
    alignItems: "center",
  },
  currencySymbol: {
    fontSize: 16,
    marginRight: Spacing.xs,
  },
  unitButtons: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: Spacing.xs,
    marginTop: Spacing.xs,
  },
  unitButton: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.xs,
    borderWidth: 1,
  },
  unitText: {
    fontSize: 12,
    fontWeight: "500",
  },
  switchRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: Spacing.lg,
    borderRadius: BorderRadius.sm,
    borderWidth: 1,
  },
  switchContent: {
    flex: 1,
  },
  switchSubtitle: {
    fontSize: 13,
    marginTop: 2,
  },
  actions: {
    marginTop: Spacing.md,
  },
  saveButton: {
    width: "100%",
  },
});
