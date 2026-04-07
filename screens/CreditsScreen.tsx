import React, { useState, useEffect, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  RefreshControl,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Icon } from "react-native-paper";
import {
  initConnection,
  endConnection,
  fetchProducts,
  requestPurchase,
  purchaseUpdatedListener,
  purchaseErrorListener,
  finishTransaction,
  ErrorCode,
  type Purchase,
  type PurchaseError,
  type Product,
} from "react-native-iap";
import { BACKEND_URL } from "../GLOBAL";

const PRODUCT_SKUS = [
  "credits_10",
  "credits_50",
  "credits_100",
  "credits_500",
];

const PLAN_META: Record<
  string,
  { credits: number; label: string; badge?: string; color: string; accent: string; icon: string; fallbackPrice: string }
> = {
  credits_10: {
    credits: 10,
    label: "Starter",
    color: "#E3F2FD",
    accent: "#2196F3",
    icon: "lightning-bolt",
    fallbackPrice: "₹49",
  },
  credits_50: {
    credits: 50,
    label: "Popular",
    badge: "BEST VALUE",
    color: "#E8F5E9",
    accent: "#4CAF50",
    icon: "fire",
    fallbackPrice: "₹199",
  },
  credits_100: {
    credits: 100,
    label: "Pro",
    color: "#FFF3E0",
    accent: "#FF9800",
    icon: "rocket-launch",
    fallbackPrice: "₹349",
  },
  credits_500: {
    credits: 500,
    label: "Ultra",
    color: "#F3E5F5",
    accent: "#9C27B0",
    icon: "diamond-stone",
    fallbackPrice: "₹1,499",
  },
};

export default function CreditsScreen() {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [buying, setBuying] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [products, setProducts] = useState<Product[]>([]);
  const [iapReady, setIapReady] = useState(false);

  const loadUser = useCallback(async () => {
    try {
      const stored = await AsyncStorage.getItem("user");
      if (stored) setUser(JSON.parse(stored));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadUser();
  }, [loadUser]);

  // IAP setup
  useEffect(() => {
    let purchaseSub: any;
    let errorSub: any;

    const setup = async () => {
      try {
        await initConnection();
        setIapReady(true);

        const items = await fetchProducts({ skus: PRODUCT_SKUS, type: "in-app" });
        setProducts((items ?? []) as Product[]);
      } catch (err) {
        console.warn("IAP init error:", err);
      }

      purchaseSub = purchaseUpdatedListener(async (purchase: Purchase) => {
        if (!purchase.purchaseToken) return;

        try {
          const stored = await AsyncStorage.getItem("user");
          const currentUser = stored ? JSON.parse(stored) : null;
          if (!currentUser?._id) throw new Error("No user");

          const res = await fetch(`${BACKEND_URL}/api/verify-purchase`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              userId: currentUser._id,
              productId: purchase.productId,
              purchaseToken: purchase.purchaseToken,
              orderId: purchase.transactionId,
            }),
          });

          const data = await res.json();

          if (data.success) {
            const updatedUser = { ...currentUser, credits: data.data.credits };
            await AsyncStorage.setItem("user", JSON.stringify(updatedUser));
            setUser(updatedUser);

            const meta = PLAN_META[purchase.productId];
            Alert.alert(
              "Purchase Successful",
              `${meta?.credits ?? ""} credits added! You now have ${data.data.credits} credits.`,
            );
          } else {
            Alert.alert("Error", data.message || "Verification failed");
          }

          await finishTransaction({ purchase, isConsumable: true });
        } catch (err: any) {
          console.error("Purchase processing error:", err);
          Alert.alert("Error", "Failed to process purchase. Contact support if charged.");
        } finally {
          setBuying(null);
        }
      });

      errorSub = purchaseErrorListener((error: PurchaseError) => {
        if (error.code !== ErrorCode.UserCancelled) {
          Alert.alert("Purchase Error", error.message || "Something went wrong");
        }
        setBuying(null);
      });
    };

    setup();

    return () => {
      purchaseSub?.remove();
      errorSub?.remove();
      endConnection();
    };
  }, []);

  const handleBuy = async (productId: string) => {
    if (!user?._id) {
      Alert.alert("Error", "Please log in first");
      return;
    }

    if (!iapReady) {
      Alert.alert("Please wait", "Google Play Billing is still connecting.");
      return;
    }

    const existsInStore = products.some((p) => p.id === productId);
    if (!existsInStore) {
      Alert.alert(
        "Product not available",
        "This item is not currently available in Google Play for this account/build.",
      );
      return;
    }

    setBuying(productId);

    try {
      await requestPurchase({
        request: {
          android: { skus: [productId] },
          ios: { sku: productId },
        },
        type: "in-app",
      });
    } catch (err: any) {
      console.log("Purchase init error:", err);
      if (err.code !== ErrorCode.UserCancelled) {
        Alert.alert(
          "Error",
          err?.message || "Could not initiate purchase",
        );
      }
      setBuying(null);
    }
  };

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    loadUser();
  }, [loadUser]);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#4CAF50" />
      </View>
    );
  }

  const orderedSkus = PRODUCT_SKUS;

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {/* Balance */}
        <View style={styles.balanceCard}>
          <Text style={styles.balanceLabel}>Your Balance</Text>
          <View style={styles.balanceRow}>
            <Icon source="star-circle" size={36} color="#FFD600" />
            <Text style={styles.balanceValue}>{user?.credits ?? 0}</Text>
            <Text style={styles.balanceUnit}>credits</Text>
          </View>
          <Text style={styles.balanceSub}>
            Each credit lets you generate one AI video
          </Text>
        </View>

        {/* Plans */}
        <Text style={styles.heading}>Buy Credits</Text>

        {orderedSkus.map((sku) => {
          const meta = PLAN_META[sku];
          const product = products.find((p) => p.id === sku);
          const displayPrice = product?.displayPrice ?? meta.fallbackPrice;
          const isBuying = buying === sku;

          return (
            <TouchableOpacity
              key={sku}
              style={[styles.planCard, { backgroundColor: meta.color }]}
              activeOpacity={0.8}
              onPress={() => handleBuy(sku)}
              disabled={!!buying}
            >
              {meta.badge && (
                <View style={[styles.badge, { backgroundColor: meta.accent }]}>
                  <Text style={styles.badgeText}>{meta.badge}</Text>
                </View>
              )}

              <View style={styles.planLeft}>
                <View
                  style={[styles.iconCircle, { backgroundColor: meta.accent + "22" }]}
                >
                  <Icon source={meta.icon} size={24} color={meta.accent} />
                </View>
                <View style={styles.planInfo}>
                  <Text style={styles.planLabel}>{meta.label}</Text>
                  <Text style={styles.planCredits}>{meta.credits} credits</Text>
                </View>
              </View>

              <View style={[styles.buyBtn, { backgroundColor: meta.accent }]}>
                {isBuying ? (
                  <ActivityIndicator size="small" color="#fff" />
                ) : (
                  <Text style={styles.buyText}>{displayPrice}</Text>
                )}
              </View>
            </TouchableOpacity>
          );
        })}

        {/* Info */}
        <View style={styles.infoCard}>
          <Icon source="shield-check-outline" size={20} color="#4CAF50" />
          <Text style={styles.infoText}>
            Payments are processed securely through Google Play. Credits never
            expire and are tied to your account.
          </Text>
        </View>

        {!iapReady && (
          <View style={styles.infoCard}>
            <Icon source="information-outline" size={20} color="#FF9800" />
            <Text style={styles.infoText}>
              Google Play Billing is connecting. If prices don't appear, check
              your internet connection and try again.
            </Text>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#fff" },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  scroll: { padding: 20, paddingBottom: 40 },

  balanceCard: {
    backgroundColor: "#111",
    borderRadius: 20,
    padding: 24,
    marginBottom: 28,
  },
  balanceLabel: {
    color: "#999",
    fontSize: 14,
    marginBottom: 8,
  },
  balanceRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 8,
  },
  balanceValue: {
    color: "#fff",
    fontSize: 40,
    fontWeight: "800",
  },
  balanceUnit: {
    color: "#aaa",
    fontSize: 18,
    marginTop: 8,
  },
  balanceSub: {
    color: "#777",
    fontSize: 13,
    marginTop: 4,
  },

  heading: {
    fontSize: 20,
    fontWeight: "700",
    color: "#111",
    marginBottom: 16,
  },

  planCard: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    overflow: "hidden",
  },
  planLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    flex: 1,
  },
  iconCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
  },
  planInfo: { flex: 1 },
  planLabel: {
    fontSize: 16,
    fontWeight: "700",
    color: "#111",
  },
  planCredits: {
    fontSize: 13,
    color: "#555",
    marginTop: 2,
  },

  badge: {
    position: "absolute",
    top: 0,
    right: 0,
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderBottomLeftRadius: 10,
  },
  badgeText: {
    color: "#fff",
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 0.5,
  },

  buyBtn: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 12,
    minWidth: 80,
    alignItems: "center",
  },
  buyText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 15,
  },

  infoCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: "#f7f7f7",
    borderRadius: 12,
    padding: 14,
    marginTop: 8,
  },
  infoText: {
    color: "#777",
    fontSize: 13,
    flex: 1,
    lineHeight: 18,
  },
});
