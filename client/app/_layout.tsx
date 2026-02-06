import { Stack } from "expo-router";

export default function RootLayout() {
  return (
    <Stack
      screenOptions={{
        animation: "none",
        headerShown: false
      }}>
        <Stack.Screen
        name="index"
        />
        <Stack.Screen
        name="maps"
        />
    </Stack>
  )
}
