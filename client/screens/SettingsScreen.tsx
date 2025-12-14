import React, { useState } from "react";
import { View, StyleSheet, ScrollView, Switch, Platform, Alert } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { Feather } from "@expo/vector-icons";
import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { ListItem } from "@/components/ListItem";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius } from "@/constants/theme";

export default function SettingsScreen() {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();

  const [autoSync, setAutoSync] = useState(true);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [hapticEnabled, setHapticEnabled] = useState(true);
  const [language, setLanguage] = useState<"en" | "hi">("en");

  const handleExportData = () => {
    Alert.alert(
      "Export Data",
      "This will export all your sales and inventory data as a CSV file.",
      [
        { text: "Cancel", style: "cancel" },
        { text: "Export", onPress: () => Alert.alert("Success", "Data exported successfully") },
      ]
    );
  };

  const handleClearCache = () => {
    Alert.alert(
      "Clear Cache",
      "This will clear all cached data. You may need to sync again to restore your data.",
      [
        { text: "Cancel", style: "cancel" },
        { text: "Clear", style: "destructive", onPress: () => Alert.alert("Done", "Cache cleared") },
      ]
    );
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
        <View style={styles.section}>
          <ThemedText type="h4" style={[styles.sectionTitle, { color: theme.textSecondary }]}>
            Language
          </ThemedText>
          <View style={[styles.card, { backgroundColor: theme.backgroundDefault }]}>
            <View style={styles.languageOption}>
              <View style={styles.languageInfo}>
                <ThemedText type="body">English</ThemedText>
                <ThemedText style={[styles.subtitle, { color: theme.textSecondary }]}>
                  Use English throughout the app
                </ThemedText>
              </View>
              <Switch
                value={language === "en"}
                onValueChange={() => setLanguage("en")}
                trackColor={{ false: theme.border, true: theme.primary }}
                thumbColor={Platform.OS === "android" ? "#FFFFFF" : undefined}
              />
            </View>
            <View style={[styles.divider, { backgroundColor: theme.border }]} />
            <View style={styles.languageOption}>
              <View style={styles.languageInfo}>
                <ThemedText type="body">Hindi</ThemedText>
                <ThemedText style={[styles.subtitle, { color: theme.textSecondary }]}>
                  Use Hindi throughout the app
                </ThemedText>
              </View>
              <Switch
                value={language === "hi"}
                onValueChange={() => setLanguage("hi")}
                trackColor={{ false: theme.border, true: theme.primary }}
                thumbColor={Platform.OS === "android" ? "#FFFFFF" : undefined}
              />
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <ThemedText type="h4" style={[styles.sectionTitle, { color: theme.textSecondary }]}>
            Sync Settings
          </ThemedText>
          <View style={[styles.card, { backgroundColor: theme.backgroundDefault }]}>
            <View style={styles.syncStatus}>
              <View style={styles.syncInfo}>
                <View style={styles.syncHeader}>
                  <Feather name="check-circle" size={20} color={theme.success} />
                  <ThemedText type="body" style={styles.syncText}>
                    Synced
                  </ThemedText>
                </View>
                <ThemedText style={[styles.subtitle, { color: theme.textSecondary }]}>
                  Last synced: Just now
                </ThemedText>
              </View>
            </View>
            <View style={[styles.divider, { backgroundColor: theme.border }]} />
            <View style={styles.languageOption}>
              <View style={styles.languageInfo}>
                <ThemedText type="body">Auto Sync</ThemedText>
                <ThemedText style={[styles.subtitle, { color: theme.textSecondary }]}>
                  Automatically sync data when online
                </ThemedText>
              </View>
              <Switch
                value={autoSync}
                onValueChange={setAutoSync}
                trackColor={{ false: theme.border, true: theme.primary }}
                thumbColor={Platform.OS === "android" ? "#FFFFFF" : undefined}
              />
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <ThemedText type="h4" style={[styles.sectionTitle, { color: theme.textSecondary }]}>
            Preferences
          </ThemedText>
          <View style={[styles.card, { backgroundColor: theme.backgroundDefault }]}>
            <View style={styles.languageOption}>
              <View style={styles.languageInfo}>
                <ThemedText type="body">Sound Effects</ThemedText>
                <ThemedText style={[styles.subtitle, { color: theme.textSecondary }]}>
                  Play sounds for actions
                </ThemedText>
              </View>
              <Switch
                value={soundEnabled}
                onValueChange={setSoundEnabled}
                trackColor={{ false: theme.border, true: theme.primary }}
                thumbColor={Platform.OS === "android" ? "#FFFFFF" : undefined}
              />
            </View>
            <View style={[styles.divider, { backgroundColor: theme.border }]} />
            <View style={styles.languageOption}>
              <View style={styles.languageInfo}>
                <ThemedText type="body">Haptic Feedback</ThemedText>
                <ThemedText style={[styles.subtitle, { color: theme.textSecondary }]}>
                  Vibration for button presses
                </ThemedText>
              </View>
              <Switch
                value={hapticEnabled}
                onValueChange={setHapticEnabled}
                trackColor={{ false: theme.border, true: theme.primary }}
                thumbColor={Platform.OS === "android" ? "#FFFFFF" : undefined}
              />
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <ThemedText type="h4" style={[styles.sectionTitle, { color: theme.textSecondary }]}>
            Data Management
          </ThemedText>
          <View style={[styles.card, { backgroundColor: theme.backgroundDefault }]}>
            <ListItem
              icon="download"
              title="Export Data"
              subtitle="Download sales & inventory as CSV"
              onPress={handleExportData}
              iconColor={theme.primary}
            />
            <ListItem
              icon="trash-2"
              title="Clear Cache"
              subtitle="Remove temporary files"
              onPress={handleClearCache}
              danger
            />
          </View>
        </View>

        <View style={styles.section}>
          <ThemedText type="h4" style={[styles.sectionTitle, { color: theme.textSecondary }]}>
            About
          </ThemedText>
          <View style={[styles.card, { backgroundColor: theme.backgroundDefault }]}>
            <View style={styles.aboutItem}>
              <ThemedText type="body">App Version</ThemedText>
              <ThemedText style={{ color: theme.textSecondary }}>1.0.0</ThemedText>
            </View>
            <View style={[styles.divider, { backgroundColor: theme.border }]} />
            <View style={styles.aboutItem}>
              <ThemedText type="body">Build</ThemedText>
              <ThemedText style={{ color: theme.textSecondary }}>2024.12.1</ThemedText>
            </View>
          </View>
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
  section: {
    marginBottom: Spacing.xl,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: "600",
    textTransform: "uppercase",
    letterSpacing: 0.5,
    marginBottom: Spacing.sm,
    marginLeft: Spacing.xs,
  },
  card: {
    borderRadius: BorderRadius.md,
    overflow: "hidden",
  },
  languageOption: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: Spacing.lg,
  },
  languageInfo: {
    flex: 1,
  },
  subtitle: {
    fontSize: 13,
    marginTop: 2,
  },
  divider: {
    height: 1,
    marginHorizontal: Spacing.lg,
  },
  syncStatus: {
    padding: Spacing.lg,
  },
  syncInfo: {},
  syncHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
  },
  syncText: {
    fontWeight: "500",
  },
  aboutItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: Spacing.lg,
  },
});
