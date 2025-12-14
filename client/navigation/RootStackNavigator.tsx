import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import MainTabNavigator from "@/navigation/MainTabNavigator";
import ProductFormScreen from "@/screens/ProductFormScreen";
import CustomerFormScreen from "@/screens/CustomerFormScreen";
import SettingsScreen from "@/screens/SettingsScreen";
import CustomersScreen from "@/screens/CustomersScreen";
import BarcodeScannerScreen from "@/screens/BarcodeScannerScreen";
import SaleDetailScreen from "@/screens/SaleDetailScreen";
import { useScreenOptions } from "@/hooks/useScreenOptions";

export type RootStackParamList = {
  Main: undefined;
  ProductForm: { productId?: string };
  CustomerForm: { customerId?: string };
  Customers: undefined;
  Settings: undefined;
  BarcodeScanner: undefined;
  SaleDetail: { saleId: string };
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function RootStackNavigator() {
  const screenOptions = useScreenOptions();

  return (
    <Stack.Navigator screenOptions={screenOptions}>
      <Stack.Screen
        name="Main"
        component={MainTabNavigator}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="ProductForm"
        component={ProductFormScreen}
        options={{
          presentation: "modal",
          headerTitle: "Product",
        }}
      />
      <Stack.Screen
        name="CustomerForm"
        component={CustomerFormScreen}
        options={{
          presentation: "modal",
          headerTitle: "Customer",
        }}
      />
      <Stack.Screen
        name="Customers"
        component={CustomersScreen}
        options={{
          headerTitle: "Customers",
        }}
      />
      <Stack.Screen
        name="Settings"
        component={SettingsScreen}
        options={{
          headerTitle: "Settings",
        }}
      />
      <Stack.Screen
        name="BarcodeScanner"
        component={BarcodeScannerScreen}
        options={{
          presentation: "fullScreenModal",
          headerShown: false,
        }}
      />
      <Stack.Screen
        name="SaleDetail"
        component={SaleDetailScreen}
        options={{
          presentation: "modal",
          headerTitle: "Invoice",
        }}
      />
    </Stack.Navigator>
  );
}
