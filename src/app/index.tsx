import Constants, { ExecutionEnvironment } from 'expo-constants';
import { router } from 'expo-router';
import { isPictureInPictureSupported } from 'expo-video';
import { Platform, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Button } from '../components/Button';
import { EventLog } from '../components/EventLog';

const isExpoGo = Constants.executionEnvironment === ExecutionEnvironment.StoreClient;

export default function Home() {
  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.heading}>Returning from Picture in Picture</Text>
      <Text style={styles.body}>
        This app shows that expo-video gives the app no way to return to the video screen when
        the user taps the “return to app” button in the iOS Picture in Picture (PiP) window.
      </Text>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Steps (iOS device)</Text>
        <Text style={styles.step}>1. Tap “Open video lesson”.</Text>
        <Text style={styles.step}>2. Tap “Start Picture in Picture”.</Text>
        <Text style={styles.step}>3. Tap “Browse more lessons”. The video keeps playing in PiP.</Text>
        <Text style={styles.step}>
          4. In the PiP window, tap the “return to app” button (top right).
        </Text>
        <Text style={styles.expected}>
          Expected: the app goes back to the video lesson, and PiP animates back into the player.
        </Text>
        <Text style={styles.actual}>
          Actual: PiP closes, and the app stays on “More lessons”. The log shows “PiP stopped” but no
          “restore requested”.
        </Text>
        <Text style={styles.androidStep}>
          Android does not have this problem. Android PiP moves the whole app into the PiP window, so
          you cannot navigate in the app while PiP is active.
          {Platform.OS === 'android' ? ' Run the demo on an iPhone or iPad to see the problem.' : ''}
        </Text>
      </View>

      <View style={[styles.card, styles.info]}>
        <Text style={styles.infoText}>
          PiP supported on this device: {isPictureInPictureSupported() ? 'yes' : 'no'}
        </Text>
        {isExpoGo ? (
          <Text style={styles.infoText}>
            Running in Expo Go. Expo Go does not apply this app’s config plugins, so PiP may not
            start here. Use a development build to see the full flow (see README).
          </Text>
        ) : null}
      </View>

      <Button title="Open video lesson" onPress={() => router.push('/video')} />

      <EventLog />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, gap: 16 },
  heading: { fontSize: 22, fontWeight: '700' },
  body: { fontSize: 15, lineHeight: 21 },
  card: { backgroundColor: 'white', borderRadius: 12, padding: 12, gap: 6, borderWidth: StyleSheet.hairlineWidth, borderColor: '#c7c7cc' },
  cardTitle: { fontWeight: '600', fontSize: 15 },
  step: { fontSize: 14 },
  expected: { fontSize: 14, color: '#248a3d', marginTop: 4 },
  actual: { fontSize: 14, color: '#d70015' },
  androidStep: { fontSize: 13, color: '#8e8e93', marginTop: 4 },
  info: { backgroundColor: '#fff8e1', borderColor: '#ffd60a' },
  infoText: { fontSize: 13 },
});
