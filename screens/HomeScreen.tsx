import React, { useEffect, useState } from "react";
import { ScrollView, StyleSheet, ActivityIndicator, View, Text } from "react-native";
import SectionRow from "../components/SectionRow";
import { BACKEND_URL } from "../GLOBAL";

export default function HomeScreen() {
  const [videoRes, setVideoRes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchVideos = async () => {
    try {
      const response = await fetch(`${BACKEND_URL}/api/videos`);
      const data = await response.json();

      if (data.success) {
        console.log(data.sections)
        setVideoRes(data.sections); // 👈 because backend returns sections
      } else {
        setError("Failed to load videos" );
      }
    } catch (err) {
      console.error(err);
      setError("Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVideos();
  }, []);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  // if (error) {
  //   return (
  //     <View style={styles.center}>
  //       <Text>{error}</Text>
  //     </View>
  //   );
  // }

  return (
<ScrollView
  style={styles.container}
  showsVerticalScrollIndicator={false}
>
{videoRes?.map((section, index) => {
  if (!section?.items?.length) return null;

  const heading = section.heading && 
                  section.heading !== "undefined" && 
                  section.heading !== "null"
    ? section.heading
    : "VIDEOS";

  return (
    <SectionRow
      key={section.id || index}
      title={heading}
      items={section.items}
    />
  );
})}

</ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 16,
    backgroundColor: "#fff",
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
});