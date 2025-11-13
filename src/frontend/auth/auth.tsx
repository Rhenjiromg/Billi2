import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import Login from "./login";
import CreateAccount from "./newaccount";

const Stack = createNativeStackNavigator();
export default function AuthHandler() {
  return (
    <Stack.Navigator
      initialRouteName="login"
      screenOptions={{ headerShown: false }}
    >
      <Stack.Screen name="login" component={Login} />
      <Stack.Screen name="create-account" component={CreateAccount} />
    </Stack.Navigator>
  );
}
