import React from "react";
import { View, Text, Image, StyleSheet, TouchableOpacity } from "react-native";

type Props = {
  title: string;
  subtitle: string;
  image: string;
  onPress?: () => void;
};

export default function PromptCard({
  title,
  subtitle,
  image,
  onPress,
}: Props) {
  return (
    <TouchableOpacity style={styles.card} onPress={onPress}>
      <Image source={{ uri: image }} style={styles.image} />
      <View style={styles.overlay}>
        <Text style={styles.title} numberOfLines={1}>
          {title}
        </Text>
        <Text style={styles.subtitle} numberOfLines={1}>
          {subtitle}
        </Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    width: 160,
    height: 220,
    borderRadius: 14,
    overflow: "hidden",
    marginRight: 14,
    backgroundColor: "#111",
  },
  image: {
    width: "100%",
    height: "100%",
  },
  overlay: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    padding: 10,
    backgroundColor: "rgba(0,0,0,0.55)",
  },
  title: {
    color: "#fff",
    fontWeight: "600",
    fontSize: 14,
  },
  subtitle: {
    color: "#ccc",
    fontSize: 12,
    marginTop: 2,
  },
});
