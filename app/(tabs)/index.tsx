import { Colors } from '@/constants/colors';
import { useAuth } from '@/context/auth-context';
import { subscribeToCallHistory } from '@/lib/firebase';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
    FlatList,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function RecentScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const [history, setHistory] = useState<any[]>([]);

  useEffect(() => {
    if (!user?.id) return;
    const unsubscribe = subscribeToCallHistory(user.id, (calls) => {
      setHistory(calls);
    });
    return () => unsubscribe();
  }, [user?.id]);

  const formatTime = (date: Date) => {
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    if (diff < 3600000) return `${Math.floor(diff / 60000)} daq oldin`;
    if (diff < 86400000) return `${Math.floor(diff / 3600000)} soat oldin`;
    return date.toLocaleDateString('uz-UZ');
  };

  const formatDuration = (seconds?: number) => {
    if (!seconds) return '';
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  const renderItem = ({ item, index }: { item: any; index: number }) => (
    <Animated.View entering={FadeInDown.delay(index * 80).springify()}>
      <TouchableOpacity
        style={styles.card}
        onPress={() => router.push(`/call/${item.receiverId}?type=${item.type}`)}
        activeOpacity={0.7}
      >
        <View style={styles.avatarContainer}>
          <View style={[styles.avatar, { backgroundColor: (item.type === 'video' ? Colors.primary : Colors.secondary) + '20' }]}>
            <Text style={styles.avatarText}>
              {item.receiverId?.charAt(0).toUpperCase() ?? '?'}
            </Text>
          </View>
          <View style={[styles.callTypeBadge, { backgroundColor: item.type === 'video' ? Colors.primary : Colors.secondary }]}>
            <Text style={styles.callTypeIcon}>{item.type === 'video' ? '📹' : '📞'}</Text>
          </View>
        </View>

        <View style={styles.info}>
          <Text style={styles.name}>{item.receiverId}</Text>
          <View style={styles.meta}>
            <Text style={styles.directionIcon}>↗️</Text>
            <Text style={styles.directionText}>Chiquvchi</Text>
            {item.duration > 0 && (
              <Text style={styles.duration}> • {formatDuration(item.duration)}</Text>
            )}
          </View>
        </View>

        <Text style={styles.time}>{formatTime(item.createdAt)}</Text>
      </TouchableOpacity>
    </Animated.View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Salom, {user?.name?.split(' ')[0]} 👋</Text>
          <Text style={styles.title}>Oxirgi amallar</Text>
        </View>
        <TouchableOpacity
          style={styles.newCallBtn}
          onPress={() => router.push('/new-call')}
          activeOpacity={0.8}
        >
          <Text style={styles.newCallIcon}>📹+</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={history}
        renderItem={renderItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyIcon}>📭</Text>
            <Text style={styles.emptyText}>Hali qo'ng'iroqlar yo'q</Text>
            <Text style={styles.emptySubtext}>Birinchi video yoki audio qo'ng'iroq qiling!</Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: 20, paddingVertical: 16,
  },
  greeting: { fontSize: 14, color: Colors.textSecondary, marginBottom: 4 },
  title: { fontSize: 26, fontWeight: '800', color: Colors.text },
  newCallBtn: {
    width: 52, height: 52, borderRadius: 16, backgroundColor: Colors.primary,
    justifyContent: 'center', alignItems: 'center',
    shadowColor: Colors.primary, shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3, shadowRadius: 8, elevation: 4,
  },
  newCallIcon: { fontSize: 16, color: Colors.white },
  list: { paddingHorizontal: 20, paddingBottom: 100 },
  card: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.surface,
    padding: 16, borderRadius: 16, marginBottom: 10,
    shadowColor: Colors.cardShadow, shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 1, shadowRadius: 8, elevation: 2,
  },
  avatarContainer: { position: 'relative' },
  avatar: { width: 50, height: 50, borderRadius: 16, justifyContent: 'center', alignItems: 'center' },
  avatarText: { fontSize: 20, fontWeight: '700', color: Colors.text },
  callTypeBadge: {
    position: 'absolute', bottom: -2, right: -2, width: 20, height: 20,
    borderRadius: 6, justifyContent: 'center', alignItems: 'center',
    borderWidth: 2, borderColor: Colors.surface,
  },
  callTypeIcon: { fontSize: 9 },
  info: { flex: 1, marginLeft: 14 },
  name: { fontSize: 15, fontWeight: '700', color: Colors.text, marginBottom: 4 },
  meta: { flexDirection: 'row', alignItems: 'center' },
  directionIcon: { fontSize: 12, marginRight: 4 },
  directionText: { fontSize: 12, fontWeight: '600', color: Colors.outgoing },
  duration: { fontSize: 12, color: Colors.textSecondary },
  time: { fontSize: 11, color: Colors.textLight, fontWeight: '500' },
  empty: { alignItems: 'center', paddingTop: 80 },
  emptyIcon: { fontSize: 48, marginBottom: 16 },
  emptyText: { fontSize: 18, fontWeight: '700', color: Colors.text, marginBottom: 8 },
  emptySubtext: { fontSize: 14, color: Colors.textSecondary },
});
