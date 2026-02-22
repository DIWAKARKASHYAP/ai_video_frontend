import React from "react";
import { View, StyleSheet } from "react-native";
import HomeScreen from "./HomeScreen";
import BottomNavbar from "../components/BottomNavbar";

export default function MainLayout() {
  return (
    <View style={styles.container}>
      <HomeScreen />
      <BottomNavbar />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
