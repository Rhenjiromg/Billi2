import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  SafeAreaView,
  View,
  Text,
  TouchableOpacity,
  FlatList,
  RefreshControl,
  StyleSheet,
} from "react-native";
import { useNavigation, useRoute } from "@react-navigation/native";
import type { RouteProp } from "@react-navigation/native";
import { getReceiptById } from "../../backend/receipt/receipt";
import { MainStackParamList } from "./MainStacks";

type ReceiptRouteProp = RouteProp<MainStackParamList, "ReceiptDetails">;

export default function ReceiptDetails() {
  const navigation = useNavigation<any>();
  const route = useRoute<ReceiptRouteProp>();

  const receiptId = route.params?.id;
  const [tab, setTab] = useState<"receipt" | "perperson">("receipt");
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<{
    id: string;
    result: any;
    perperson: Record<string, any>;
  } | null>(null);

  const fmt$ = useMemo(
    () =>
      new Intl.NumberFormat(undefined, {
        style: "currency",
        currency: "USD",
        maximumFractionDigits: 2,
      }),
    []
  );
  const fmtCurrency = (n?: number) => fmt$.format(Number(n ?? 0));

  const hasPerPerson =
    !!data && data.perperson && Object.keys(data.perperson).length > 0;

  const load = useCallback(async () => {
    if (!receiptId) return;
    setLoading(true);
    setError(null);
    try {
      const resp = await getReceiptById(receiptId);
      setData(resp);
    } catch (e: any) {
      setError(e?.message ?? "Failed to load");
    } finally {
      setLoading(false);
    }
  }, [receiptId]);

  useEffect(() => {
    load();
  }, [load]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await load();
    } finally {
      setRefreshing(false);
    }
  }, [load]);
  const goToAssignPeople = useCallback(() => {
    if (!data) return;
    navigation.navigate("NewReceipt", { receipt: data });
  }, [navigation, data]);

  if (loading && !data) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.center}>
          <ActivityIndicator />
          <Text style={styles.subtle}>Loading receipt…</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (error && !data) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.center}>
          <Text style={styles.error}>{error}</Text>
          <TouchableOpacity style={styles.retryBtn} onPress={load}>
            <Text style={styles.retryText}>Try again</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.container}>
        {/* Tabs */}
        <View style={styles.tabs}>
          <TouchableOpacity
            style={[styles.tabBtn, tab === "receipt" && styles.tabBtnActive]}
            onPress={() => setTab("receipt")}
          >
            <Text
              style={[
                styles.tabText,
                tab === "receipt" && styles.tabTextActive,
              ]}
            >
              Receipt
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.tabBtn, tab === "perperson" && styles.tabBtnActive]}
            onPress={() => setTab("perperson")}
          >
            <Text
              style={[
                styles.tabText,
                tab === "perperson" && styles.tabTextActive,
              ]}
            >
              {hasPerPerson ? "Per-person" : "Per-person (add people)"}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Content */}
        {tab === "receipt" ? (
          <FlatList
            data={data ? data.result?.items ?? [] : []}
            keyExtractor={(_, idx) => `line-${idx}`}
            refreshControl={
              <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
            }
            ListHeaderComponent={
              data ? (
                <View style={styles.card}>
                  <Text style={styles.title}>
                    {data.result?.merchant ?? "Receipt"}
                  </Text>
                  <View style={styles.summaryRow}>
                    <View style={styles.summaryCol}>
                      <Text style={styles.summaryLabel}>Receipt Total</Text>
                      <Text style={styles.summaryValue}>
                        {fmtCurrency(
                          data.result?.check?.receiptTotal ?? data.result?.total
                        )}
                      </Text>
                    </View>
                    <View style={styles.summaryCol}>
                      <Text style={styles.summaryLabel}>Computed</Text>
                      <Text style={styles.summaryValue}>
                        {fmtCurrency(data.result?.check?.computedTotal ?? 0)}
                      </Text>
                    </View>
                  </View>
                </View>
              ) : null
            }
            ItemSeparatorComponent={() => <View style={{ height: 10 }} />}
            renderItem={({ item }) => (
              <View style={styles.itemRow}>
                <Text style={styles.itemName} numberOfLines={1}>
                  {item?.qty ? `${item.qty}× ` : ""}
                  {item?.name ?? "Item"}
                </Text>
                <Text style={styles.itemAmount}>
                  {fmtCurrency(item?.lineTotal ?? item?.price)}
                </Text>
              </View>
            )}
            ListEmptyComponent={
              <View style={styles.center}>
                <Text style={styles.subtle}>No items found.</Text>
              </View>
            }
            contentContainerStyle={{ paddingBottom: 48 }}
          />
        ) : hasPerPerson ? (
          <FlatList
            data={Object.entries(data!.perperson)}
            keyExtractor={([name], idx) => `${name}-${idx}`}
            refreshControl={
              <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
            }
            contentContainerStyle={{ paddingVertical: 8 }}
            ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
            renderItem={({ item: [person, p] }: any) => (
              <View style={styles.personCard}>
                <View style={styles.personHeader}>
                  <Text style={styles.personName}>
                    {person === "_unassigned" ? "Unassigned" : person}
                  </Text>
                  <Text style={styles.personTotal}>
                    {fmtCurrency(p?.totalOwed ?? 0)}
                  </Text>
                </View>

                <View style={styles.breakdownRow}>
                  <View style={styles.breakdownChip}>
                    <Text style={styles.breakdownLabel}>Items</Text>
                    <Text style={styles.breakdownValue}>
                      {fmtCurrency(p?.preTaxSubtotal ?? 0)}
                    </Text>
                  </View>
                  <View style={styles.breakdownChip}>
                    <Text style={styles.breakdownLabel}>Tax</Text>
                    <Text style={styles.breakdownValue}>
                      {fmtCurrency(p?.taxShare ?? 0)}
                    </Text>
                  </View>
                  <View style={styles.breakdownChip}>
                    <Text style={styles.breakdownLabel}>Tip</Text>
                    <Text style={styles.breakdownValue}>
                      {fmtCurrency(p?.tipShare ?? 0)}
                    </Text>
                  </View>
                  <View style={styles.breakdownChip}>
                    <Text style={styles.breakdownLabel}>Misc</Text>
                    <Text style={styles.breakdownValue}>
                      {fmtCurrency(p?.miscShare ?? 0)}
                    </Text>
                  </View>
                </View>

                <View style={styles.itemsBlock}>
                  <Text style={styles.itemsHeader}>Items</Text>
                  {Array.isArray(p?.items) && p.items.length > 0 ? (
                    <View style={styles.itemsWrap}>
                      {p.items.map((it: any, i: number) => (
                        <View
                          key={`${it?.name ?? "item"}-${i}`}
                          style={styles.itemPillWrap}
                        >
                          <View style={styles.itemPill}>
                            <Text style={styles.itemPillText} numberOfLines={1}>
                              {it?.qty ? `${it.qty}× ` : ""}
                              {it?.name ?? "Item"}
                            </Text>
                            <Text style={styles.itemPillAmount}>
                              {fmtCurrency(it?.lineTotal ?? 0)}
                            </Text>
                          </View>
                        </View>
                      ))}
                    </View>
                  ) : (
                    <Text style={styles.subtle}>No items for this person.</Text>
                  )}
                </View>
              </View>
            )}
            ListFooterComponent={<View style={{ height: 72 }} />}
          />
        ) : (
          <View style={[styles.center, { padding: 24 }]}>
            <Text
              style={[styles.subtle, { textAlign: "center", marginBottom: 12 }]}
            >
              No per-person breakdown yet. Assign people to items to see the
              split.
            </Text>
            <TouchableOpacity
              style={styles.primaryBtn}
              onPress={goToAssignPeople}
            >
              <Text style={styles.primaryBtnText}>Assign people to items</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#0B1220" },
  container: {
    flex: 1,
    backgroundColor: "#0B1220",
    paddingHorizontal: 16,
    paddingTop: 30,
  },

  center: {
    flex: 1,
    backgroundColor: "#0B1220",
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
    gap: 12,
  },

  subtle: { color: "#9AA3AF" },
  error: { color: "#FCA5A5", textAlign: "center", marginBottom: 12 },
  title: { color: "#E5E7EB", fontSize: 16, fontWeight: "700" },

  card: {
    backgroundColor: "#0E172A",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#1F2A44",
    paddingVertical: 12,
    paddingHorizontal: 16,
  },

  tabs: {
    flexDirection: "row",
    backgroundColor: "#0E172A",
    borderRadius: 12,
    padding: 4,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#1F2A44",
  },
  tabBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: "center",
  },
  tabBtnActive: {
    backgroundColor: "#111827",
    borderRadius: 8,
  },
  tabText: { fontWeight: "600", color: "#9AA3AF" },
  tabTextActive: { color: "#E5E7EB" },

  summaryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 12,
    marginTop: 6,
  },
  summaryCol: { flex: 1 },
  summaryLabel: { color: "#9AA3AF", marginBottom: 2 },
  summaryValue: { color: "#E5E7EB", fontSize: 16, fontWeight: "700" },

  itemRow: {
    backgroundColor: "#0E172A",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#1F2A44",
    paddingVertical: 12,
    paddingHorizontal: 16,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  itemName: { flex: 1, marginRight: 10, fontWeight: "600", color: "#E5E7EB" },
  itemAmount: { fontWeight: "700", color: "#E5E7EB" },

  personCard: {
    backgroundColor: "#0E172A",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#1F2A44",
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  personHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  personName: { fontSize: 16, fontWeight: "700", color: "#E5E7EB" },
  personTotal: { fontSize: 16, fontWeight: "800", color: "#E5E7EB" },

  breakdownRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginTop: 10,
  },
  breakdownChip: {
    paddingVertical: 6,
    paddingHorizontal: 8,
    borderRadius: 999,
    backgroundColor: "#111827",
    borderWidth: 1,
    borderColor: "#1F2A44",
  },
  breakdownLabel: { fontSize: 12, color: "#9AA3AF" },
  breakdownValue: { fontWeight: "700", color: "#E5E7EB" },

  itemsBlock: { marginTop: 12 },
  itemsHeader: { fontWeight: "700", marginBottom: 6, color: "#E5E7EB" },
  itemsWrap: { flexDirection: "row", flexWrap: "wrap", marginTop: 4 },
  itemPillWrap: { marginRight: 8, marginBottom: 8 },
  itemPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 999,
    backgroundColor: "#111827",
    borderWidth: 1,
    borderColor: "#1F2A44",
  },
  itemPillText: { maxWidth: 180, color: "#E5E7EB" },
  itemPillAmount: { fontWeight: "700", color: "#E5E7EB" },

  retryBtn: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: "#111827",
    borderWidth: 1,
    borderColor: "#1F2A44",
  },
  retryText: { color: "#E5E7EB", fontWeight: "700" },

  primaryBtn: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    backgroundColor: "#111827",
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#1F2A44",
  },
  primaryBtnText: { color: "#E5E7EB", fontWeight: "700" },
});
