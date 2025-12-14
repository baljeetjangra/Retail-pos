import React, { useState, useEffect } from "react";
import { View, StyleSheet, TextInput, Alert } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useNavigation, useRoute } from "@react-navigation/native";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { Button } from "@/components/Button";
import { KeyboardAwareScrollViewCompat } from "@/components/KeyboardAwareScrollViewCompat";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius } from "@/constants/theme";
import { apiRequest } from "@/lib/query-client";
import type { Customer } from "@shared/schema";

export default function CustomerFormScreen() {
  const { theme } = useTheme();
  const navigation = useNavigation();
  const route = useRoute();
  const insets = useSafeAreaInsets();
  const queryClient = useQueryClient();

  const customerId = (route.params as any)?.customerId;
  const isEditing = !!customerId;

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [address, setAddress] = useState("");
  const [gstin, setGstin] = useState("");
  const [notes, setNotes] = useState("");

  const { data: customer } = useQuery<Customer>({
    queryKey: ["/api/customers", customerId],
    enabled: isEditing,
  });

  useEffect(() => {
    if (customer) {
      setName(customer.name);
      setPhone(customer.phone || "");
      setEmail(customer.email || "");
      setAddress(customer.address || "");
      setGstin(customer.gstin || "");
      setNotes(customer.notes || "");
    }
  }, [customer]);

  const createMutation = useMutation({
    mutationFn: async (data: any) => {
      return apiRequest("/api/customers", {
        method: "POST",
        body: JSON.stringify(data),
        headers: { "Content-Type": "application/json" },
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/customers"] });
      navigation.goBack();
    },
    onError: () => {
      Alert.alert("Error", "Failed to create customer");
    },
  });

  const updateMutation = useMutation({
    mutationFn: async (data: any) => {
      return apiRequest(`/api/customers/${customerId}`, {
        method: "PUT",
        body: JSON.stringify(data),
        headers: { "Content-Type": "application/json" },
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/customers"] });
      navigation.goBack();
    },
    onError: () => {
      Alert.alert("Error", "Failed to update customer");
    },
  });

  const handleSave = () => {
    if (!name.trim()) {
      Alert.alert("Required Field", "Please enter customer name");
      return;
    }

    const customerData = {
      name: name.trim(),
      phone: phone.trim() || null,
      email: email.trim() || null,
      address: address.trim() || null,
      gstin: gstin.trim() || null,
      notes: notes.trim() || null,
    };

    if (isEditing) {
      updateMutation.mutate(customerData);
    } else {
      createMutation.mutate(customerData);
    }
  };

  const isPending = createMutation.isPending || updateMutation.isPending;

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
            Customer Details
          </ThemedText>

          <View style={[styles.inputGroup, { backgroundColor: theme.backgroundDefault, borderColor: theme.border }]}>
            <ThemedText style={[styles.label, { color: theme.textSecondary }]}>
              Full Name *
            </ThemedText>
            <TextInput
              style={[styles.input, { color: theme.text }]}
              value={name}
              onChangeText={setName}
              placeholder="Enter customer name"
              placeholderTextColor={theme.textDisabled}
            />
          </View>

          <View style={[styles.inputGroup, { backgroundColor: theme.backgroundDefault, borderColor: theme.border }]}>
            <ThemedText style={[styles.label, { color: theme.textSecondary }]}>
              Phone Number
            </ThemedText>
            <TextInput
              style={[styles.input, { color: theme.text }]}
              value={phone}
              onChangeText={setPhone}
              placeholder="e.g., +91 98765 43210"
              placeholderTextColor={theme.textDisabled}
              keyboardType="phone-pad"
            />
          </View>

          <View style={[styles.inputGroup, { backgroundColor: theme.backgroundDefault, borderColor: theme.border }]}>
            <ThemedText style={[styles.label, { color: theme.textSecondary }]}>
              Email
            </ThemedText>
            <TextInput
              style={[styles.input, { color: theme.text }]}
              value={email}
              onChangeText={setEmail}
              placeholder="customer@example.com"
              placeholderTextColor={theme.textDisabled}
              keyboardType="email-address"
              autoCapitalize="none"
            />
          </View>

          <View style={[styles.inputGroup, { backgroundColor: theme.backgroundDefault, borderColor: theme.border }]}>
            <ThemedText style={[styles.label, { color: theme.textSecondary }]}>
              Address
            </ThemedText>
            <TextInput
              style={[styles.input, styles.textArea, { color: theme.text }]}
              value={address}
              onChangeText={setAddress}
              placeholder="Full address"
              placeholderTextColor={theme.textDisabled}
              multiline
              numberOfLines={3}
            />
          </View>
        </View>

        <View style={styles.section}>
          <ThemedText type="h4" style={styles.sectionTitle}>
            Business Details (Optional)
          </ThemedText>

          <View style={[styles.inputGroup, { backgroundColor: theme.backgroundDefault, borderColor: theme.border }]}>
            <ThemedText style={[styles.label, { color: theme.textSecondary }]}>
              GSTIN
            </ThemedText>
            <TextInput
              style={[styles.input, { color: theme.text }]}
              value={gstin}
              onChangeText={setGstin}
              placeholder="e.g., 22AAAAA0000A1Z5"
              placeholderTextColor={theme.textDisabled}
              autoCapitalize="characters"
              maxLength={15}
            />
          </View>

          <View style={[styles.inputGroup, { backgroundColor: theme.backgroundDefault, borderColor: theme.border }]}>
            <ThemedText style={[styles.label, { color: theme.textSecondary }]}>
              Notes
            </ThemedText>
            <TextInput
              style={[styles.input, styles.textArea, { color: theme.text }]}
              value={notes}
              onChangeText={setNotes}
              placeholder="Any additional notes about the customer"
              placeholderTextColor={theme.textDisabled}
              multiline
              numberOfLines={3}
            />
          </View>
        </View>

        <View style={styles.actions}>
          <Button
            onPress={handleSave}
            disabled={isPending}
            style={styles.saveButton}
          >
            {isPending ? "Saving..." : isEditing ? "Update Customer" : "Add Customer"}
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
  actions: {
    marginTop: Spacing.md,
  },
  saveButton: {
    width: "100%",
  },
});
