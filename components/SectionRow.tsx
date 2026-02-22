import React from "react";
import { View, Text, FlatList, StyleSheet } from "react-native";
import { useNavigation } from "@react-navigation/native";
import PromptCard from "./PromptCard";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RootStackParamList } from "./AppNavigator";

type Item = {
  _id: string;
  title: string;
  video_url: string;
  video_gif?: string;
  description: string;
  prompt: string;
  duration_seconds: number;
};

type Props = {
  title: string;
  items: Item[];
};

export default function SectionRow({ title, items }: Props) {
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>{title}</Text>

      <FlatList
        data={items}
        horizontal
        showsHorizontalScrollIndicator={false}
        keyExtractor={(item) => item._id}
        contentContainerStyle={{
          paddingLeft: 16,
          paddingRight: 8,
        }}
        renderItem={({ item }) => (
          <PromptCard
            title={item.title}
            subtitle={`${item.duration_seconds}s • ${item.description}`}
            image={item.video_gif || item.video_url}
            onPress={() =>
              navigation.navigate("VideoDetail", { item })
            }
          />
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 26,
  },
  heading: {
    fontSize: 18,
    fontWeight: "700",
    color: "#111",
    marginBottom: 12,
    paddingHorizontal: 16,
  },
});