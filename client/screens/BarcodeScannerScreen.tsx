import React, { useState, useEffect, useCallback, useMemo } from "react";
import { View, StyleSheet, Pressable, Platform, Linking } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useNavigation, useRoute } from "@react-navigation/native";
import { Feather } from "@expo/vector-icons";
import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { Button } from "@/components/Button";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius } from "@/constants/theme";

// Dynamically import camera only on native platforms
const getCameraImports = () => {
  if (Platform.OS === "web") return null;
  try {
    const expoCamera = require("expo-camera");
    return {
      CameraView: expoCamera.CameraView,
      useCameraPermissions: expoCamera.useCameraPermissions,
    };
  } catch (e) {
    return null;
  }
};

export default function BarcodeScannerScreen() {
  const { theme } = useTheme();
  const navigation = useNavigation<any>();
  const route = useRoute();
  const insets = useSafeAreaInsets();

  const cameraImports = useMemo(() => getCameraImports(), []);
  const [permission, setPermission] = useState<any>(null);
  const [permissionLoaded, setPermissionLoaded] = useState(false);
  const [scanned, setScanned] = useState(false);
  const [flashOn, setFlashOn] = useState(false);

  const onScan = route.params as { onScan?: (barcode: string) => void } | undefined;

  // Load permissions on native platforms only
  useEffect(() => {
    if (Platform.OS === "web" || !cameraImports) {
      setPermissionLoaded(true);
      return;
    }

    const loadPermissions = async () => {
      try {
        const [perm, req] = cameraImports.useCameraPermissions();
        setPermission({ permission: perm, request: req });
      } catch (error) {
        console.error("Failed to load camera permissions:", error);
      }
      setPermissionLoaded(true);
    };

    loadPermissions();
  }, [cameraImports]);

  const requestPermission = async () => {
    if (Platform.OS === "web" || !cameraImports || !permission) return;
    try {
      const result = await permission.request();
      setPermission({ ...permission, permission: result });
    } catch (error) {
      console.error("Failed to request camera permission:", error);
    }
  };

  const handleBarCodeScanned = useCallback(
    (result: any) => {
      if (scanned) return;
      setScanned(true);

      const barcode = result.data;
      if (onScan?.onScan) {
        onScan.onScan(barcode);
      }

      navigation.goBack();
    },
    [scanned, onScan, navigation]
  );

  const handleScanAgain = () => {
    setScanned(false);
  };

  const handleOpenSettings = async () => {
    if (Platform.OS !== "web") {
      try {
        await Linking.openSettings();
      } catch (error) {
        // Settings not supported
      }
    }
  };

  // Web platform - not supported
  if (Platform.OS === "web") {
    return (
      <ThemedView style={styles.container}>
        <View style={styles.permissionContainer}>
          <View style={[styles.iconCircle, { backgroundColor: theme.infoLight }]}>
            <Feather name="smartphone" size={48} color={theme.info} />
          </View>
          <ThemedText type="h3" style={styles.permissionTitle}>
            Use Expo Go
          </ThemedText>
          <ThemedText style={[styles.permissionText, { color: theme.textSecondary }]}>
            Barcode scanning works best on your mobile device. Open this app in Expo Go to scan barcodes.
          </ThemedText>
          <Button onPress={() => navigation.goBack()} style={styles.permissionButton}>
            Go Back
          </Button>
        </View>
      </ThemedView>
    );
  }

  // Camera not available
  if (!cameraImports) {
    return (
      <ThemedView style={styles.container}>
        <View style={styles.permissionContainer}>
          <View style={[styles.iconCircle, { backgroundColor: theme.errorLight }]}>
            <Feather name="alert-circle" size={48} color={theme.error} />
          </View>
          <ThemedText type="h3" style={styles.permissionTitle}>
            Camera Not Available
          </ThemedText>
          <ThemedText style={[styles.permissionText, { color: theme.textSecondary }]}>
            Barcode scanning is not available on this device.
          </ThemedText>
          <Button onPress={() => navigation.goBack()} style={styles.permissionButton}>
            Go Back
          </Button>
        </View>
      </ThemedView>
    );
  }

  // Still loading permissions
  if (!permissionLoaded || !permission) {
    return (
      <ThemedView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ThemedText>Loading camera...</ThemedText>
        </View>
      </ThemedView>
    );
  }

  const perm = permission.permission;

  // No permission granted
  if (!perm || !perm.granted) {
    if (perm?.status === "denied" && !perm?.canAskAgain) {
      return (
        <ThemedView style={styles.container}>
          <View style={styles.permissionContainer}>
            <View style={[styles.iconCircle, { backgroundColor: theme.warningLight }]}>
              <Feather name="camera-off" size={48} color={theme.warning} />
            </View>
            <ThemedText type="h3" style={styles.permissionTitle}>
              Camera Access Required
            </ThemedText>
            <ThemedText style={[styles.permissionText, { color: theme.textSecondary }]}>
              Please enable camera access in your device settings to scan barcodes
            </ThemedText>
            {Platform.OS !== "web" ? (
              <Button onPress={handleOpenSettings} style={styles.permissionButton}>
                Open Settings
              </Button>
            ) : null}
          </View>
        </ThemedView>
      );
    }

    return (
      <ThemedView style={styles.container}>
        <View style={styles.permissionContainer}>
          <View style={[styles.iconCircle, { backgroundColor: theme.primaryLight }]}>
            <Feather name="camera" size={48} color={theme.primary} />
          </View>
          <ThemedText type="h3" style={styles.permissionTitle}>
            Camera Permission
          </ThemedText>
          <ThemedText style={[styles.permissionText, { color: theme.textSecondary }]}>
            We need camera access to scan product barcodes
          </ThemedText>
          <Button onPress={requestPermission} style={styles.permissionButton}>
            Enable Camera
          </Button>
        </View>
      </ThemedView>
    );
  }

  // Render camera view
  const CameraView = cameraImports.CameraView;

  return (
    <View style={styles.cameraContainer}>
      <CameraView
        style={StyleSheet.absoluteFillObject}
        facing="back"
        enableTorch={flashOn}
        barcodeScannerSettings={{
          barcodeTypes: ["ean13", "ean8", "upc_a", "upc_e", "code128", "code39", "qr"],
        }}
        onBarcodeScanned={scanned ? undefined : handleBarCodeScanned}
      />

      <View style={[styles.overlay, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
        <View style={styles.topBar}>
          <Pressable
            style={[styles.iconButton, { backgroundColor: "rgba(0,0,0,0.5)" }]}
            onPress={() => navigation.goBack()}
          >
            <Feather name="x" size={24} color="#FFFFFF" />
          </Pressable>
          <ThemedText style={styles.title}>Scan Barcode</ThemedText>
          <Pressable
            style={[styles.iconButton, { backgroundColor: flashOn ? theme.warning : "rgba(0,0,0,0.5)" }]}
            onPress={() => setFlashOn(!flashOn)}
          >
            <Feather name={flashOn ? "zap" : "zap-off"} size={24} color="#FFFFFF" />
          </Pressable>
        </View>

        <View style={styles.scanArea}>
          <View style={styles.scanFrame}>
            <View style={[styles.corner, styles.topLeft]} />
            <View style={[styles.corner, styles.topRight]} />
            <View style={[styles.corner, styles.bottomLeft]} />
            <View style={[styles.corner, styles.bottomRight]} />
          </View>
        </View>

        <View style={styles.bottomBar}>
          <ThemedText style={styles.instructions}>
            Position barcode within the frame
          </ThemedText>
          {scanned ? (
            <Button onPress={handleScanAgain} style={styles.scanAgainButton}>
              Scan Again
            </Button>
          ) : null}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  cameraContainer: {
    flex: 1,
    backgroundColor: "#000",
  },
  loadingContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  permissionContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: Spacing["2xl"],
  },
  iconCircle: {
    width: 96,
    height: 96,
    borderRadius: 48,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: Spacing.xl,
  },
  permissionTitle: {
    textAlign: "center",
    marginBottom: Spacing.sm,
  },
  permissionText: {
    textAlign: "center",
    fontSize: 14,
    maxWidth: 280,
    marginBottom: Spacing.xl,
  },
  permissionButton: {
    paddingHorizontal: Spacing["2xl"],
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: "space-between",
  },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: Spacing.lg,
  },
  iconButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "600",
  },
  scanArea: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  scanFrame: {
    width: 280,
    height: 200,
    position: "relative",
  },
  corner: {
    position: "absolute",
    width: 40,
    height: 40,
    borderColor: "#FFFFFF",
  },
  topLeft: {
    top: 0,
    left: 0,
    borderTopWidth: 3,
    borderLeftWidth: 3,
    borderTopLeftRadius: BorderRadius.sm,
  },
  topRight: {
    top: 0,
    right: 0,
    borderTopWidth: 3,
    borderRightWidth: 3,
    borderTopRightRadius: BorderRadius.sm,
  },
  bottomLeft: {
    bottom: 0,
    left: 0,
    borderBottomWidth: 3,
    borderLeftWidth: 3,
    borderBottomLeftRadius: BorderRadius.sm,
  },
  bottomRight: {
    bottom: 0,
    right: 0,
    borderBottomWidth: 3,
    borderRightWidth: 3,
    borderBottomRightRadius: BorderRadius.sm,
  },
  bottomBar: {
    alignItems: "center",
    padding: Spacing.xl,
  },
  instructions: {
    color: "#FFFFFF",
    fontSize: 14,
    marginBottom: Spacing.lg,
  },
  scanAgainButton: {
    paddingHorizontal: Spacing["2xl"],
  },
});
