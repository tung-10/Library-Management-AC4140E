import React, { useContext, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Image,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { fetchBooks, logoutUser } from '../api';
import AdPopup from '../components/AdPopup';
import { SERVER_URL } from '../config';
import { Book } from '../types';
import { UserContext } from '../UserContext';

export default function BookListScreen({ navigation }: any) {
  const { user, setUser } = useContext(UserContext);
  const [books, setBooks] = useState<Book[]>([]);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const loadBooks = async () => {
    setLoading(true);
    setError('');
    try {
      const result = await fetchBooks(query);
      setBooks(result.data);
    } catch (e) {
      setError('Lỗi kết nối server: ' + e.message);
    }
    setLoading(false);
  };

  // Rerender mỗi quay về màn hình này
  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', loadBooks);
    return unsubscribe;
  }, [navigation, query]);

  const handleLogout = () => {
    logoutUser();
    setUser(null);
  };

  return (
    <View style={styles.container}>
      <AdPopup onOpenBook={(code) => navigation.navigate('BookDetail', { code })} />

      <View style={styles.header}>
        <Text style={styles.userText}>Xin chào, {user ? user.full_name : 'bạn đọc'}</Text>
        <View style={styles.headerActions}>
          <TouchableOpacity style={styles.headerBtn} onPress={() => navigation.navigate('Contact')}>
            <Text style={styles.headerBtnText}>Liên hệ</Text>
          </TouchableOpacity>
          {user ? (
            <TouchableOpacity style={styles.headerBtn} onPress={() => navigation.navigate('BorrowList')}>
              <Text style={styles.headerBtnText}>Phiếu mượn</Text>
            </TouchableOpacity>
          ) : null}
          {user && user.role === 'admin' ? (
            <TouchableOpacity style={styles.headerBtn} onPress={() => navigation.navigate('Admin')}>
              <Text style={styles.headerBtnText}>Quản trị</Text>
            </TouchableOpacity>
          ) : null}
          {user ? (
            <TouchableOpacity style={[styles.headerBtn, styles.logoutBtn]} onPress={handleLogout}>
              <Text style={styles.headerBtnText}>Đăng xuất</Text>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity style={styles.headerBtn} onPress={() => navigation.navigate('Login')}>
              <Text style={styles.headerBtnText}>Đăng nhập</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      <View style={styles.searchRow}>
        <TextInput
          style={styles.input}
          placeholder="Tìm tên sách, mã sách hoặc tác giả..."
          value={query}
          onChangeText={setQuery}
        />
        <TouchableOpacity style={styles.searchBtn} onPress={loadBooks}>
          <Text style={styles.searchBtnText}>Tìm</Text>
        </TouchableOpacity>
      </View>

      {loading && <ActivityIndicator size="large" color="#B86B4B" style={styles.center} />}
      {error ? <Text style={styles.error}>{error}</Text> : null}

      <FlatList
        data={books}
        keyExtractor={(item) => String(item.id)}
        ListEmptyComponent={
          !loading && !error ? <Text style={styles.empty}>Không có sách nào.</Text> : null
        }
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.card}
            onPress={() => navigation.navigate('BookDetail', { code: item.code })}
          >
            <Image source={{ uri: SERVER_URL + item.cover_image }} style={styles.cover} />
            <View style={styles.cardInfo}>
              <View style={styles.badge}>
                <Text style={styles.badgeText}>{item.category}</Text>
              </View>
              <Text style={styles.bookTitle}>{item.title}</Text>
              <Text style={styles.meta}>Tác giả: {item.author}</Text>
              <Text style={[styles.status, item.quantity > 0 ? styles.inStock : styles.outStock]}>
                {item.quantity > 0 ? `Còn lại: ${item.quantity} cuốn` : 'Tạm hết sách'}
              </Text>
            </View>
          </TouchableOpacity>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, gap: 12, backgroundColor: '#F4EDE8' },
  header: { gap: 8 },
  userText: { fontSize: 14, color: '#6E625F' },
  headerActions: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  headerBtn: { backgroundColor: '#342723', paddingHorizontal: 10, paddingVertical: 7, borderRadius: 6 },
  logoutBtn: { backgroundColor: '#B84A4A' },
  headerBtnText: { color: '#FCF9F7', fontWeight: '600', fontSize: 13 },
  searchRow: { flexDirection: 'row', gap: 8, alignItems: 'center' },
  input: {
    flex: 1,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#D5C8C3',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 9,
  },
  searchBtn: { backgroundColor: '#B86B4B', paddingHorizontal: 16, paddingVertical: 10, borderRadius: 8 },
  searchBtnText: { color: '#fff', fontWeight: 'bold' },
  card: {
    padding: 14,
    borderWidth: 1,
    borderColor: '#D5C8C3',
    borderRadius: 10,
    marginBottom: 10,
    backgroundColor: '#FCF9F7',
    flexDirection: 'row',
    gap: 12,
  },
  cover: { width: 70, height: 98, borderRadius: 6 },
  cardInfo: { flex: 1, gap: 4 },
  badge: { alignSelf: 'flex-start', backgroundColor: '#EBD6C8', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 10 },
  badgeText: { fontSize: 11, fontWeight: '700', color: '#342723' },
  bookTitle: { fontSize: 16, fontWeight: 'bold', color: '#2B211E', marginTop: 4 },
  meta: { color: '#6E625F', fontSize: 13 },
  status: { fontSize: 13, fontWeight: '600', marginTop: 2 },
  inStock: { color: '#3B7A57' },
  outStock: { color: '#B84A4A' },
  error: { color: '#B84A4A', textAlign: 'center' },
  empty: { color: '#6E625F', textAlign: 'center', marginTop: 20 },
  center: { marginVertical: 12 },
});
