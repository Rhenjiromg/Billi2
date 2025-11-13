import React, { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { getMyReceipt } from "../../../backend/receipt/receipt";
import { MainStackParamList } from "../MainStacks";
import { verifyMe } from "../../../backend/auth/auth";
import { ReceiptSummary } from "../../../shared/ReceiptTypes";

export default function Home() {
  const [items, setItems] = useState<ReceiptSummary[]>([]);
  const [loadingInitial, setLoadingInitial] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const navigation =
    useNavigation<NativeStackNavigationProp<MainStackParamList>>();

  const fetchAll = useCallback(async (mode: "initial" | "refresh") => {
    try {
      setError(null);
      if (mode === "initial") setLoadingInitial(true);
      else setRefreshing(true);

      const { receipts } = await getMyReceipt();
      setItems(receipts);
    } catch (e: any) {
      setError(e?.message || "Failed to load receipts.");
    } finally {
      setLoadingInitial(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchAll("initial");
  }, [fetchAll]);

  const onRefresh = useCallback(() => {
    if (refreshing) return;
    fetchAll("refresh");
  }, [fetchAll, refreshing]);

  useEffect(() => {
    verifyMe();
  }, []);

  const keyExtractor = useCallback(
    (r: ReceiptSummary, idx: number) => r.id ?? String(idx),
    []
  );

  const renderItem = useCallback(
    ({ item }: { item: ReceiptSummary }) => {
      const created = item.createdAt
        ? new Date(item.createdAt).toLocaleString()
        : "—";
      const total =
        typeof item.total === "number"
          ? `$${item.total.toFixed(2)}`
          : item.total ?? "—";

      const onPress = () =>
        navigation.navigate("ReceiptDetails", { id: item.id });

      return (
        <TouchableOpacity
          onPress={onPress}
          activeOpacity={0.8}
          style={styles.card}
        >
          <View style={{ flex: 1 }}>
            <Text style={styles.title}>{item.store ?? "Receipt"}</Text>
            <Text style={styles.meta}>{created}</Text>
          </View>
          <Text style={styles.amount}>{total}</Text>
        </TouchableOpacity>
      );
    },
    [navigation]
  );

  if (loadingInitial && items.length === 0) {
    return (
      <View style={styles.center}>
        <ActivityIndicator />
        <Text style={styles.subtle}>Loading receipts…</Text>
      </View>
    );
  }

  if (error && items.length === 0) {
    return (
      <View style={styles.center}>
        <Text
          style={{ color: "#FCA5A5", fontWeight: "600", textAlign: "center" }}
        >
          {error}
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={items}
        keyExtractor={keyExtractor}
        renderItem={renderItem}
        contentContainerStyle={{ padding: 16 }}
        ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={
          !loadingInitial ? (
            <Text
              style={[
                styles.subtle,
                { textAlign: "center", paddingVertical: 8 },
              ]}
            >
              No receipts yet.
            </Text>
          ) : null
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#0B1220" },
  center: {
    flex: 1,
    backgroundColor: "#0B1220",
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
    gap: 12,
  },
  subtle: { color: "#9AA3AF" },
  card: {
    backgroundColor: "#0E172A",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#1F2A44",
    paddingVertical: 12,
    paddingHorizontal: 16,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  title: { color: "#E5E7EB", fontSize: 16, fontWeight: "700" },
  meta: { color: "#9AA3AF", fontSize: 12, marginTop: 2 },
  amount: { color: "#E5E7EB", fontSize: 16, fontWeight: "800" },
});
