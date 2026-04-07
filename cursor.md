Explore the dk_video_ai React Native app at d:\code\Coading-file\app\ai_video\final\dk_video_ai thoroughly. I need to understand:

1. The full file structure (all screens, components, navigation files)
2. The bottom tab navigation setup — which file defines it, what tabs exist, what icons are used
3. The styling patterns — colors, fonts, dark/light theme usage
4. How credits are currently handled (any credits display, user model)
5. The GLOBAL.js file contents
6. The App.tsx file and any navigation configuration
7. The package.json dependencies

Read ALL relevant files completely. Return:
- The full navigation setup code
- All screen file paths and their purpose
- The color scheme / theme constants used
- How user data (especially credits) is fetched and stored
- The bottom tab navigator component code in full
- Any existing credit-related UI

Here’s a consolidated report of the dk_video_ai React Native app.

1. File structure
dk_video_ai/
├── App.tsx                    # Root app, auth gate, stack navigator
├── GLOBAL.js                  # Backend URL config
├── index.js                   # App entry, AppRegistry
├── app.json
├── api_calls/
│   └── main_api.ts            # Mock video data (not used by HomeScreen)
├── components/
│   ├── AppNavigator.tsx       # Main stack (Tabs + VideoDetail)
│   ├── BottomNavbar.tsx       # Bottom tab navigator
│   ├── PromptCard.tsx         # Video card for horizontal lists
│   └── SectionRow.tsx         # Section with horizontal FlatList
├── screens/
│   ├── HomeScreen.tsx         # Video sections from backend
│   ├── HistoryScreen.tsx      # User's generated videos
│   ├── LoginScreen.tsx        # Google Sign-In
│   ├── MainLayout.tsx         # UNUSED (Home + BottomNavbar combo)
│   ├── ProfileScreen.tsx      # User profile + credits
│   ├── UploadScreen.tsx       # Image picker + upload (hardcoded URL)
│   └── VideoDetailScreen.tsx  # Generate video flow
└── __tests__/
    └── App.test.tsx
2. Bottom tab navigation
File: d:\code\Coading-file\app\ai_video\final\dk_video_ai\components\BottomNavbar.tsx

Tabs:

Tab	Screen	Icon (react-native-paper)
Home	HomeScreen	home / home-outline
History	HistoryScreen	history
Upload	UploadScreen	account / account-outline (shared)
Profile	ProfileScreen	account / account-outline (shared)
Note: BottomTabParamList only includes Home, History, and Profile; Upload is missing from the type.

3. Bottom tab navigator code (full)
import React from "react";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { Icon } from "react-native-paper";
import HomeScreen from "../screens/HomeScreen";
import HistoryScreen from "../screens/HistoryScreen";
import ProfileScreen from "../screens/ProfileScreen";
import UploadScreen from "../screens/UploadScreen";
export type BottomTabParamList = {
  Home: undefined;
  History: undefined;
  Profile: undefined;
};
const Tab = createBottomTabNavigator<BottomTabParamList>();
export default function BottomTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarStyle: {
          height: 65,
          backgroundColor: "#fff",
          borderTopWidth: 1,
          borderTopColor: "#ddd",
        },
        tabBarActiveTintColor: "#4CAF50",
        tabBarInactiveTintColor: "#888",
        tabBarIcon: ({ color, focused }) => {
          let iconName: string;
          if (route.name === "Home") {
            iconName = focused ? "home" : "home-outline";
          } else if (route.name === "History") {
            iconName = "history";
          } else {
            iconName = focused ? "account" : "account-outline";
          }
          return <Icon source={iconName} size={26} color={color} />;
        },
        tabBarLabelStyle: {
          fontSize: 12,
          marginBottom: 5,
        },
      })}
    >
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen name="History" component={HistoryScreen} />
      <Tab.Screen name="Upload" component={UploadScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
}
4. Navigation setup
App.tsx – root stack

import React, { useEffect, useState } from "react";
import { NavigationContainer } from "@react-navigation/native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import AsyncStorage from "@react-native-async-storage/async-storage";
import AppNavigator from "./components/AppNavigator";
import LoginScreen from "./screens/LoginScreen";
const Stack = createNativeStackNavigator();
export default function App() {
  const [isLoggedIn, setIsLoggedIn] = useState<boolean | null>(null);
  useEffect(() => {
    checkLogin();
  }, []);
  const checkLogin = async () => {
    const user = await AsyncStorage.getItem("user");
    setIsLoggedIn(!!user);
  };
  if (isLoggedIn === null) {
    return null; // You can add splash loader here
  }
return (
  <SafeAreaProvider>
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{ headerShown: false }}
        initialRouteName={isLoggedIn ? "MainApp" : "Login"}
      >
        <Stack.Screen name="Login" component={LoginScreen} />
        <Stack.Screen name="MainApp" component={AppNavigator} />
      </Stack.Navigator>
    </NavigationContainer>
  </SafeAreaProvider>
);
}
AppNavigator – main app stack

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
      <Stack.Screen
        name="Tabs"
        component={BottomTabs}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="VideoDetail"
        component={VideoDetailScreen}
        options={{ title: "Generate Video" }}
      />
    </Stack.Navigator>
  );
}
5. Color scheme / theme
There is no shared theme or constants; styles use raw hex values per screen.

Observed palette:

Role	Color / value	Where used
Primary green	#4CAF50	Tab active, credits, retry, primary CTA
Blue	#2196F3	Links, secondary CTAs
Google blue	#4285F4	Login button
Red (error/logout)	#ff4d4d	Logout button
Error	#f44336	Error text (HistoryScreen)
Background	#fff	Most screens, tab bar
Card bg	#f7f7f7, #fafafa, #eee	Cards, plan badge
Border	#ddd, #eee	Tab bar, cards
Text primary	#111	Headings
Text secondary	#666, #777, #888, #999	Body and meta text
Dark card	#111	PromptCard
Overlay	rgba(0,0,0,0.55)	PromptCard overlay
No theme provider, no dark/light switching, no ThemeProvider usage. ProfileScreen has darkMode and notifications state, but they are unused.

6. Credits handling
Data flow
Login (LoginScreen.tsx): Google Sign-In → POST /api/users → backend returns result.data (includes credits, plan, etc.) → stored in AsyncStorage as user.
Profile (ProfileScreen.tsx): Reads user from AsyncStorage, optionally fetches POST /api/users/get with idToken → updates AsyncStorage and state with latest user (including credits).
Display: ProfileScreen shows {user.credits} credits left in the Credits card.
User model shape (from usage)
_id, name, email, photo
idToken
credits
plan
createdAt
Credits-related UI (ProfileScreen.tsx)
        {/* Credits */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Credits</Text>
          <Text style={styles.credits}>
            {user.credits} credits left
          </Text>
        </View>
Credits style: fontSize: 18, fontWeight: "700", color: "#4CAF50".

7. GLOBAL.js
// export const BACKEND_URL = "https://ai-video-backend-khaki.vercel.app"
export  const BACKEND_URL = "http://192.168.1.4:5000"
// export  const BACKEND_URL = "https://5cc4-60-254-79-129.ngrok-free.app"
8. package.json dependencies
Category	Package	Version
Navigation	@react-navigation/native	^7.1.28
@react-navigation/native-stack	^7.11.0
@react-navigation/bottom-tabs	^7.10.1
Storage	@react-native-async-storage/async-storage	^2.2.0
Auth	@react-native-google-signin/google-signin	^16.1.1
UI	react-native-paper	^5.14.5
Media	react-native-image-picker	^8.2.1
react-native-video	^6.19.0
Layout	react-native-safe-area-context	^5.6.2
react-native-screens	^4.20.0
Icons	react-native-vector-icons	^10.3.0
Core	react	19.2.0
react-native	0.83.1
9. Screen summary
Screen	Path	Purpose
LoginScreen	screens/	Google Sign-In, store user and credits from backend
HomeScreen	screens/	Fetch /api/videos, render sections via SectionRow
HistoryScreen	screens/	List video requests for user (/api/users/:email/video-requests)
UploadScreen	screens/	Image picker + upload to hardcoded 10.0.2.2:5000
ProfileScreen	screens/	Profile, credits display, user info, logout
VideoDetailScreen	screens/	Sample video, image pick, generate via /api/generate-video
MainLayout	screens/	Unused; HomeScreen + BottomNavbar combination
10. Additional notes
UploadScreen uses http://10.0.2.2:5000/upload instead of BACKEND_URL.
MainLayout.tsx is never imported.
Upload tab shares the account icon with Profile in BottomNavbar.
api_calls/main_api.ts holds mock video data; HomeScreen uses the live videos API instead.
