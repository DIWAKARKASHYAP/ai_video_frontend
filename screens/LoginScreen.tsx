import React from "react";
import { View, Text, StyleSheet, TouchableOpacity, Alert } from "react-native";
import { GoogleSignin, statusCodes } from "@react-native-google-signin/google-signin";
import AsyncStorage from "@react-native-async-storage/async-storage";

GoogleSignin.configure({
  webClientId: "263100516892-j6mm5734669hr83575jpenoin7jsjatu.apps.googleusercontent.com",
  offlineAccess: true,
});

export default function LoginScreen({ navigation }: any) {
  const signIn = async () => {
    try {
      await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });
      
      const response: any = await GoogleSignin.signIn();

      // ✅ Handle both old and new SDK response structures
      const user = response?.data?.user ?? response?.user;
      const idToken = response?.data?.idToken ?? response?.idToken;

      if (!user || !idToken) {
        Alert.alert("Login Failed", "Could not retrieve user info.");
        return;
      }

      const userData = {
        name: user.name,
        email: user.email,
        photo: user.photo,
        idToken: idToken,
      };

      console.log("✅ User Data:", userData);

      // 1️⃣ Store locally
      await AsyncStorage.setItem("user", JSON.stringify(userData));

      // 2️⃣ Send to backend (optional, skip if not ready)
      // await fetch("https://your-api.com/api/users/login", {
      //   method: "POST",
      //   headers: { "Content-Type": "application/json" },
      //   body: JSON.stringify(userData),
      // });

      // 3️⃣ Navigate
      navigation.replace("MainApp"); // ✅ must match Stack.Screen name in App.tsx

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