import React from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Platform,
  StyleSheet,
  Button,
} from "react-native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { Ionicons } from "@expo/vector-icons";
import AddScreen from "./addScreen";
import { useAuth } from "../../../shared/AuthContext";
import Home from "./Home";
import DefaultHeader from "../../components/DefaultHeader";
import { useSafeAreaInsets } from "react-native-safe-area-context";

function ProfileScreen() {
  const { logout } = useAuth();
  return (
    <View style={styles.screen}>
      <Text style={styles.text}>Profile</Text>
      <Button onPress={logout} title="logout" />
    </View>
  );
}

const Tab = createBottomTabNavigator();

export default function MainTabs() {
  const insets = useSafeAreaInsets();
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarShowLabel: false,
        tabBarHideOnKeyboard: true,
        tabBarStyle: {
          backgroundColor: "#141416",
          borderTopColor: "#242731",
          height: Platform.select({
            ios: 86 + insets.bottom,
            android: 70 + insets.bottom,
          }),
          paddingBottom: Math.max(12, insets.bottom),
          paddingTop: 10,
        },
        tabBarActiveTintColor: "#a6adff",
        tabBarInactiveTintColor: "#7f8795",
        tabBarIcon: ({ color, size, focused }) => {
          let icon = "home-outline";
          if (route.name === "Home") icon = focused ? "home" : "home-outline";
          if (route.name === "Profile")
            icon = focused ? "person" : "person-outline";
          return route.name === "Add" ? null : (
            <Ionicons name={icon as any} size={size} color={color} />
          );
        },
      })}
    >
      <Tab.Screen
        name="Home"
        component={Home}
        options={{ headerShown: true }}
      />

      <Tab.Screen
        name="Add"
        component={AddScreen}
        options={{
          tabBarButton: (props) => <AddTabButton {...props} />,
        }}
      />

      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
}

function AddTabButton({ accessibilityState, onPress }: any) {
  const focused = accessibilityState?.selected;
  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.9}
      style={styles.addBtnWrap}
      accessibilityRole="button"
      accessibilityLabel="Add"
    >
      <View
        style={[styles.addBtn, focused && { transform: [{ scale: 1.06 }] }]}
      >
        <Ionicons name="add" size={28} color="white" />
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#0b0b0c",
    alignItems: "center",
    justifyContent: "center",
  },
  text: { color: "white" },
  addBtnWrap: {
    top: -24,
    justifyContent: "center",
    alignItems: "center",
  },
  addBtn: {
    width: 62,
    height: 62,
    borderRadius: 31,
    backgroundColor: "#4f46e5",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#4f46e5",
    shadowOpacity: 0.5,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 6 },
    elevation: 6,
  },
});
