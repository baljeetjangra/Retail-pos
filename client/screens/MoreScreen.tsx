import React from "react";
import { View, StyleSheet, ScrollView } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useBottomTabBarHeight } from "@react-navigation/bottom-tabs";
import { useNavigation } from "@react-navigation/native";
import { useQuery } from "@tanstack/react-query";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { Feather } from "@expo/vector-icons";
import { ThemedText } from "@/components/ThemedText";
import { ListItem } from "@/components/ListItem";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius } from "@/constants/theme";
import type { RootStackParamList } from "@/navigation/RootStackNavigator";

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

interface Store {
  id: string;
  name: string;
  gstin?: string | null;
}

export default function MoreScreen() {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const tabBarHeight = useBottomTabBarHeight();
  const navigation = useNavigation<NavigationProp>();

  const { data: stores } = useQuery<Store[]>({
    queryKey: ["/api/stores"],
  });

  const currentStore = stores?.[0];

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
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <View
            style={[
              styles.storeIcon,
              { backgroundColor: theme.primaryLight },
            ]}
          >
            <Feather name="shopping-bag" size={28} color={theme.primary} />
          </View>
          <View style={styles.storeInfo}>
            <ThemedText type="h3">{currentStore?.name || "My Store"}</ThemedText>
            {currentStore?.gstin ? (
              <ThemedText
                style={[styles.gstin, { color: theme.textSecondary }]}
              >
                GSTIN: {currentStore.gstin}
              </ThemedText>
            ) : null}
          </View>
        </View>

        <View style={styles.section}>
          <ThemedText
            style={[styles.sectionTitle, { color: theme.textSecondary }]}
          >
            BUSINESS
          </ThemedText>
          <View
            style={[
              styles.sectionContent,
              { backgroundColor: theme.backgroundDefault },
            ]}
          >
            <ListItem
              icon="users"
              title="Customers"
              subtitle="Manage customer database"
              onPress={() => navigation.navigate("Customers")}
              iconColor={theme.info}
            />
            <ListItem
              icon="truck"
              title="Suppliers"
              subtitle="Vendor management"
              onPress={() => {}}
              iconColor={theme.success}
            />
            <ListItem
              icon="repeat"
              title="Stock Transfers"
              subtitle="Move inventory between stores"
              onPress={() => {}}
              iconColor={theme.warning}
            />
          </View>
        </View>

        <View style={styles.section}>
          <ThemedText
            style={[styles.sectionTitle, { color: theme.textSecondary }]}
          >
            STORE MANAGEMENT
          </ThemedText>
          <View
            style={[
              styles.sectionContent,
              { backgroundColor: theme.backgroundDefault },
            ]}
          >
            <ListItem
              icon="home"
              title="Store Details"
              subtitle="Name, address, GSTIN"
              onPress={() => navigation.navigate("Settings")}
              iconColor={theme.primary}
            />
            <ListItem
              icon="map-pin"
              title="Multi-Store"
              subtitle="Manage multiple locations"
              onPress={() => {}}
              iconColor={theme.info}
            />
            <ListItem
              icon="user-check"
              title="Staff & Roles"
              subtitle="User management"
              onPress={() => {}}
              iconColor={theme.success}
            />
          </View>
        </View>

        <View style={styles.section}>
          <ThemedText
            style={[styles.sectionTitle, { color: theme.textSecondary }]}
          >
            APP SETTINGS
          </ThemedText>
          <View
            style={[
              styles.sectionContent,
              { backgroundColor: theme.backgroundDefault },
            ]}
          >
            <ListItem
              icon="settings"
              title="Settings"
              subtitle="Preferences and configuration"
              onPress={() => navigation.navigate("Settings")}
            />
            <ListItem
              icon="globe"
              title="Language"
              subtitle="English"
              rightText="EN"
              onPress={() => navigation.navigate("Settings")}
            />
            <ListItem
              icon="refresh-cw"
              title="Sync Status"
              subtitle="Last synced: Just now"
              onPress={() => {}}
              iconColor={theme.success}
            />
          </View>
        </View>

        <View style={styles.section}>
          <ThemedText
            style={[styles.sectionTitle, { color: theme.textSecondary }]}
          >
            SUPPORT
          </ThemedText>
          <View
            style={[
              styles.sectionContent,
              { backgroundColor: theme.backgroundDefault },
            ]}
          >
            <ListItem
              icon="help-circle"
              title="Help & FAQ"
              subtitle="Get help using the app"
              onPress={() => {}}
            />
            <ListItem
              icon="message-circle"
              title="Contact Support"
              subtitle="Reach out for assistance"
              onPress={() => {}}
            />
            <ListItem
              icon="info"
              title="About"
              subtitle="Version 1.0.0"
              showChevron={false}
              onPress={() => {}}
            />
          </View>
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
    gap: Spacing.lg,
    marginBottom: Spacing.xl,
  },
  storeIcon: {
    width: 64,
    height: 64,
    borderRadius: BorderRadius.lg,
    alignItems: "center",
    justifyContent: "center",
  },
  storeInfo: {
    flex: 1,
  },
  gstin: {
    fontSize: 13,
    marginTop: Spacing.xs,
  },
  section: {
    marginBottom: Spacing.xl,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: "600",
    letterSpacing: 0.5,
    marginBottom: Spacing.sm,
    marginLeft: Spacing.sm,
  },
  sectionContent: {
    borderRadius: BorderRadius.md,
    overflow: "hidden",
  },
});
