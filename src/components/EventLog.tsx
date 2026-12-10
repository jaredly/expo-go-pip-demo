import { Pressable, StyleSheet, Text, View } from 'react-native';

import { clearLog, useLog } from '../eventLog';

export function EventLog() {
  const entries = useLog();
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Event log</Text>
        <Pressable onPress={clearLog} hitSlop={8}>
          <Text style={styles.clear}>Clear</Text>
        </Pressable>
      </View>
      {entries.length === 0 ? (
        <Text style={styles.empty}>No events yet.</Text>
      ) : (
        entries.map((entry) => (
          <Text key={entry.id} style={styles.entry}>
            <Text style={styles.time}>{entry.time} </Text>
            {entry.message}
          </Text>
        ))
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#f2f2f7',
    borderRadius: 12,
    padding: 12,
    gap: 4,
  },
  header: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 },
  title: { fontWeight: '600', fontSize: 15 },
  clear: { color: '#007aff' },
  empty: { color: '#8e8e93' },
  entry: { fontFamily: 'Menlo', fontSize: 12 },
  time: { color: '#8e8e93' },
});
