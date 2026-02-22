import React from "react";
import { ScrollView, StyleSheet } from "react-native";
import SectionRow from "../components/SectionRow";
import { video_res } from "../api_calls/main_api";

export default function HistoryScreen() {
  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {video_res.map((section) => (
        <SectionRow
          key={section.id}
          title={section.title}
          items={section.items}
        />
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
});
