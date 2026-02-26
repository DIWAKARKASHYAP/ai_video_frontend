import React from "react";
import { View, Text, StyleSheet, TouchableOpacity, Alert } from "react-native";
import { GoogleSignin, statusCodes } from "@react-native-google-signin/google-signin";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { BACKEND_URL } from "../GLOBAL";
GoogleSignin.configure({
  webClientId: "610345319981-653cpfaj3ma50ca5vi73jr32ssgts24h.apps.googleusercontent.com",
  offlineAccess: true,
});

export default function LoginScreen({ navigation }: any) {
const signIn = async () => {
  try {
    await GoogleSignin.hasPlayServices({
      showPlayServicesUpdateDialog: true,
    });

    const response: any = await GoogleSignin.signIn();

    // Handle both SDK structures
    const user = response?.data?.user ?? response?.user;
    const idToken = response?.data?.idToken ?? response?.idToken;

    if (!user || !idToken) {
      Alert.alert("Login Failed", "Could not retrieve user info.");
      return;
    }

    const googleUser = {
      name: user.name,
      email: user.email,
      photo: user.photo,
      idToken,
    };

    console.log("✅ Google User:", googleUser);

    // 🔥 Send to backend FIRST
    const res = await fetch(`${BACKEND_URL}/api/users`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(googleUser),
    });

    const result = await res.json();
    console.log("✅ Backend Response:", result);

    if (!res.ok || !result.success) {
      Alert.alert("Server Error", "Failed to login user.");
      return;
    }

    // ✅ Final user (backend is source of truth)
    const backendUser = {
      ...result.data,   // contains credits, plan, etc.
      idToken,          // optional if needed
    };

    // 🔥 Store ONLY backend user
    await AsyncStorage.setItem(
      "user",
      JSON.stringify(backendUser)
    );

    // Navigate
    navigation.replace("MainApp");

  } catch (error: any) {
    if (error.code === statusCodes.SIGN_IN_CANCELLED) {
      Alert.alert("Cancelled", "Sign in was cancelled.");
    } else if (error.code === statusCodes.IN_PROGRESS) {
      Alert.alert("In Progress", "Sign in already in progress.");
    } else if (error.code === statusCodes.PLAY_SERVICES_NOT_AVAILABLE) {
      Alert.alert("Error", "Google Play Services not available.");
    } else {
      Alert.alert("Login Failed", error.message || "Unknown error");
      console.error("Google Sign-In Error:", error);
    }
  }
};

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Welcome</Text>
      <TouchableOpacity style={styles.button} onPress={signIn}>
        <Text style={styles.buttonText}>Sign in with Google</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#fff",
  },
  title: {
    fontSize: 26,
    fontWeight: "bold",
    marginBottom: 40,
  },
  button: {
    backgroundColor: "#4285F4",
    paddingVertical: 14,
    paddingHorizontal: 25,
    borderRadius: 8,
  },
  buttonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
});