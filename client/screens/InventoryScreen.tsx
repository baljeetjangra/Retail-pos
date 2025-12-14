import React, { useState, useCallback } from "react";
import {
  View,
  StyleSheet,
  FlatList,
  RefreshControl,
} from "react-native";
import { useQuery } from "@tanstack/react-query";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useBottomTabBarHeight } from "@react-navigation/bottom-tabs";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { SearchBar } from "@/components/SearchBar";
import { FilterChips } from "@/components/FilterChips";
import { ProductCard } from "@/components/ProductCard";
import { FAB } from "@/components/FAB";
import { EmptyState } from "@/components/EmptyState";
import { useTheme } from "@/hooks/useTheme";
import { Spacing } from "@/constants/theme";
import type { RootStackParamList } from "@/navigation/RootStackNavigator";

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

interface Category {
  id: string;
  name: string;
}

interface Product {
  id: string;
  name: string;
  sku: string;
  basePrice: string;
  categoryId: string | null;
  reorderLevel: number | null;
}

interface Inventory {
  productId: string;
  quantity: number;
}

interface Store {
  id: string;
  name: string;
}

export default function InventoryScreen() {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const tabBarHeight = useBottomTabBarHeight();
  const navigation = useNavigation<NavigationProp>();

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const { data: stores } = useQuery<Store[]>({
    queryKey: ["/api/stores"],
  });

  const currentStore = stores?.[0];

  const { data: categories } = useQuery<Category[]>({
    queryKey: ["/api/categories"],
  });

  const {
    data: products,
    refetch: refetchProducts,
  } = useQuery<Product[]>({
    queryKey: ["/api/products"],
  });

  const { data: inventory, refetch: refetchInventory } = useQuery<Inventory[]>({
    queryKey: ["/api/inventory"],
    enabled: !!currentStore?.id,
  });

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await Promise.all([refetchProducts(), refetchInventory()]);
    setRefreshing(false);
  }, [refetchProducts, refetchInventory]);

  const getProductStock = (productId: string): number => {
    const inv = inventory?.find((i) => i.productId === productId);
    return inv?.quantity || 0;
  };

  const filteredProducts = products?.filter((product) => {
    const matchesSearch =
      searchQuery === "" ||
      product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      product.sku.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory =
      selectedCategory === null || product.categoryId === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const categoryOptions =
    categories?.map((cat) => ({
      id: cat.id,
      label: cat.name,
    })) || [];

  const renderProduct = ({ item }: { item: Product }) => (
    <ProductCard
      name={item.name}
      sku={item.sku}
      price={item.basePrice}
      quantity={getProductStock(item.id)}
      reorderLevel={item.reorderLevel || 10}
      onPress={() => navigation.navigate("ProductForm", { productId: item.id })}
    />
  );

  return (
    <View style={[styles.container, { backgroundColor: theme.backgroundRoot }]}>
      <View style={[styles.header, { paddingTop: insets.top + Spacing.lg }]}>
        <SearchBar
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholder="Search products..."
        />
      </View>

      <View style={styles.filterContainer}>
        <FilterChips
          options={categoryOptions}
          selectedId={selectedCategory}
          onSelect={setSelectedCategory}
        />
      </View>

      <FlatList
        data={filteredProducts}
        keyExtractor={(item) => item.id}
        renderItem={renderProduct}
        contentContainerStyle={[
          styles.listContent,
          { paddingBottom: tabBarHeight + Spacing.fabSize + Spacing["2xl"] },
        ]}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={
          <EmptyState
            icon="package"
            title="No Products Found"
            message={
              searchQuery || selectedCategory
                ? "Try adjusting your search or filters"
                : "Add your first product to get started"
            }
            actionLabel={!searchQuery && !selectedCategory ? "Add Product" : undefined}
            onAction={
              !searchQuery && !selectedCategory
                ? () => navigation.navigate("ProductForm", {})
                : undefined
            }
          />
        }
      />

      <FAB
        icon="plus"
        onPress={() => navigation.navigate("ProductForm", {})}
        bottom={tabBarHeight}
      />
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
  },
  filterContainer: {
    paddingVertical: Spacing.sm,
  },
  listContent: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.md,
  },
  separator: {
    height: Spacing.md,
  },
});
