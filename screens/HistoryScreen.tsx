import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  Linking,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { BACKEND_URL } from "../GLOBAL";

type VideoRequest = {
  _id: string;
  user_id: string;
  target_video_id: string;
  image_url: string;
  kie_task_id: string;
  status: "pending" | "processing" | "completed" | "failed";
  output_video_url?: string | null;
  createdAt?: string;
  updatedAt?: string;
};

export default function HistoryScreen() {
  const [requests, setRequests] = useState<VideoRequest[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

const fetchHistory = async () => {
  try {
    setLoading(true);
    setError(null);

    const storedUser = await AsyncStorage.getItem("user");
    const parsedUser = storedUser ? JSON.parse(storedUser) : null;

    if (!parsedUser?.email) {
      setError("User not found. Please log in again.");
      setLoading(false);
      return;
    }

    const res = await fetch(
      `${BACKEND_URL}/api/users/${parsedUser.email}/video-requests`
    );

    if (!res.ok) {
      setError(`Failed to load history (status ${res.status})`);
      setLoading(false);
      return;
    }

    const data = await res.json();

    console.log("History Data:", data.data); // actual API response

    setRequests(data.data || []);

    console.log(data)
  } catch (e) {
    console.error("History fetch error:", e);
    setError("Failed to load history. Please try again.");
  } finally {
    setLoading(false);
  }
};






  useEffect(() => {
    fetchHistory();
  }, []);

  const handleOpenOutput = (url?: string | null) => {
    if (!url) return;
    Linking.openURL(url).catch((err) =>
      console.error("Failed to open output video:", err)
    );
  };

  const formatDate = (iso?: string) => {
    if (!iso) return "";
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return "";
    return d.toLocaleString();
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <Text style={styles.heading}>Your Generated Videos</Text>

      {loading && (
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#4CAF50" />
        </View>
      )}

      {!loading && error && (
        <View style={styles.center}>
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity style={styles.retryButton} onPress={fetchHistory}>
            <Text style={styles.retryText}>Retry</Text>
          </TouchableOpacity>
        </View>
      )}

      {!loading && !error && requests.length === 0 && (
        <View style={styles.center}>
          <Text style={styles.emptyText}>
            No video generation history yet.
          </Text>
        </View>
      )}

      {!loading &&
        !error &&
        requests.map((req) => (
          <View key={req._id} style={styles.card}>
            <View style={styles.row}>
              <Image source={{ uri: req.image_url }} style={styles.thumbnail} />
              <View style={styles.info}>
                <Text style={styles.statusLabel}>
                  Status: <Text style={styles.statusValue}>{req.status}</Text>
                </Text>
                {req.output_video_url && (
                  <TouchableOpacity
                    onPress={() => handleOpenOutput(req.output_video_url)}
                  >
                    <Text style={styles.linkText}>Open generated video</Text>
                  </TouchableOpacity>
                )}
                <Text style={styles.metaText}>
                  Requested: {formatDate(req.createdAt)}
                </Text>
              </View>
            </View>
          </View>
        ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 16,
    backgroundColor: "#fff",
  },
  heading: {
    fontSize: 20,
    fontWeight: "700",
    paddingHorizontal: 16,
    marginBottom: 12,
    color: "#111",
  },
  center: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 24,
  },
  errorText: {
    color: "#f44336",
    fontSize: 14,
    marginBottom: 8,
  },
  emptyText: {
    color: "#777",
    fontSize: 14,
  },
  retryButton: {
    marginTop: 4,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: "#4CAF50",
  },
  retryText: {
    color: "#fff",
    fontWeight: "600",
  },
  card: {
    marginHorizontal: 16,
    marginBottom: 12,
    padding: 10,
    borderRadius: 12,
    backgroundColor: "#fafafa",
    borderWidth: 1,
    borderColor: "#eee",
  },
  row: {
    flexDirection: "row",
  },
  thumbnail: {
    width: 80,
    height: 80,
    borderRadius: 8,
    backgroundColor: "#ddd",
  },
  info: {
    flex: 1,
    marginLeft: 12,
    justifyContent: "space-between",
  },
  statusLabel: {
    fontSize: 14,
    fontWeight: "600",
    marginBottom: 4,
  },
  statusValue: {
    textTransform: "capitalize",
  },
  linkText: {
    fontSize: 14,
    color: "#2196F3",
    fontWeight: "600",
    marginBottom: 4,
  },
  metaText: {
    fontSize: 12,
    color: "#999",
  },
});
