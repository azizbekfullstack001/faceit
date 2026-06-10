import { Colors } from '@/constants/colors';
import { useAuth } from '@/context/auth-context';
import { subscribeToUsers } from '@/lib/firebase';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
    FlatList,
    Share,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from 'react-native';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function ContactsScreen() {
  const router = useRouter();
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState<any[]>([]);
  const [search, setSearch] = useState('');

  useEffect(() => {
    const unsubscribe = subscribeToUsers((allUsers) => {
      setUsers(allUsers.filter((u) => u.id !== currentUser?.id));
    });
    return () => unsubscribe();
  }, [currentUser]);

  const filteredUsers = users.filter((u) =>
    u.name?.toLowerCase().includes(search.toLowerCase())
  );

  const sendInvite = async () => {
    try {
      await Share.share({
        message: "Salom! Men FaceIt ilovasida video va audio qo'ng'iroqlar qilyapman. Sen ham qo'shil! 📹\n\nhttps://faceit.app/download",
      });
    } catch (err) {
      console.warn(err);
    }
  };

  const renderContact = ({ item, index }: { item: any; index: number }) => (
    <Animated.View entering={FadeInDown.delay(index * 50).springify()}>
      <View style={styles.card}>
        <View style={styles.avatarSection}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>
              {item.name?.charAt(0).toUpperCase() ?? '?'}
            </Text>
          </View>
          {item.online && <View style={styles.onlineDot} />}
        </View>
        <View style={styles.info}>
          <Text style={styles.name}>{item.name}</Text>
          <Text style={styles.status}>
            {item.online ? '🟢 Online' : '⚪ Offline'}
          </Text>
        </View>
        <View style={styles.actions}>
          <TouchableOpacity
            style={[styles.actionBtn, { backgroundColor: Colors.primary + '15' }]}
            onPress={() => router.push(`/call/${item.id}?type=video`)}
          >
            <Text style={styles.actionIcon}>📹</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.actionBtn, { backgroundColor: Colors.incoming + '15' }]}
            onPress={() => router.push(`/chat/${item.id}`)}
          >
            <Text style={styles.actionIcon}>💬</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Animated.View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <Animated.View entering={FadeIn.delay(100)} style={styles.header}>
        <Text style={styles.title}>Kontaktlar</Text>
      </Animated.View>

      <View style={styles.searchContainer}>
        <Text style={styles.searchIcon}>🔍</Text>
        <TextInput
          style={styles.searchInput}
          value={search}
          onChangeText={setSearch}
          placeholder="Qidirish..."
          placeholderTextColor={Colors.textLight}
        />
      </View>

      {/* Taklif qilish tugmasi */}
      <TouchableOpacity style={styles.inviteCard} onPress={sendInvite} activeOpacity={0.8}>
        <View style={styles.inviteIcon}>
          <Text style={styles.inviteEmoji}>✉️</Text>
        </View>
        <View style={styles.inviteInfo}>
          <Text style={styles.inviteTitle}>Do'stlaringizni taklif qiling</Text>
          <Text style={styles.inviteSubtitle}>Havola orqali ulashing</Text>
        </View>
        <Text style={styles.inviteArrow}>›</Text>
      </TouchableOpacity>

      <FlatList
        data={filteredUsers}
        renderItem={renderContact}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyIcon}>👥</Text>
            <Text style={styles.emptyText}>Hali foydalanuvchilar yo'q</Text>
            <Text style={styles.emptySubtext}>Do'stlaringizni taklif qiling!</Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: { paddingHorizontal: 20, paddingTop: 16, paddingBottom: 8 },
  title: { fontSize: 26, fontWeight: '800', color: Colors.text },
  searchContainer: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.surface,
    marginHorizontal: 20, marginVertical: 8, paddingHorizontal: 14,
    borderRadius: 12, borderWidth: 1, borderColor: Colors.borderLight,
  },
  searchIcon: { fontSize: 16, marginRight: 8 },
  searchInput: { flex: 1, paddingVertical: 12, fontSize: 15, color: Colors.text },
  inviteCard: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.secondary + '12',
    marginHorizontal: 20, marginVertical: 8, padding: 14, borderRadius: 14,
  },
  inviteIcon: {
    width: 40, height: 40, borderRadius: 12, backgroundColor: Colors.secondary + '25',
    justifyContent: 'center', alignItems: 'center',
  },
  inviteEmoji: { fontSize: 18 },
  inviteInfo: { flex: 1, marginLeft: 12 },
  inviteTitle: { fontSize: 14, fontWeight: '700', color: Colors.text },
  inviteSubtitle: { fontSize: 11, color: Colors.textSecondary, marginTop: 2 },
  inviteArrow: { fontSize: 22, color: Colors.textLight },
  list: { paddingHorizontal: 20, paddingBottom: 100 },
  card: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.surface,
    padding: 12, borderRadius: 14, marginBottom: 6,
    shadowColor: Colors.cardShadow, shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 1, shadowRadius: 4, elevation: 1,
  },
  avatarSection: { position: 'relative' },
  avatar: {
    width: 42, height: 42, borderRadius: 14, backgroundColor: Colors.primary + '20',
    justifyContent: 'center', alignItems: 'center',
  },
  avatarText: { fontSize: 16, fontWeight: '700', color: Colors.primary },
  onlineDot: {
    position: 'absolute', bottom: 0, right: 0, width: 12, height: 12,
    borderRadius: 6, backgroundColor: Colors.online, borderWidth: 2, borderColor: Colors.surface,
  },
  info: { flex: 1, marginLeft: 12 },
  name: { fontSize: 14, fontWeight: '600', color: Colors.text },
  status: { fontSize: 11, color: Colors.textSecondary, marginTop: 2 },
  actions: { flexDirection: 'row', gap: 6 },
  actionBtn: {
    width: 34, height: 34, borderRadius: 10,
    justifyContent: 'center', alignItems: 'center',
  },
  actionIcon: { fontSize: 15 },
  empty: { alignItems: 'center', paddingTop: 60 },
  emptyIcon: { fontSize: 48, marginBottom: 12 },
  emptyText: { fontSize: 16, fontWeight: '700', color: Colors.text, marginBottom: 4 },
  emptySubtext: { fontSize: 13, color: Colors.textSecondary },
});
