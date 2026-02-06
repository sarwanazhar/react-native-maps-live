import { useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { Text, StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import MapView, { Marker } from "react-native-maps";
import * as Location from "expo-location";
import { socket } from "@/libs/socket";

type Coords = {
  latitude: number;
  longitude: number;
};

export default function Maps() {
  const { name, room } = useLocalSearchParams<{ name: string; room: string }>();

  const [myCoords, setMyCoords] = useState<Coords | null>(null);
  const [otherCoords, setOtherCoords] = useState<Coords | null>(null);

  useEffect(() => {
    socket.connect();

    socket.on("connect", () => {
      console.log("Connected to socket");
      socket.emit("join-room", room);
    });

    socket.on("location:receive", (data) => {
      setOtherCoords({
        latitude: data.latitude,
        longitude: data.longitude,
      });
    });

    return () => {
      socket.disconnect();
    };
  }, []);

  useEffect(() => {
    let subscription: Location.LocationSubscription;

    (async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") return;

      subscription = await Location.watchPositionAsync(
        {
          accuracy: Location.Accuracy.High,
          distanceInterval: 5,
        },
        (loc) => {
          const coords = {
            latitude: loc.coords.latitude,
            longitude: loc.coords.longitude,
          };

          setMyCoords(coords);

          socket.emit("location:update", {
            roomId: room,
            userId: name,
            ...coords,
          });
        }
      );
    })();

    return () => {
      subscription?.remove();
    };
  }, []);

  if (!myCoords) {
    return (
      <SafeAreaView>
        <Text>Getting location...</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <MapView
        style={StyleSheet.absoluteFillObject}
        initialRegion={{
          ...myCoords,
          latitudeDelta: 0.01,
          longitudeDelta: 0.01,
        }}
        showsUserLocation
      >
        {/* You */}
        <Marker coordinate={myCoords} title="You" />

        {/* Other user */}
        {otherCoords && (
          <Marker coordinate={otherCoords} title="Friend" pinColor="blue" />
        )}
      </MapView>
    </SafeAreaView>
  );
}
