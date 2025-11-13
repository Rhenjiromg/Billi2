import { useNavigation } from "@react-navigation/native";
import React, { useState } from "react";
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
import { createAccount } from "../../backend/auth/auth";

import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";

export default function CreateAccount() {
  const nav = useNavigation();
  const { login } = useAuth();

  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isPasswordShown, setIsPasswordShown] = useState(false);

  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<{ [k: string]: string }>({
    name: "",
    username: "",
    phoneNumber: "",
    email: "",
    password: "",
    form: "",
  });

  const isEmail = (v: string) => /^\S+@\S+\.\S+$/.test(v.trim());

  const validate = () => {
    const next: any = {
      name: "",
      username: "",
      phoneNumber: "",
      email: "",
      password: "",
      form: "",
    };

    if (!name) next.name = "Enter your name";
    if (!username) next.username = "Choose a username";
    if (!phoneNumber) next.phoneNumber = "Enter your phone number";
    if (!email) next.email = "Enter your email";
    else if (!isEmail(email)) next.email = "Enter a valid email";
    if (!password) next.password = "Enter a password";
    else if (password.length <= 8)
      next.password = "Password must be > 8 characters";

    setErrors(next);

    const invalid =
      !username ||
      !email ||
      !password ||
      !name ||
      !phoneNumber ||
      password.length <= 8;
    return !invalid && Object.values(next).every((v) => !v);
  };

  const handleCreateAccount = async () => {
    setErrors({
      name: "",
      username: "",
      phoneNumber: "",
      email: "",
      password: "",
      form: "",
    });
    if (!validate()) return;

    try {
      setIsLoading(true);

      const payload = { name, username, phoneNumber, email, password };
      const res = await createAccount(payload);
      goToLogin();
    } catch (err: any) {
      const msg =
        err?.response?.data?.message ||
        err?.message ||
        "Unable to create account";
      setErrors((e) => ({ ...e, form: msg }));
    } finally {
      setIsLoading(false);
    }
  };

  const goToLogin = () => {
    nav.getParent()?.navigate("auth", { screen: "login" } as never);
  };

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAwareScrollView
        contentContainerStyle={{ padding: 20 }}
        enableOnAndroid
        extraScrollHeight={24}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.card}>
          <Text style={styles.title} accessibilityRole="header">
            Create account
          </Text>
          <Text style={styles.subtitle}>Join to continue</Text>

          {/* Name */}
          <View style={styles.field}>
            <Text style={styles.label}>Full Name</Text>
            <TextInput
              value={name}
              onChangeText={setName}
              placeholder="Jane Doe"
              style={[styles.input, errors.name ? styles.inputError : null]}
              returnKeyType="next"
            />
            {!!errors.name && <Text style={styles.error}>{errors.name}</Text>}
          </View>

          {/* Username */}
          <View style={styles.field}>
            <Text style={styles.label}>Username</Text>
            <TextInput
              value={username}
              onChangeText={setUsername}
              autoCapitalize="none"
              placeholder="jane_doe"
              style={[styles.input, errors.username ? styles.inputError : null]}
              returnKeyType="next"
            />
            {!!errors.username && (
              <Text style={styles.error}>{errors.username}</Text>
            )}
          </View>

          {/* Phone */}
          <View style={styles.field}>
            <Text style={styles.label}>Phone Number</Text>
            <TextInput
              value={phoneNumber}
              onChangeText={setPhoneNumber}
              keyboardType="phone-pad"
              placeholder="(555) 555-5555"
              style={[
                styles.input,
                errors.phoneNumber ? styles.inputError : null,
              ]}
              returnKeyType="next"
            />
            {!!errors.phoneNumber && (
              <Text style={styles.error}>{errors.phoneNumber}</Text>
            )}
          </View>

          {/* Email */}
          <View style={styles.field}>
            <Text style={styles.label}>Email</Text>
            <TextInput
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              keyboardType="email-address"
              placeholder="jane@example.com"
              style={[styles.input, errors.email ? styles.inputError : null]}
              returnKeyType="next"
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
                returnKeyType="done"
                onSubmitEditing={handleCreateAccount}
              />
              <Pressable
                onPress={() => setIsPasswordShown((s) => !s)}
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

          {/* Create Account */}
          <TouchableOpacity
            onPress={handleCreateAccount}
            disabled={
              isLoading ||
              !username ||
              !email ||
              !password ||
              !name ||
              !phoneNumber ||
              password.length <= 8
            }
            style={[
              styles.button,
              (isLoading ||
                !username ||
                !email ||
                !password ||
                !name ||
                !phoneNumber ||
                password.length <= 8) &&
                styles.buttonDisabled,
            ]}
            accessibilityRole="button"
          >
            {isLoading ? (
              <ActivityIndicator />
            ) : (
              <Text style={styles.buttonText}>Create account</Text>
            )}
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
              Already have an account?{" "}
              <Text style={styles.footerLink} onPress={goToLogin}>
                Sign in
              </Text>
            </Text>
          </View>
        </View>
      </KeyboardAwareScrollView>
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
  dividerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginTop: 4,
  },
  divider: { flex: 1, height: 1, backgroundColor: "#242731" },
  dividerText: { color: "#7f8795" },
  footer: { alignItems: "center", marginTop: 16 },
  footerText: { color: "#9aa1ac" },
  footerLink: { color: "#a6adff", fontWeight: "600" },
});
