import React, { useState } from "react";
import { View, Button, Image, StyleSheet, Alert } from "react-native";
import { launchImageLibrary } from "react-native-image-picker";

export default function UploadScreen() {
  const [imageUri, setImageUri] = useState<string | null>(null);

  const openGallery = async () => {
    const result = await launchImageLibrary({
      mediaType: "photo",
      quality: 0.8,
    });

    if (result.didCancel) return;

    if (result.assets && result.assets.length > 0) {
      const image = result.assets[0];
      setImageUri(image.uri || null);
      uploadImage(image);
    }
  };
const uploadImage = async (image: any) => {
    const formData = new FormData();

    formData.append("image", {
      uri: image.uri,
      type: image.type,
      name: image.fileName || "photo.jpg",
    });

    try {
      const response = await fetch("http://10.0.2.2:5000/upload", {
        method: "POST",
        body: formData,
      });

      const data = await response.json();
      console.log(data);
      Alert.alert("Success", "Image uploaded!");
    } catch (error) {
      console.log(error);
      Alert.alert("Error", "Upload failed");
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.buttonContainer}>
        <Button title="Select Image" onPress={openGallery} />
      </View>
      {imageUri && (
        <Image source={{ uri: imageUri }} style={styles.image} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  
  buttonContainer: {
    padding: 20,
  },
  image: {
    width: 200,
    height: 200,
    alignSelf: "center",
    marginTop: 20,
    borderRadius: 10,
  },

});