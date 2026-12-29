import { StatusBar } from 'expo-status-bar';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, BackHandler, Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { WebView } from 'react-native-webview';

const SITE = 'https://explorex-five.vercel.app';

/** Our own pages stay in the app. WhatsApp, phone numbers and other sites open outside it. */
const isOurs = (url: string) => url === SITE || url.startsWith(`${SITE}/`) || url.startsWith('about:');

export default function App() {
  const web = useRef<WebView<object>>(null);
  const [canGoBack, setCanGoBack] = useState(false);
  const [failed, setFailed] = useState(false);

  // Android's back button goes back a page before it closes the app.
  useEffect(() => {
    const back = BackHandler.addEventListener('hardwareBackPress', () => {
      if (!canGoBack) return false;
      web.current?.goBack();
      return true;
    });
    return () => back.remove();
  }, [canGoBack]);

  return (
    <View style={styles.app}>
      <StatusBar style="auto" />
      {failed ? (
        <View style={styles.center}>
          <Text style={styles.message}>EXPLORE X couldn’t load. Check your internet connection.</Text>
          <Pressable style={styles.button} onPress={() => setFailed(false)} accessibilityRole="button">
            <Text style={styles.buttonText}>Try again</Text>
          </Pressable>
        </View>
      ) : (
        <WebView<object>
          ref={web}
          source={{ uri: SITE }}
          style={styles.app}
          bounces={false}
          setSupportMultipleWindows={false}
          startInLoadingState
          renderLoading={() => (
            <View style={[StyleSheet.absoluteFill, styles.center]}>
              <ActivityIndicator size="large" color="#B4512A" />
            </View>
          )}
          onNavigationStateChange={(page) => setCanGoBack(page.canGoBack)}
          onShouldStartLoadWithRequest={({ url }) => {
            if (isOurs(url)) return true;
            Linking.openURL(url).catch(() => {});
            return false;
          }}
          onError={() => setFailed(true)}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  app: { flex: 1, backgroundColor: '#F4E9D8' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 20, padding: 32, backgroundColor: '#F4E9D8' },
  message: { fontSize: 16, lineHeight: 24, textAlign: 'center', color: '#1E2A2B' },
  button: { backgroundColor: '#B4512A', borderRadius: 999, paddingVertical: 14, paddingHorizontal: 28 },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: '600' },
});
