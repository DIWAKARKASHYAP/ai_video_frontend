import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import BottomTabs from "./BottomNavbar";
import VideoDetailScreen from "../screens/VideoDetailScreen";

export type RootStackParamList = {
  Tabs: undefined;
  VideoDetail: {
    item: {
      id: string;
      title: string;
      subtitle: string;
      image: string;
    };
  };
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function AppNavigator() {
  return (
    <Stack.Navigator>
      {/* Tabs with navbar */}
      <Stack.Screen
        name="Tabs"
        component={BottomTabs}
        options={{ headerShown: false }}
      />

      {/* Full screen detail */}
      <Stack.Screen
        name="VideoDetail"
        component={VideoDetailScreen}
        options={{ title: "Generate Video" }}
      />
    </Stack.Navigator>
  );
}
