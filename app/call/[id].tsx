import { Colors } from '@/constants/colors';
import {
    Call,
    CallContent,
    StreamCall,
    useStreamVideoClient,
} from '@stream-io/video-react-native-sdk';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';

function CallUI() {
  const router = useRouter();

  return (
    <View style={styles.container}>
      <CallContent
        onHangupCallHandler={() => {
          router.back();
        }}
      />
    </View>
  );
}

export default function CallScreen() {
  const { id, type } = useLocalSearchParams<{ id: string; type?: string }>();
  const router = useRouter();
  const client = useStreamVideoClient();
  const [call, setCall] = useState<Call | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!client || !id) return;

    const callType = 'default';
    const callId = `call_${id}_${Date.now()}`;
    const callInstance = client.call(callType, callId);

    callInstance
      .join({ create: true })
      .then(() => {
        setCall(callInstance);
        setIsLoading(false);
      })
      .catch((err) => {
        console.error('Call join error:', err);
        setError("Qo'ng'iroqqa ulanib bo'lmadi. Qayta urinib ko'ring.");
        setIsLoading(false);
      });

    return () => {
      callInstance.leave().catch(console.error);
    };
  }, [client, id]);

  if (isLoading) {
    return (
      <Animated.View entering={FadeIn} style={styles.centerContainer}>
        <View style={styles.loadingCard}>
          <ActivityIndicator size="large" color={Colors.primary} />
          <Text style={styles.loadingText}>Ulanmoqda...</Text>
          <Text style={styles.loadingSubtext}>
            {type === 'audio' ? '📞 Audio' : '📹 Video'} qo'ng'iroq
          </Text>
        </View>
      </Animated.View>
    );
  }

  if (error) {
    return (
      <View style={styles.centerContainer}>
        <View style={styles.errorCard}>
          <Text style={styles.errorIcon}>⚠️</Text>
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity
            style={styles.retryButton}
            onPress={() => router.back()}
            activeOpacity={0.8}
          >
            <Text style={styles.retryText}>Orqaga</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  if (!call) {
    return null;
  }

  return (
    <StreamCall call={call}>
      <CallUI />
    </StreamCall>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1c1c1e',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#1c1c1e',
  },
  loadingCard: {
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.08)',
    paddingHorizontal: 40,
    paddingVertical: 32,
    borderRadius: 24,
    gap: 12,
  },
  loadingText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '700',
  },
  loadingSubtext: {
    color: 'rgba(255,255,255,0.6)',
    fontSize: 14,
  },
  errorCard: {
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.08)',
    paddingHorizontal: 32,
    paddingVertical: 32,
    borderRadius: 24,
    gap: 12,
  },
  errorIcon: {
    fontSize: 40,
  },
  errorText: {
    color: '#fff',
    fontSize: 15,
    textAlign: 'center',
    lineHeight: 22,
  },
  retryButton: {
    paddingHorizontal: 28,
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: Colors.primary,
    marginTop: 8,
  },
  retryText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '700',
  },
});
