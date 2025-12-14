import React, { useState, useMemo } from "react";
import { View, StyleSheet, FlatList } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";
import { useHeaderHeight } from "@react-navigation/elements";
import { useQuery } from "@tanstack/react-query";
import { ThemedView } from "@/components/ThemedView";
import { SearchBar } from "@/components/SearchBar";
import { CustomerCard } from "@/components/CustomerCard";
import { FAB } from "@/components/FAB";
import { EmptyState } from "@/components/EmptyState";
import { useTheme } from "@/hooks/useTheme";
import { Spacing } from "@/constants/theme";
import type { Customer } from "@shared/schema";

export default function CustomersScreen() {
  const { theme } = useTheme();
  const navigation = useNavigation<any>();
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  
  const [searchQuery, setSearchQuery] = useState("");

  const { data: customers = [], isLoading } = useQuery<Customer[]>({
    queryKey: ["/api/customers"],
  });

  const filteredCustomers = useMemo(() => {
    if (!searchQuery.trim()) return customers;
    
    const query = searchQuery.toLowerCase();
    return customers.filter(
      (c) =>
        c.name.toLowerCase().includes(query) ||
        c.phone?.toLowerCase().includes(query) ||
        c.email?.toLowerCase().includes(query)
    );
  }, [customers, searchQuery]);

  const handleCustomerPress = (customerId: string) => {
    navigation.navigate("CustomerForm", { customerId });
  };

  const handleAddCustomer = () => {
    navigation.navigate("CustomerForm");
  };

  const renderCustomer = ({ item }: { item: Customer }) => (
    <CustomerCard
      name={item.name}
      phone={item.phone}
      email={item.email}
      loyaltyPoints={item.loyaltyPoints || 0}
      onPress={() => handleCustomerPress(item.id)}
    />
  );

  return (
    <ThemedView style={styles.container}>
      <View
        style={[
          styles.searchContainer,
          { paddingTop: headerHeight + Spacing.md },
        ]}
      >
        <SearchBar
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholder="Search customers..."
        />
      </View>

      {filteredCustomers.length === 0 && !isLoading ? (
        <EmptyState
          icon="users"
          title="No Customers Yet"
          message="Add your first customer to start tracking purchases and loyalty points"
          actionLabel="Add Customer"
          onAction={handleAddCustomer}
        />
      ) : (
        <FlatList
          data={filteredCustomers}
          renderItem={renderCustomer}
          keyExtractor={(item) => item.id}
          contentContainerStyle={[
            styles.listContent,
            { paddingBottom: insets.bottom + Spacing.fabSize + Spacing["2xl"] },
          ]}
          showsVerticalScrollIndicator={false}
          ItemSeparatorComponent={() => <View style={styles.separator} />}
        />
      )}

      <FAB icon="plus" onPress={handleAddCustomer} bottom={insets.bottom} />
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  searchContainer: {
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.md,
  },
  listContent: {
    padding: Spacing.lg,
    paddingTop: 0,
  },
  separator: {
    height: Spacing.md,
  },
});
