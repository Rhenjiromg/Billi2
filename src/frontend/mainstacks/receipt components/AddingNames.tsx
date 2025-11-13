import { useState } from "react";
import {
  Alert,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

interface addingNameProps {
  nameList: string[];
  handleAddName: (s: string) => void;
  handleDeleteName: (s: string) => void;
  onNext: () => void;
}
const AddingName = ({
  nameList,
  handleAddName,
  handleDeleteName,
  onNext,
}: addingNameProps) => {
  const [typedName, setTypedName] = useState("");

  const add = () => {
    handleAddName(typedName);
    setTypedName("");
  };
  const confirmDelete = (name: string) => {
    Alert.alert("Remove diner?", `Delete “${name}”?`, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: () => handleDeleteName(name),
      },
    ]);
  };

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <View style={styles.container}>
          <Text style={styles.title}>Who are the diners?</Text>

          <View style={styles.inputRow}>
            <TextInput
              style={styles.input}
              placeholder="John Doe"
              placeholderTextColor="#9AA3AF"
              onChangeText={setTypedName}
              value={typedName}
              returnKeyType="done"
              onSubmitEditing={add}
            />
            <TouchableOpacity
              accessibilityRole="button"
              accessibilityLabel="Add diner"
              onPress={add}
              style={styles.addButton}
              activeOpacity={0.8}
            >
              <Text style={styles.addButtonText}>Add</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.listCard}>
            {nameList.length === 0 ? (
              <Text style={styles.emptyText}>Add diners to get started.</Text>
            ) : (
              <FlatList
                data={nameList}
                keyExtractor={(name) => `${name}`}
                ItemSeparatorComponent={() => <View style={styles.separator} />}
                contentContainerStyle={{ paddingVertical: 4 }}
                keyboardShouldPersistTaps="handled"
                renderItem={({ item: name }) => (
                  <View style={styles.listItem}>
                    <Text style={styles.listItemText}>{name}</Text>

                    {/* Delete by button only */}
                    <TouchableOpacity
                      onPress={() =>
                        Alert.alert("Remove diner?", `Delete “${name}”?`, [
                          { text: "Cancel", style: "cancel" },
                          {
                            text: "Delete",
                            style: "destructive",
                            onPress: () => handleDeleteName(name),
                          },
                        ])
                      }
                      accessibilityLabel={`Remove ${name}`}
                      hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                      style={styles.inlineDelete}
                    >
                      <Text style={styles.inlineDeleteText}>×</Text>
                    </TouchableOpacity>
                  </View>
                )}
              />
            )}
          </View>
        </View>

        {/* Floating Next button */}
        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel="Next"
          onPress={onNext}
          style={styles.fab}
          activeOpacity={0.9}
        >
          <Text style={styles.fabText}>Next</Text>
        </TouchableOpacity>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#0B1220" },
  container: { flex: 1, paddingHorizontal: 20, paddingTop: 12, gap: 16 },
  title: {
    fontSize: 22,
    fontWeight: "700",
    color: "#E5E7EB",
    letterSpacing: 0.2,
  },
  inputRow: { flexDirection: "row", gap: 10, alignItems: "center" },
  input: {
    flex: 1,
    height: 48,
    paddingHorizontal: 14,
    borderRadius: 12,
    backgroundColor: "#111827",
    color: "#F3F4F6",
    borderWidth: 1,
    borderColor: "#1F2937",
  },
  addButton: {
    height: 48,
    paddingHorizontal: 18,
    borderRadius: 12,
    backgroundColor: "#5B8CFF",
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOpacity: 0.25,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
  addButtonText: { fontSize: 16, fontWeight: "700", color: "#0B1220" },
  listCard: {
    flex: 1,
    backgroundColor: "#0E172A",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#1F2A44",
    padding: 12,
  },
  emptyText: { color: "#9AA3AF", textAlign: "center", paddingVertical: 16 },
  listItem: {
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderRadius: 12,
    backgroundColor: "#111B30",
    flexDirection: "row",
    alignItems: "center",
  },
  listItemText: { color: "#E5E7EB", fontSize: 16, flex: 1 },
  inlineDelete: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#EF4444",
    alignItems: "center",
    justifyContent: "center",
  },
  inlineDeleteText: {
    color: "#EF4444",
    fontSize: 18,
    fontWeight: "700",
    lineHeight: 18,
  },
  separator: { height: 10 },

  swipeDelete: {
    width: 96,
    marginVertical: 4,
    borderRadius: 12,
    backgroundColor: "#EF4444",
    justifyContent: "center",
    alignItems: "center",
  },
  swipeDeleteText: {
    color: "#FFF",
    fontWeight: "800",
    fontSize: 14,
    textTransform: "uppercase",
  },

  fab: {
    position: "absolute",
    right: 20,
    bottom: 20,
    height: 54,
    paddingHorizontal: 22,
    borderRadius: 27,
    backgroundColor: "#22C55E",
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOpacity: 0.28,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 6 },
    elevation: 6,
  },
  fabText: {
    color: "#06210F",
    fontWeight: "800",
    fontSize: 16,
    letterSpacing: 0.3,
    textTransform: "uppercase",
  },
});

export default AddingName;
