import { router } from 'expo-router';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { Button } from '../components/Button';
import { EventLog } from '../components/EventLog';

const LESSONS = [
  'Intro to fractions',
  'Adding fractions with unlike denominators',
  'Multiplying fractions',
  'Dividing fractions',
];

export default function Browse() {
  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.hint}>
        <Text style={styles.hintText}>
          The video screen is still mounted below this one. Now tap the “return to app” button in
          the PiP window. The app should come back to the video lesson.
        </Text>
      </View>

      {LESSONS.map((title) => (
        <View key={title} style={styles.row}>
          <Text style={styles.rowText}>{title}</Text>
        </View>
      ))}

      <Button title="Back to the video lesson" onPress={() => router.back()} />

      <EventLog />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, gap: 12 },
  hint: { backgroundColor: '#e8f2ff', borderRadius: 12, padding: 12 },
  hintText: { fontSize: 14, lineHeight: 20 },
  row: { backgroundColor: 'white', borderRadius: 10, padding: 14, borderWidth: StyleSheet.hairlineWidth, borderColor: '#c7c7cc' },
  rowText: { fontSize: 15 },
});
