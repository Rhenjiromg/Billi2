import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import MainTabs from "./maintabs/MainTabs";
import NewReceiptScreen from "./Receipt";
import ReceiptDetails from "./ReceiptDetails";
import { ReceiptParseResponse } from "../../shared/ReceiptTypes";

export type MainStackParamList = {
  Tabs: undefined;
  NewReceipt: { receipt: ReceiptParseResponse | undefined };
  ReceiptDetails: { id: string };
};

const Stack = createNativeStackNavigator<MainStackParamList>();

export default function MainStacks() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Tabs" component={MainTabs} />
      <Stack.Screen name="NewReceipt" component={NewReceiptScreen} />
      <Stack.Screen name="ReceiptDetails" component={ReceiptDetails} />
    </Stack.Navigator>
  );
}
