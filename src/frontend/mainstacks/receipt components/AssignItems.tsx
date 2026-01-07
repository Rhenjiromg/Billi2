import { useMemo, useState } from "react";
import { AssignItemsProps, ReceiptItem } from "../../../shared/ReceiptTypes";
import { commitAssign } from "@backendreceipt/receipt";
import {
  Alert,
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function AssignItems({
  names,
  items,
  onCancel,
  onSubmit,
  id,
}: AssignItemsProps) {
  const [working, setWorking] = useState<ReceiptItem[]>(() =>
    items.map((it) => ({
      ...it,
      assignedTo: Array.isArray(it.assignedTo) ? [...it.assignedTo] : [],
    }))
  );

  const [idx, setIdx] = useState(0);
  const total = working.length;
  const current = working[idx];

  const canGoPrev = idx > 0;
  const isLast = idx === total - 1;

  const currentHasAssignee = (current?.assignedTo?.length ?? 0) > 0;
  const allItemsHaveAssignee = useMemo(
    () => working.every((it) => (it.assignedTo?.length ?? 0) > 0),
    [working]
  );

  const [isLoading, setIsLoading] = useState<boolean>(false);

  const styles = assignStyles;
  const toggleAssign = (name: string) => {
    setWorking((prev) => {
      const next = [...prev];
      const item = { ...next[idx] };
      const set = new Set(item.assignedTo ?? []);
      if (set.has(name)) set.delete(name);
      else set.add(name);
      item.assignedTo = Array.from(set);
      next[idx] = item;
      return next;
    });
  };
  const assignItems = async () => {
    console.log("assigning");
    if (isLoading) return;
    if (!allItemsHaveAssignee) {
      Alert.alert(
        "Finish assignments",
        "Every item must have at least one person."
      );
      return;
    }

    const normalized = working.map((it) => ({
      ...it,
      assignedTo:
        it.assignedTo && it.assignedTo.length > 0 ? it.assignedTo : null,
    }));

    try {
      setIsLoading(true);
      await commitAssign(id, normalized);
      onSubmit?.(normalized);
    } catch (e: any) {
      Alert.alert("Failed to submit", e?.message ?? String(e));
    } finally {
      setIsLoading(false);
    }
  };

  const goNext = () => {
    if (!currentHasAssignee) {
      Alert.alert("Select at least one person", "Each item needs an assignee.");
      return;
    }
    if (!isLast) setIdx((i) => i + 1);
  };

  if (!current) {
    return (
      <SafeAreaView style={styles.safe}>
        <View
          style={[
            styles.container,
            { justifyContent: "center", alignItems: "center" },
          ]}
        >
          <Text style={styles.title}>No items to assign</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.container}>
        {/* Progress / Header */}
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <Text style={styles.title}>Assign Items</Text>
        </View>

        {/* Item card */}
        <View style={styles.card}>
          <Text style={styles.itemName} numberOfLines={2}>
            {current.name}
          </Text>
          <View style={{ flexDirection: "row", gap: 12, marginTop: 6 }}>
            <Text style={styles.itemMeta}>${current.price.toFixed(2)}</Text>
          </View>
        </View>

        {/* People chips */}
        <Text style={[styles.sectionLabel, { marginTop: 6, marginBottom: 8 }]}>
          Assign to
        </Text>
        <FlatList
          data={names}
          keyExtractor={(n, i) => `${n}-${i}`}
          numColumns={2}
          columnWrapperStyle={{ gap: 10 }}
          contentContainerStyle={{ paddingBottom: 16 }}
          renderItem={({ item: n }) => {
            const active = current.assignedTo?.includes(n);
            return (
              <TouchableOpacity
                onPress={() => toggleAssign(n)}
                activeOpacity={0.9}
                style={[styles.chip, active && styles.chipActive]}
              >
                <Text
                  style={[styles.chipText, active && styles.chipTextActive]}
                >
                  {n}
                </Text>
              </TouchableOpacity>
            );
          }}
        />

        {/* Bottom bar */}
        <View style={styles.bottomBar}>
          <TouchableOpacity
            onPress={onCancel}
            style={[styles.barBtn, { backgroundColor: "#374151" }]}
            activeOpacity={0.9}
          >
            <Text style={[styles.barBtnText, { color: "#E5E7EB" }]}>
              Cancel
            </Text>
          </TouchableOpacity>

          {isLast ? (
            <TouchableOpacity
              onPress={() => assignItems()}
              style={[
                styles.barBtn,
                !allItemsHaveAssignee && styles.barBtnDisabled,
              ]}
              activeOpacity={0.9}
              disabled={!allItemsHaveAssignee || isLoading}
            >
              <Text style={styles.barBtnText}>Submit</Text>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity
              onPress={goNext}
              style={[
                styles.barBtn,
                !currentHasAssignee && styles.barBtnDisabled,
              ]}
              activeOpacity={0.9}
              disabled={!currentHasAssignee}
            >
              <Text style={styles.barBtnText}>Next</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Nav previous (top-right small link) */}
        <View style={styles.inlineNav}>
          <TouchableOpacity
            onPress={() => canGoPrev && setIdx((i) => Math.max(0, i - 1))}
            disabled={!canGoPrev}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <Text
              style={[styles.inlineNavText, !canGoPrev && { opacity: 0.4 }]}
            >
              ◀ Prev
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}

const assignStyles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#0B1220" },
  container: { flex: 1, paddingHorizontal: 20, paddingTop: 12, gap: 12 },
  title: {
    fontSize: 22,
    fontWeight: "700",
    color: "#E5E7EB",
    letterSpacing: 0.2,
  },
  progressText: { color: "#9AA3AF", fontSize: 14, fontWeight: "600" },

  card: {
    backgroundColor: "#0E172A",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#1F2A44",
    padding: 14,
  },
  itemName: { color: "#E5E7EB", fontSize: 18, fontWeight: "700" },
  itemMeta: { color: "#9AA3AF", fontSize: 12 },

  sectionLabel: { color: "#9AA3AF", fontWeight: "600", fontSize: 12 },

  chip: {
    flex: 1,
    marginBottom: 10,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#1F2A44",
    backgroundColor: "#111B30",
    alignItems: "center",
    justifyContent: "center",
  },
  chipActive: {
    backgroundColor: "#22C55E",
    borderColor: "#22C55E",
  },
  chipText: { color: "#E5E7EB", fontWeight: "700" },
  chipTextActive: { color: "#06210F" },

  bottomBar: {
    flexDirection: "row",
    gap: 12,
    paddingTop: 4,
  },
  barBtn: {
    flex: 1,
    height: 48,
    borderRadius: 12,
    backgroundColor: "#5B8CFF",
    alignItems: "center",
    justifyContent: "center",
  },
  barBtnDisabled: { opacity: 0.5 },
  barBtnText: { color: "#0B1220", fontWeight: "800", fontSize: 16 },

  inlineNav: {
    position: "absolute",
    right: 20,
    top: 12,
  },
  inlineNavText: { color: "#9AA3AF", fontWeight: "700" },
});
