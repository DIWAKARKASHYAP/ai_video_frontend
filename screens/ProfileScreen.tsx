import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  Switch,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function ProfileScreen() {
  const [darkMode, setDarkMode] = useState(false);
  const [notifications, setNotifications] = useState(true);

  const user = {
    username: "dk_dev",
    email: "dk@email.com",
    credits: 12,
    totalVideos: 38,
    memberSince: "Jan 2026",
    plan: "Free",
  };

  const handleLogout = () => {
    Alert.alert("Logout", "Are you sure?", [
      { text: "Cancel", style: "cancel" },
      { text: "Logout", style: "destructive" },
    ]);
  };

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <Image
            source={{ uri: "https://i.pravatar.cc/150?img=12" }}
            style={styles.avatar}
          />
          <Text style={styles.username}>{user.username}</Text>
          <Text style={styles.email}>{user.email}</Text>
          <Text style={styles.plan}>{user.plan} Plan</Text>
        </View>

        {/* Credits */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Credits</Text>
          <Text style={styles.credits}>{user.credits} credits left</Text>

          <TouchableOpacity style={styles.primaryButton}>
            <Text style={styles.primaryText}>Buy More Credits</Text>
          </TouchableOpacity>
        </View>

        {/* Activity */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Activity</Text>
          <Text>Total Videos: {user.totalVideos}</Text>
          <Text>Member Since: {user.memberSince}</Text>
        </View>

        {/* Settings */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Settings</Text>

          <View style={styles.row}>
            <Text>Dark Mode</Text>
            <Switch value={darkMode} onValueChange={setDarkMode} />
          </View>

          <View style={styles.row}>
            <Text>Notifications</Text>
            <Switch value={notifications} onValueChange={setNotifications} />
          </View>

          <TouchableOpacity style={styles.link}>
            <Text>Edit Profile</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.link}>
            <Text>Change Password</Text>
          </TouchableOpacity>
        </View>

        {/* Logout */}
        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#fff" },
  container: { flex: 1, padding: 20 },

  header: {
    alignItems: "center",
    marginBottom: 24,
  },
  avatar: {
    width: 90,
    height: 90,
    borderRadius: 45,
    marginBottom: 10,
  },
  username: { fontSize: 20, fontWeight: "700" },
  email: { color: "#777" },
  plan: {
    marginTop: 6,
    backgroundColor: "#eee",
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 20,
    fontSize: 12,
  },

  card: {
    backgroundColor: "#f7f7f7",
    padding: 16,
    borderRadius: 14,
    marginBottom: 16,
  },

  sectionTitle: {
    fontWeight: "700",
    marginBottom: 8,
    fontSize: 16,
  },

  credits: {
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 10,
    color: "#4CAF50",
  },

  primaryButton: {
    backgroundColor: "#2196F3",
    paddingVertical: 10,
    borderRadius: 10,
    alignItems: "center",
  },

  primaryText: {
    color: "#fff",
    fontWeight: "600",
  },

  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginVertical: 8,
  },

  link: {
    paddingVertical: 6,
  },

  logoutButton: {
    marginTop: 10,
    backgroundColor: "#ff4d4d",
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
  },

  logoutText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 16,
  },
});