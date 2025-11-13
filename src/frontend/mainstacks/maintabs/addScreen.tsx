import React, { useCallback, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  Alert,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import { useNavigation } from "@react-navigation/native";
import { newReceipt } from "../../../backend/receipt/receipt";
import { getUserId } from "../../../backend/backendValue";
import { ReceiptParseResponse } from "../../../shared/ReceiptTypes";

export default function AddScreen() {
  const nav = useNavigation<any>();
  const [asset, setAsset] = useState<{
    uri: string;
    name: string;
    type: string;
  } | null>(null);
  const [busy, setBusy] = useState(false);

  const requestCamera = useCallback(async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== "granted") {
      Alert.alert(
        "Permission needed",
        "Camera permission is required to take a photo."
      );
      return false;
    }
    return true;
  }, []);

  const requestLibrary = useCallback(async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") {
      Alert.alert(
        "Permission needed",
        "Photo library permission is required to choose a photo."
      );
      return false;
    }
    return true;
  }, []);

  const handleTakePhoto = async () => {
    if (!(await requestCamera())) return;
    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.85,
      exif: false,
      allowsEditing: false,
    });
    if (!result.canceled) {
      const a = result.assets[0];
      const name =
        a.fileName || a.uri.split("/").pop() || `photo_${Date.now()}.jpg`;
      const type =
        a.type === "image" ? a.mimeType || inferMime(name) : "image/jpeg";
      setAsset({ uri: a.uri, name, type });
    }
  };

  const handleChoosePhoto = async () => {
    if (!(await requestLibrary())) return;
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.9,
    });
    if (!result.canceled) {
      const a = result.assets[0];
      const name =
        a.fileName || a.uri.split("/").pop() || `image_${Date.now()}.jpg`;
      const type =
        a.type === "image" ? a.mimeType || inferMime(name) : "image/jpeg";
      setAsset({ uri: a.uri, name, type });
    }
  };

  const handleRetake = () => setAsset(null);

  const handleNext = async () => {
    if (!asset) return;
    const userid = await getUserId();
    if (!userid) {
      Alert.alert("Not signed in", "User ID is missing. Please sign in again.");
      return;
    }

    try {
      setBusy(true);
      const data: ReceiptParseResponse = await newReceipt({
        userid,
        receipt: asset,
      });

      nav.navigate("NewReceipt", { receipt: data });
    } catch (e: any) {
      Alert.alert(
        "Error",
        e?.response?.data?.message || e?.message || "Upload failed"
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <View style={styles.container}>
      {!asset ? (
        <View style={styles.pickCard}>
          <Text style={styles.title}>Add a receipt</Text>
          <Text style={styles.subtitle}>
            Take a picture or choose one from your library
          </Text>

          <TouchableOpacity style={styles.btnPrimary} onPress={handleTakePhoto}>
            <Text style={styles.btnText}>Take a picture</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.btnSecondary}
            onPress={handleChoosePhoto}
          >
            <Text style={styles.btnTextSecondary}>Choose from library</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <View style={styles.previewCard}>
          <Image
            source={{ uri: asset.uri }}
            style={styles.preview}
            resizeMode="contain"
          />
          <View style={styles.row}>
            <TouchableOpacity
              style={styles.btnGhost}
              onPress={handleRetake}
              disabled={busy}
            >
              <Text style={styles.btnGhostText}>Retake</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.btnPrimary, busy && { opacity: 0.7 }]}
              onPress={handleNext}
              disabled={busy}
            >
              {busy ? (
                <ActivityIndicator />
              ) : (
                <Text style={styles.btnText}>Next</Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      )}
    </View>
  );
}

function inferMime(name: string) {
  const lower = name.toLowerCase();
  if (lower.endsWith(".png")) return "image/png";
  if (lower.endsWith(".webp")) return "image/webp";
  if (lower.endsWith(".heic")) return "image/heic";
  if (lower.endsWith(".jpg") || lower.endsWith(".jpeg")) return "image/jpeg";
  return "image/jpeg";
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#0b0b0c", padding: 20 },
  pickCard: {
    backgroundColor: "#141416",
    borderRadius: 20,
    padding: 20,
    gap: 14,
    alignItems: "center",
    justifyContent: "center",
    flex: 1,
  },
  previewCard: {
    backgroundColor: "#141416",
    borderRadius: 20,
    padding: 16,
    gap: 14,
    alignItems: "stretch",
    justifyContent: "center",
    flex: 1,
  },
  title: { fontSize: 22, color: "white", fontWeight: "700" },
  subtitle: { color: "#b9bcc4" },
  btnPrimary: {
    backgroundColor: "#4f46e5",
    paddingVertical: 14,
    paddingHorizontal: 18,
    borderRadius: 14,
    alignItems: "center",
    alignSelf: "stretch",
    marginTop: 8,
  },
  btnText: { color: "white", fontWeight: "700" },
  btnSecondary: {
    backgroundColor: "#1b1d21",
    borderColor: "#2a2e35",
    borderWidth: 1,
    paddingVertical: 12,
    paddingHorizontal: 18,
    borderRadius: 12,
    alignItems: "center",
    alignSelf: "stretch",
  },
  btnTextSecondary: { color: "white", fontWeight: "600" },
  preview: {
    width: "100%",
    height: "75%",
    borderRadius: 12,
    backgroundColor: "#0b0b0c",
  },
  row: { flexDirection: "row", gap: 12, justifyContent: "space-between" },
  btnGhost: {
    backgroundColor: "#1b1d21",
    borderColor: "#2a2e35",
    borderWidth: 1,
    paddingVertical: 12,
    paddingHorizontal: 18,
    borderRadius: 12,
    alignItems: "center",
    flex: 1,
  },
  btnGhostText: { color: "#cfd3dc", fontWeight: "600" },
});
