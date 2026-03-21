import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  Image,
  StyleSheet,
  TouchableOpacity,
  Alert,
  PermissionsAndroid,
  Platform,
  Linking,
} from "react-native";
import { RouteProp, useRoute } from "@react-navigation/native";
import { RootStackParamList } from "../components/AppNavigator";
import { launchImageLibrary } from "react-native-image-picker";
import type { ImagePickerResponse, Asset } from "react-native-image-picker";
import { NativeModules } from "react-native";
import { IconButton } from "react-native-paper";
import { SafeAreaView } from "react-native-safe-area-context";
import Video from "react-native-video";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { BACKEND_URL } from "../GLOBAL";


type RouteProps = RouteProp<RootStackParamList, "VideoDetail">;

export default function VideoDetailScreen() {
  const [showVideo, setShowVideo] = useState(false);
  const { params } = useRoute<RouteProps>();
  const { item } = params;
  const [userImage, setUserImage] = useState<string | null>(null);
  const [galleryPermission, setGalleryPermission] = useState<boolean | null>(null);
const [selectedAsset, setSelectedAsset] = useState<Asset | null>(null);
const [isGenerating, setIsGenerating] = useState(false);
const [email, setEmail] = useState('')
console.log("------------",item)
let fetchUser =async ()=>{
      const storedUser = await AsyncStorage.getItem("user");
      const parsedUser = storedUser ? JSON.parse(storedUser) : null;
      setEmail(parsedUser?.email)

}
  useEffect(() => {
    checkGalleryPermission();
    fetchUser()
  }, []);


  const watchSampleVideo = async () => {
  if (!item.video_url) {
    Alert.alert("Error", "Sample video not available.");
    return;
  }

  try {
    const supported = await Linking.canOpenURL(item.video_url);

    if (supported) {
      await Linking.openURL(item.video_url);
    } else {
      Alert.alert("Error", "Cannot open video URL.");
    }
  } catch (error) {
    console.error("Open video error:", error);
    Alert.alert("Error", "Failed to open video.");
  }
};
  const checkGalleryPermission = async () => {
    if (Platform.OS !== "android") {
      // iOS handles permissions automatically through Info.plist
      setGalleryPermission(true);
      return;
    }

    try {
      // For Android 13+ (API 33+), use READ_MEDIA_IMAGES
      // For Android 10-12 (API 29-32), scoped storage means we don't need permission for image picker
      // For Android 9 and below, use READ_EXTERNAL_STORAGE
      const androidVersion = Platform.Version as number;
      
      if (androidVersion >= 29 && androidVersion < 33) {
        // Android 10+ uses scoped storage, image picker doesn't need permission
        setGalleryPermission(true);
        return;
      }

      const permission =
        androidVersion >= 33
          ? PermissionsAndroid.PERMISSIONS.READ_MEDIA_IMAGES
          : PermissionsAndroid.PERMISSIONS.READ_EXTERNAL_STORAGE;

      const granted = await PermissionsAndroid.check(permission);
      setGalleryPermission(granted);
    } catch (error) {
      console.error("Permission check error:", error);
      setGalleryPermission(false);
    }
  };

  const requestGalleryPermission = async () => {
    if (Platform.OS !== "android") return true;

    try {
      const androidVersion = Platform.Version as number;
      
      // Android 10+ (API 29+) uses scoped storage - image picker doesn't need permission
      if (androidVersion >= 29 && androidVersion < 33) {
        setGalleryPermission(true);
        return true;
      }

      const permission =
        androidVersion >= 33
          ? PermissionsAndroid.PERMISSIONS.READ_MEDIA_IMAGES
          : PermissionsAndroid.PERMISSIONS.READ_EXTERNAL_STORAGE;

      const granted = await PermissionsAndroid.request(permission, {
        title: "Gallery Permission",
        message: "This app needs access to your gallery to select images.",
        buttonNeutral: "Ask Me Later",
        buttonNegative: "Cancel",
        buttonPositive: "OK",
      });

      if (granted === PermissionsAndroid.RESULTS.GRANTED) {
        setGalleryPermission(true);
        return true;
      } else if (granted === PermissionsAndroid.RESULTS.NEVER_ASK_AGAIN) {
        Alert.alert(
          "Permission Required",
          "Gallery permission is required. Please enable it in app settings.",
          [
            { text: "Cancel", style: "cancel" },
            { text: "Open Settings", onPress: () => Linking.openSettings() },
          ]
        );
        return false;
      } else {
        setGalleryPermission(false);
        return false;
      }
    } catch (error) {
      console.error("Permission request error:", error);
      Alert.alert("Error", "Failed to request gallery permission");
      return false;
    }
  };

const generateVideo = async () => {
  console.log("Generate button pressed");

  if (!selectedAsset) {
    Alert.alert("Error", "Please select an image first.");
    return;
  }

  try {
    setIsGenerating(true);

    const formData = new FormData();

    formData.append("image", {
      uri: selectedAsset.uri,
      type: selectedAsset.type || "image/jpeg",
      name: selectedAsset.fileName || "photo.jpg",
    });

    formData.append("id", item._id);
    formData.append("email", email);

    console.log("Sending:", item._id, email);

    const response = await fetch(`${BACKEND_URL}/api/generate-video`, {
      method: "POST",
      body: formData,
    });

    const data = await response.json();

    console.log("Generate response:", data);

    Alert.alert("Success", "Video generation started!");
  } catch (error) {
    console.error("Generate error:", error);
    Alert.alert("Error", "Failed to generate video.");
  } finally {
    setIsGenerating(false);
  }
};

  const pickImage = async () => {
    try {
      // Verify native module is available
      if (Platform.OS === "android" && !NativeModules.ImagePicker) {
        Alert.alert(
          "Image Picker Not Available",
          "The image picker module is not linked. Please:\n\n1. Stop the app\n2. Run: cd android && ./gradlew clean\n3. Run: npx react-native run-android\n\nOr rebuild the app completely."
        );
        console.error("ImagePicker native module not found:", NativeModules);
        return;
      }

      // Check if we have permission (Android only)
      if (Platform.OS === "android" && !galleryPermission) {
        const hasPermission = await requestGalleryPermission();
        if (!hasPermission) {
          return;
        }
      }

      const response: ImagePickerResponse = await launchImageLibrary({
        mediaType: 'photo',
        includeBase64: false,
        quality: 0.8,
        selectionLimit: 1,
        maxWidth: 2000,
        maxHeight: 2000,
      });

      if (response.didCancel) {
        console.log("User cancelled image picker");
        return;
      }

      if (response.errorCode) {
        console.error("Image picker error:", response.errorCode, response.errorMessage);
        let errorMessage = "Failed to pick image from gallery.";
        if (response.errorMessage) {
          errorMessage += ` ${response.errorMessage}`;
        }
        Alert.alert("Error", errorMessage);
        return;
      }

      if (response.assets && response.assets.length > 0) {
        const asset: Asset = response.assets[0];
        if (asset.uri) {
          setUserImage(asset.uri);
          setSelectedAsset(asset);
          console.log("Image selected:", asset.uri);
        } else {
          Alert.alert("Error", "Selected image has no URI.");
        }
      } else {
        Alert.alert("Error", "No image was selected.");
      }
    } catch (error) {
      console.error("Gallery upload error:", error);
      Alert.alert("Error", `Failed to upload image: ${error instanceof Error ? error.message : "Unknown error"}`);
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={["left", "right", "top"]}>
      <View style={styles.container}>
        <Image source={{ uri: item.image }} style={styles.preview} />
        <Text style={styles.title}>{item.title}</Text>
        <Text style={styles.subtitle}>{item.subtitle}</Text>

        {/* Watch Video Button */}
<TouchableOpacity
  style={styles.primaryButton}
  onPress={() => setShowVideo(true)}
>
  <IconButton icon="play" iconColor="#fff" size={22} />
  <Text style={styles.primaryText}>Watch Sample Video</Text>
</TouchableOpacity>

{showVideo && (
  <View style={styles.videoContainer}>
    <Video
      source={{ uri: item.video_url }}
      style={styles.video}
      controls
      resizeMode="contain"
      paused={false}
      onError={(e) => console.log("Video error:", e)}
    />

    <TouchableOpacity
      style={styles.closeButton}
      onPress={() => setShowVideo(false)}
    >
      <Text style={{ color: "#fff", fontWeight: "bold" }}>Close</Text>
    </TouchableOpacity>
  </View>
)}

        {/* Upload Button */}
        <TouchableOpacity
          style={styles.secondaryButton}
          onPress={pickImage}
        >
          <IconButton icon="upload" size={22} />
          <Text style={styles.secondaryText}>Upload Your Image</Text>
        </TouchableOpacity>

        {userImage && (
          <Image source={{ uri: userImage }} style={styles.userImage} />
        )}
        {userImage && (
  <TouchableOpacity
    style={[
      styles.generateButton,
      isGenerating && { opacity: 0.6 }
    ]}
    disabled={isGenerating}
    onPress={generateVideo}
  >
    <Text style={styles.generateText}>
      {isGenerating ? "Generating..." : "Generate Video"}
    </Text>
  </TouchableOpacity>
)}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  videoContainer: {
  marginTop: 20,
  width: "100%",
  height: 250,
  backgroundColor: "#000",
  borderRadius: 12,
  overflow: "hidden",
},

video: {
  width: "100%",
  height: "100%",
},

closeButton: {
  position: "absolute",
  top: 10,
  right: 10,
  backgroundColor: "rgba(0,0,0,0.6)",
  paddingHorizontal: 10,
  paddingVertical: 5,
  borderRadius: 6,
},
  generateButton: {
  backgroundColor: "#2196F3",
  paddingVertical: 14,
  borderRadius: 12,
  alignItems: "center",
  marginTop: 16,
},

generateText: {
  color: "#fff",
  fontWeight: "700",
  fontSize: 16,
},
  safe: {
    flex: 1,
    backgroundColor: "#fff",
  },
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: "#fff",
  },
  preview: {
    width: "100%",
    height: 220,
    borderRadius: 14,
    marginBottom: 16,
  },
  title: {
    fontSize: 20,
    fontWeight: "700",
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    color: "#666",
    marginBottom: 20,
  },
  primaryButton: {
    backgroundColor: "#4CAF50",
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: 6,
    marginBottom: 12,
  },
  secondaryButton: {
    borderWidth: 1,
    borderColor: "#ddd",
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: 6,
  },
  primaryText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 16,
  },
  secondaryText: {
    fontSize: 15,
    fontWeight: "600",
  },
  userImage: {
    width: "100%",
    height: 200,
    borderRadius: 12,
    marginTop: 16,
  },
});