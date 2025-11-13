import { useNavigation } from "@react-navigation/native";
import { useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  View,
  TextInput,
  Text,
  TouchableOpacity,
  ActivityIndicator,
  Pressable,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useAuth } from "../../shared/AuthContext";

export default function Login() {
  const nav = useNavigation();
  const { login } = useAuth();

  const [credentials, setCredentials] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [errors, setErrors] = useState({ email: "", password: "", form: "" });
  const [isPasswordShown, setIsPasswordShown] = useState<boolean>(false);

  const isEmail = (v: string) => /^\S+@\S+\.\S+$/.test(v.trim());

  const handleLogin = async () => {
    setErrors({ email: "", password: "", form: "" });

    const creds = credentials.trim();
    const pwd = password;

    if (!creds) {
      setErrors((e) => ({ ...e, email: "Enter email or username" }));
      return;
    }
    if (!pwd) {
      setErrors((e) => ({ ...e, password: "Enter your password" }));
      return;
    }

    try {
      setIsLoading(true);

      const res = await login(
        isEmail(creds)
          ? { email: creds, password: pwd }
          : { username: creds, password: pwd }
      );

      if (!res.ok) {
        setErrors((e) => ({ ...e, form: res.msg ?? "Login failed" }));
      }
    } catch (err: any) {
      setErrors((e) => ({
        ...e,
        form: err?.message ?? "Something went wrong",
      }));
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateNewAccount = () => {
    nav.getParent()?.navigate("auth", { screen: "create-account" } as never);
  };

  const handleForgotPassword = () => {
    nav.getParent()?.navigate("auth", { screen: "forgot-password" } as never);
  };

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        behavior={Platform.select({ ios: "padding", android: undefined })}
        style={styles.container}
      >
        <View style={styles.card}>
          <Text style={styles.title} accessibilityRole="header">
            Welcome back
          </Text>
          <Text style={styles.subtitle}>Sign in to continue</Text>

          {/* Email/Username */}
          <View style={styles.field}>
            <Text style={styles.label}>Email/Username</Text>
            <TextInput
              value={credentials}
              onChangeText={setCredentials}
              autoCapitalize="none"
              placeholder="Email/Username"
              style={[styles.input, errors.email ? styles.inputError : null]}
              returnKeyType="next"
              onSubmitEditing={() => {}}
            />
            {!!errors.email && <Text style={styles.error}>{errors.email}</Text>}
          </View>

          {/* Password */}
          <View style={styles.field}>
            <Text style={styles.label}>Password</Text>
            <View style={styles.passwordRow}>
              <TextInput
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!isPasswordShown}
                textContentType="password"
                placeholder="Password"
                style={[
                  styles.input,
                  styles.passwordInput,
                  errors.password ? styles.inputError : null,
                ]}
                accessible
                accessibilityLabel="Password"
                returnKeyType="done"
                onSubmitEditing={handleLogin}
                autoCapitalize="none"
              />
              <Pressable
                onPress={() => setIsPasswordShown(!isPasswordShown)}
                style={styles.eye}
                accessibilityRole="button"
                accessibilityLabel={
                  isPasswordShown ? "Hide password" : "Show password"
                }
              >
                <Text style={styles.eyeText}>
                  {isPasswordShown ? "Hide" : "Show"}
                </Text>
              </Pressable>
            </View>
            {!!errors.password && (
              <Text style={styles.error}>{errors.password}</Text>
            )}
          </View>

          {!!errors.form && (
            <Text style={[styles.error, { marginTop: 4 }]}>{errors.form}</Text>
          )}

          {/* Sign In */}
          <TouchableOpacity
            onPress={handleLogin}
            disabled={isLoading}
            style={[styles.button, isLoading && styles.buttonDisabled]}
            accessibilityRole="button"
          >
            {isLoading ? (
              <ActivityIndicator />
            ) : (
              <Text style={styles.buttonText}>Sign In</Text>
            )}
          </TouchableOpacity>

          {/* Forgot password */}
          <TouchableOpacity
            onPress={handleForgotPassword}
            disabled={isLoading}
            style={styles.linkBtn}
          >
            <Text style={styles.linkText}>Forgot password?</Text>
          </TouchableOpacity>

          {/* Divider */}
          <View style={styles.dividerRow}>
            <View style={styles.divider} />
            <Text style={styles.dividerText}>or</Text>
            <View style={styles.divider} />
          </View>

          {/* Footer */}
          <View style={styles.footer}>
            <Text style={styles.footerText}>
              Don’t have an account?{" "}
              <Text style={styles.footerLink} onPress={handleCreateNewAccount}>
                Sign up
              </Text>
            </Text>
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#0b0b0c" },
  container: { flex: 1, padding: 20, justifyContent: "center" },
  card: {
    backgroundColor: "#141416",
    borderRadius: 20,
    padding: 20,
    gap: 14,
  },
  title: {
    fontSize: 28,
    color: "white",
    fontWeight: "700",
    alignSelf: "center",
  },
  subtitle: { fontSize: 14, color: "#b9bcc4" },
  field: { gap: 6 },
  label: { color: "#cfd3dc", fontSize: 13 },
  input: {
    backgroundColor: "#1b1d21",
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: Platform.select({ ios: 14, android: 10 }),
    color: "white",
    borderWidth: 1,
    borderColor: "#2a2e35",
  },
  inputError: { borderColor: "#ff5a5f" },
  error: { color: "#ff5a5f", fontSize: 12 },
  passwordRow: { position: "relative", justifyContent: "center" },
  passwordInput: { paddingRight: 64 },
  eye: {
    position: "absolute",
    right: 10,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  eyeText: { color: "#cfd3dc", fontSize: 12 },
  button: {
    backgroundColor: "#4f46e5",
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: "center",
    marginTop: 6,
  },
  buttonDisabled: { opacity: 0.7 },
  buttonText: { color: "white", fontWeight: "700" },
  linkBtn: { alignSelf: "center", paddingVertical: 8 },
  linkText: { color: "#a6adff" },
  dividerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginTop: 4,
  },
  divider: { flex: 1, height: 1, backgroundColor: "#242731" },
  dividerText: { color: "#7f8795" },
  socialRow: { gap: 10 },
  socialButton: {
    backgroundColor: "#1b1d21",
    borderColor: "#2a2e35",
    borderWidth: 1,
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: "center",
  },
  socialText: { color: "white", fontWeight: "600" },
  footer: { alignItems: "center", marginTop: 16 },
  footerText: { color: "#9aa1ac" },
  footerLink: { color: "#a6adff", fontWeight: "600" },
});
