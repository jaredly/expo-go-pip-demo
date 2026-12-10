import { router, useNavigation } from 'expo-router';
import { useEvent } from 'expo';
import { VideoView, useVideoPlayer, type VideoViewProps } from 'expo-video';
import { useEffect, useRef } from 'react';
import { Alert, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Button } from '../components/Button';
import { EventLog } from '../components/EventLog';
import { log } from '../eventLog';

const VIDEO_SOURCE =
  'https://devstreaming-cdn.apple.com/videos/streaming/examples/img_bipbop_adv_example_ts/master.m3u8';

// The prop proposed for expo-video. Stock expo-video does not know it and never calls it.
// With the patch in `patches-optional/`, iOS calls it when the user taps "return to app" in PiP.
type RestoreProps = {
  onPictureInPictureRestoreUserInterface?: () => boolean | Promise<boolean>;
};
const VideoViewWithRestore = VideoView as unknown as React.ComponentType<
  VideoViewProps & RestoreProps & { ref?: React.Ref<VideoView> }
>;

type TransitionEndEvent = { data: { closing: boolean } };
type ListenableNavigation = {
  isFocused: () => boolean;
  addListener: (event: 'transitionEnd', listener: (event: TransitionEndEvent) => void) => () => void;
};

export default function VideoScreen() {
  const videoRef = useRef<VideoView>(null);
  const navigation = useNavigation() as unknown as ListenableNavigation;
  const player = useVideoPlayer(VIDEO_SOURCE, (player) => {
    player.loop = true;
    player.play();
  });
  const { isPlaying } = useEvent(player, 'playingChange', { isPlaying: player.playing });

  useEffect(() => {
    log('Video screen mounted');
    return () => log('Video screen unmounted (the player is released)');
  }, []);

  // Resolves when this screen has finished animating back into view.
  const waitUntilVisible = () =>
    new Promise<void>((resolve) => {
      const timeout = setTimeout(done, 1500);
      const unsubscribe = navigation.addListener('transitionEnd', (event) => {
        if (!event.data.closing) {
          done();
        }
      });
      function done() {
        clearTimeout(timeout);
        unsubscribe();
        resolve();
      }
    });

  const restoreUserInterface = async () => {
    if (navigation.isFocused()) {
      log('Restore requested: the video lesson is already visible');
      return true;
    }
    log('Restore requested: going back to the video lesson');
    router.dismissTo('/video');
    await waitUntilVisible();
    log('Video lesson is visible: answering true');
    return true;
  };

  const startPictureInPicture = async () => {
    try {
      await videoRef.current?.startPictureInPicture();
    } catch (error) {
      log(`startPictureInPicture failed: ${String(error)}`);
      Alert.alert('Could not start Picture in Picture', String(error));
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <VideoViewWithRestore
        ref={videoRef}
        style={styles.video}
        player={player}
        nativeControls
        allowsPictureInPicture
        onPictureInPictureStart={() => log('PiP started')}
        onPictureInPictureStop={() => log('PiP stopped')}
        onPictureInPictureRestoreUserInterface={restoreUserInterface}
      />
      <Text style={styles.status}>{isPlaying ? 'Playing' : 'Paused'}</Text>

      {Platform.OS === 'android' ? (
        <View style={styles.androidNote}>
          <Text style={styles.androidNoteText}>
            On Android, PiP moves the whole app into the PiP window, and you cannot use the app while
            it is there. So you cannot open another screen while PiP is active, and the iOS problem
            does not happen. Tap the PiP window, then the expand button: the app comes back on this
            screen.
          </Text>
        </View>
      ) : null}

      <View style={styles.buttons}>
        <Button title="Start Picture in Picture" onPress={startPictureInPicture} />
        <Button
          title="Browse more lessons"
          onPress={() => {
            log('Pushed "More lessons" on top of the video screen');
            router.push('/browse');
          }}
        />
      </View>

      <Text style={styles.note}>
        Going back to “Lessons” while PiP is active unmounts this screen. The player is released and
        PiP ends. That is a separate problem (the navigator does not keep the screen), so this demo
        pushes a screen on top instead.
      </Text>

      <EventLog />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, gap: 12 },
  video: { width: '100%', aspectRatio: 16 / 9, backgroundColor: 'black', borderRadius: 8 },
  status: { color: '#8e8e93', textAlign: 'center' },
  buttons: { gap: 10 },
  note: { fontSize: 13, color: '#8e8e93', lineHeight: 18 },
  androidNote: { backgroundColor: '#e8f2ff', borderRadius: 12, padding: 12 },
  androidNoteText: { fontSize: 14, lineHeight: 20 },
});
