import React, { useEffect, useState } from 'react';
import { Image, Modal, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { fetchFeaturedBook } from '../api';
import { commonStyles } from '../commonStyles';
import { SERVER_URL } from '../config';
import { Book } from '../types';

type Props = {
  onOpenBook: (code: string) => void;
};

// Popup quảng cáo nổi bật sau 60s

// Lưu việc đã đóng popup bằng AsyncStorage
export default function AdPopup({ onOpenBook }: Props) {
  const [book, setBook] = useState<Book | null>(null);

  const showPopup = async () => {
    try {
      const closed = await AsyncStorage.getItem('popup_closed');
      if (closed) return;

      const data = await fetchFeaturedBook();
      setBook(data.book);
    } catch (e) {
    }
  };

  useEffect(() => {
    const timer = setTimeout(showPopup, 60000);
    return () => clearTimeout(timer);
  }, []);

  const closePopup = () => {
    setBook(null);
    AsyncStorage.setItem('popup_closed', '1');
  };

  if (!book) return null;

  return (
    <Modal transparent animationType="fade" onRequestClose={closePopup}>
      <View style={styles.overlay}>
        <View style={styles.popup}>
          <TouchableOpacity style={styles.closeBtn} onPress={closePopup}>
            <Text style={styles.closeText}>✕</Text>
          </TouchableOpacity>
          <Text style={commonStyles.message}>Sách nổi bật tháng này</Text>
          <Image source={{ uri: SERVER_URL + book.cover_image }} style={styles.cover} />
          <Text style={styles.title}>{book.title}</Text>
          <Text style={commonStyles.note}>Tác giả: {book.author}</Text>
          <TouchableOpacity
            style={[commonStyles.btn, styles.detailBtn]}
            onPress={() => {
              setBook(null);
              onOpenBook(book.code);
            }}
          >
            <Text style={commonStyles.btnText}>Xem chi tiết</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: 'rgba(0, 0, 0, 0.6)' },
  popup: { width: 290, padding: 20, gap: 10, borderRadius: 12, alignItems: 'center', backgroundColor: '#fff' },
  closeBtn: { position: 'absolute', top: 6, right: 8, padding: 8 },
  closeText: { fontSize: 18, color: '#2B211E' },
  cover: { width: 130, height: 182, borderRadius: 8 },
  title: { fontSize: 18, fontWeight: 'bold', color: '#342723', textAlign: 'center' },
  detailBtn: { paddingHorizontal: 24 },
});
