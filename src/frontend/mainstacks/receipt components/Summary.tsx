import { useRoute } from "@react-navigation/native";
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { getPerPerson } from "../../../backend/receipt/receipt";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import type {
  PersonBreakdown,
  PersonItemLine,
  FinalScreenProps,
  PerPersonResponse,
} from "../../../shared/BreakdownTypes";

function FinalScreen({ receiptId, onDone }: FinalScreenProps) {
  const route = useRoute<any>();
  const rid = receiptId ?? route?.params?.receiptId ?? route?.params?.id;

  const [data, setData] = useState<PerPersonResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fmt$ = (n: number) => `$${(Number(n) || 0).toFixed(2)}`;

  const styles = finalStyles;

  const [expandedPeople, setExpandedPeople] = useState({});
  const MAX_VISIBLE_ITEMS = 6;

  const toggleExpanded = (person: any) =>
    setExpandedPeople((prev) => ({ ...prev, [person]: !prev[person] }));

  const load = useCallback(
    async (mode: "initial" | "refresh" = "initial") => {
      try {
        setError(null);
        mode === "initial" ? setLoading(true) : setRefreshing(true);
        if (!rid) throw new Error("Missing receipt id");
        const res = await getPerPerson(rid);
        setData(res);
      } catch (e: any) {
        setError(e?.message ?? "Failed to load breakdown.");
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [rid]
  );

  useEffect(() => {
    load("initial");
  }, [load]);

  const entries = useMemo(() => {
    if (!data?.perPerson) return [];

    const arr = Object.entries(data.perPerson);
    arr.sort((a, b) => {
      const [na, pa] = a;
      const [nb, pb] = b;
      const aUn = na === "_unassigned" ? 1 : 0;
      const bUn = nb === "_unassigned" ? 1 : 0;
      if (aUn !== bUn) return aUn - bUn;
      return pb.totalOwed - pa.totalOwed;
    });
    return arr;
  }, [data]);

  const statusText = useMemo(() => {
    const diff = data?.check?.difference ?? 0;
    if (Math.abs(diff) < 0.005) return { text: "Balanced", color: "#22C55E" };
    return {
      text: `Off by ${fmt$(Math.abs(diff))}`,
      color: "#F59E0B",
    };
  }, [data]);

  const onRefresh = useCallback(() => load("refresh"), [load]);

  if (loading && !data) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.center}>
          <ActivityIndicator />
          <Text style={styles.subtle}>Calculating split…</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (error && !data) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.center}>
          <Text style={styles.error}>{error}</Text>
          <TouchableOpacity
            style={styles.retryBtn}
            onPress={() => load("initial")}
          >
            <Text style={styles.retryText}>Try again</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.container}>
        {/* Top summary card */}
        <View style={styles.summaryCard}>
          <View
            style={{ flexDirection: "row", justifyContent: "space-between" }}
          >
            <Text style={styles.title}>Per-person Split</Text>
            <Text style={[styles.badge, { color: statusText.color }]}>
              {statusText.text}
            </Text>
          </View>

          <View style={styles.summaryRow}>
            <View style={styles.summaryCol}>
              <Text style={styles.summaryLabel}>Receipt Total</Text>
              <Text style={styles.summaryValue}>
                {fmt$(data?.check?.receiptTotal ?? 0)}
              </Text>
            </View>
            <View style={styles.summaryCol}>
              <Text style={styles.summaryLabel}>Computed</Text>
              <Text style={styles.summaryValue}>
                {fmt$(data?.check?.computedTotal ?? 0)}
              </Text>
            </View>
          </View>
        </View>

        {/* People list */}
        <FlatList
          data={entries}
          keyExtractor={([name], idx) => `${name}-${idx}`}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
          contentContainerStyle={{ paddingVertical: 8 }}
          ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
          renderItem={({ item: [person, p] }) => (
            <View style={styles.personCard}>
              <View style={styles.personHeader}>
                <Text style={styles.personName}>
                  {person === "_unassigned" ? "Unassigned" : person}
                </Text>
                <Text style={styles.personTotal}>{fmt$(p.totalOwed)}</Text>
              </View>

              <View style={styles.breakdownRow}>
                <View style={styles.breakdownChip}>
                  <Text style={styles.breakdownLabel}>Items</Text>
                  <Text style={styles.breakdownValue}>
                    {fmt$(p.preTaxSubtotal)}
                  </Text>
                </View>
                <View style={styles.breakdownChip}>
                  <Text style={styles.breakdownLabel}>Tax</Text>
                  <Text style={styles.breakdownValue}>{fmt$(p.taxShare)}</Text>
                </View>
                <View style={styles.breakdownChip}>
                  <Text style={styles.breakdownLabel}>Tip</Text>
                  <Text style={styles.breakdownValue}>{fmt$(p.tipShare)}</Text>
                </View>
                <View style={styles.breakdownChip}>
                  <Text style={styles.breakdownLabel}>Misc</Text>
                  <Text style={styles.breakdownValue}>{fmt$(p.miscShare)}</Text>
                </View>
              </View>

              {/* Items list */}
              {/* Items list */}
              <View style={styles.itemsBlock}>
                <Text style={styles.itemsHeader}>Items</Text>

                {p.items.length === 0 ? (
                  <Text style={styles.subtle}>No items for this person.</Text>
                ) : (
                  <>
                    <View style={styles.itemsWrap}>
                      {(expandedPeople[person]
                        ? p.items
                        : p.items.slice(0, MAX_VISIBLE_ITEMS)
                      ).map((it, i) => (
                        <View
                          key={`${it.name}-${i}`}
                          style={styles.itemPillWrap}
                        >
                          <View style={styles.itemPill}>
                            <Text style={styles.itemPillText} numberOfLines={1}>
                              {it.qty}× {it.name}
                            </Text>
                            <Text style={styles.itemPillAmount}>
                              {fmt$(it.lineTotal)}
                            </Text>
                          </View>
                        </View>
                      ))}
                    </View>

                    {p.items.length > MAX_VISIBLE_ITEMS && (
                      <TouchableOpacity
                        onPress={() => toggleExpanded(person)}
                        style={styles.itemsToggle}
                        activeOpacity={0.7}
                      >
                        <Text style={styles.itemsToggleText}>
                          {expandedPeople[person]
                            ? "Show less"
                            : `Show all (${p.items.length})`}
                        </Text>
                      </TouchableOpacity>
                    )}
                  </>
                )}
              </View>
            </View>
          )}
          ListFooterComponent={<View style={{ height: 72 }} />}
        />

        {/* Done button (bottom-right) */}
        <TouchableOpacity
          style={styles.fab}
          activeOpacity={0.9}
          onPress={onDone}
        >
          <Text style={styles.fabText}>Done</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const finalStyles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#0B1220" },
  container: { flex: 1, paddingHorizontal: 20, paddingTop: 12 },
  center: {
    flex: 1,
    backgroundColor: "#0B1220",
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
  },
  subtle: { color: "#9AA3AF" },
  error: { color: "#FCA5A5", fontWeight: "600", textAlign: "center" },
  retryBtn: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: "#374151",
  },
  retryText: { color: "#E5E7EB", fontWeight: "700" },

  title: {
    fontSize: 22,
    fontWeight: "700",
    color: "#E5E7EB",
    letterSpacing: 0.2,
  },
  badge: { fontWeight: "800" },

  summaryCard: {
    backgroundColor: "#0E172A",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#1F2A44",
    padding: 14,
    marginBottom: 12,
  },
  summaryRow: {
    flexDirection: "row",
    gap: 12,
    marginTop: 8,
  },
  summaryCol: {
    flex: 1,
    backgroundColor: "#111B30",
    borderWidth: 1,
    borderColor: "#1F2A44",
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 12,
  },
  summaryLabel: { color: "#9AA3AF", fontSize: 12, marginBottom: 2 },
  summaryValue: { color: "#E5E7EB", fontSize: 16, fontWeight: "800" },

  personCard: {
    backgroundColor: "#0E172A",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#1F2A44",
    padding: 14,
  },
  personHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  personName: { color: "#E5E7EB", fontSize: 16, fontWeight: "700" },
  personTotal: { color: "#E5E7EB", fontSize: 18, fontWeight: "800" },

  breakdownRow: { flexDirection: "row", gap: 8, marginBottom: 8 },
  breakdownChip: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 10,
    backgroundColor: "#111B30",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#1F2A44",
  },
  breakdownLabel: { color: "#9AA3AF", fontSize: 11 },
  breakdownValue: { color: "#E5E7EB", fontSize: 14, fontWeight: "700" },

  itemsBlock: {
    borderTopWidth: 1,
    borderTopColor: "#1F2A44",
    paddingTop: 8,
    gap: 6,
  },
  itemsHeader: { color: "#9AA3AF", fontSize: 12, fontWeight: "600" },
  itemPill: {
    minWidth: 120,
    paddingVertical: 8,
    paddingHorizontal: 10,
    backgroundColor: "#0B152B",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#1F2A44",
  },
  itemPillText: { color: "#E5E7EB", fontWeight: "700" },
  itemPillAmount: { color: "#9AA3AF", fontSize: 12, marginTop: 2 },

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
  itemsWrap: {
    flexDirection: "row",
    flexWrap: "wrap",

    marginTop: 4,
  },

  itemPillWrap: {
    marginRight: 8,
    marginBottom: 8,
  },

  itemsToggle: {
    alignSelf: "flex-start",
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 8,
    backgroundColor: "#00000008",
    marginTop: 4,
  },

  itemsToggleText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#333",
  },
});

export default FinalScreen;
