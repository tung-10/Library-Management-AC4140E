import React, { useContext, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { fetchBookDetail, sendComment } from '../api';
import BorrowForm from '../components/BorrowForm';
import { SERVER_URL } from '../config';
import { Book, Comment } from '../types';
import { UserContext } from '../UserContext';

export default function BookDetailScreen({ navigation, route }: any) {
  const { user } = useContext(UserContext);
  const { code } = route.params;
  const [book, setBook] = useState<Book | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);

  const [name, setName] = useState(user ? (user.full_name || user.username) : '');
  const [email, setEmail] = useState('');
  const [rating, setRating] = useState(5);
  const [content, setContent] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');

  const loadDetail = async () => {
    try {
      const data = await fetchBookDetail(code);
      setBook(data.book);
      setComments(data.comments);
    } catch (e) {
      setStatusMsg('Không tải được sách: ' + e.message);
    }
  };

  useEffect(() => {
    loadDetail();
  }, []);

  const handleSubmitComment = async () => {
    if (!name.trim() || !email.trim() || !content.trim()) {
      setStatusMsg('Vui lòng nhập đầy đủ Tên, Email và Nội dung bình luận.');
      return;
    }

    setSubmitting(true);
    setStatusMsg('');
    try {
      await sendComment(code, {
        name: name.trim(),
        email: email.trim(),
        rating,
        content: content.trim(),
      });
      setContent('');
      setStatusMsg('Đã gửi bình luận thành công!');
      await loadDetail();
    } catch (e) {
      setStatusMsg(e.message);
    }
    setSubmitting(false);
  };

  if (!book) {
    return (
      <View style={styles.container}>
        {statusMsg ? <Text>{statusMsg}</Text> : <ActivityIndicator size="large" color="#B86B4B" />}
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.box}>
        <Image source={{ uri: SERVER_URL + book.cover_image }} style={styles.cover} />
        <Text style={styles.title}>{book.title}</Text>
        <Text style={styles.item}>Mã sách: {book.code}</Text>
        <Text style={styles.item}>Tác giả: {book.author}</Text>
        <Text style={styles.item}>Thể loại: {book.category}</Text>
        <Text style={styles.item}>Nhà xuất bản: {book.publisher} ({book.year})</Text>
        <Text style={styles.item}>Số lượng còn: {book.quantity}</Text>
        <Text style={styles.desc}>{book.description}</Text>
      </View>

      {user && book.quantity > 0 ? <BorrowForm book={book} user={user} /> : null}
      {user && book.quantity <= 0 ? <Text style={styles.empty}>Sách hiện đã hết, chưa thể mượn.</Text> : null}
      {!user ? (
        <TouchableOpacity style={styles.submitBtn} onPress={() => navigation.navigate('Login')}>
          <Text style={styles.submitBtnText}>Đăng nhập để mượn sách</Text>
        </TouchableOpacity>
      ) : null}

      <View style={styles.box}>
        <Text style={styles.sectionTitle}>Bình luận &amp; Đánh giá</Text>

        {statusMsg ? <Text style={styles.statusMsg}>{statusMsg}</Text> : null}

        <TextInput
          style={styles.input}
          placeholder="Tên của bạn *"
          value={name}
          onChangeText={setName}
        />
        <TextInput
          style={styles.input}
          placeholder="Email *"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
        />

        <Text style={styles.ratingLabel}>Điểm đánh giá: {rating}/5 {'\u2605'} </Text>
        <View style={styles.ratingRow}>
          {[1, 2, 3, 4, 5].map((star) => (
            <TouchableOpacity
              key={star}
              style={[styles.starBtn, rating >= star && styles.starBtnActive]}
              onPress={() => setRating(star)}
            >
              <Text style={[styles.starText, rating >= star && styles.starTextActive]}>{'\u2605'}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <TextInput
          style={[styles.input, styles.textArea]}
          placeholder="Nội dung bình luận *"
          value={content}
          onChangeText={setContent}
          multiline
        />

        <TouchableOpacity
          style={[styles.submitBtn, submitting && styles.btnDisabled]}
          onPress={handleSubmitComment}
          disabled={submitting}
        >
          <Text style={styles.submitBtnText}>
            {submitting ? 'Đang gửi...' : 'Gửi bình luận'}
          </Text>
        </TouchableOpacity>
      </View>

      <View style={styles.box}>
        <Text style={styles.sectionTitle}>Đánh giá công khai ({comments.length})</Text>
        {comments.length === 0 ? (
          <Text style={styles.empty}>Chưa có bình luận nào.</Text>
        ) : (
          comments.map((c) => (
            <View key={c.id} style={styles.commentItem}>
              <View style={styles.commentHeader}>
                <Text style={styles.commentAuthor}>{c.name}</Text>
                <Text style={styles.commentStars}>{'\u2605'.repeat(c.rating)} ({c.rating}/5)</Text>
              </View>
              <Text style={styles.commentContent}>{c.content}</Text>
              <Text style={styles.commentDate}>{c.created_at}</Text>
            </View>
          ))
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, gap: 14 },
  cover: { width: 150, height: 210, borderRadius: 8, alignSelf: 'center' },
  box: {
    padding: 16,
    borderWidth: 1,
    borderColor: '#D5C8C3',
    borderRadius: 10,
    backgroundColor: '#FCF9F7',
    gap: 8,
  },
  title: { fontSize: 20, fontWeight: 'bold', color: '#342723' },
  sectionTitle: { fontSize: 17, fontWeight: 'bold', color: '#342723', marginBottom: 4 },
  item: { fontSize: 14, color: '#2B211E' },
  desc: { fontSize: 14, color: '#6E625F', marginTop: 6, lineHeight: 20 },
  input: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#D5C8C3',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  textArea: { height: 80, textAlignVertical: 'top' },
  ratingLabel: { fontSize: 14, fontWeight: '600', color: '#2B211E' },
  ratingRow: { flexDirection: 'row', gap: 8 },
  starBtn: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#D5C8C3',
    backgroundColor: '#fff',
  },
  starBtnActive: { backgroundColor: '#fef3c7', borderColor: '#f59e0b' },
  starText: { fontSize: 18, color: '#9ca3af' },
  starTextActive: { color: '#f59e0b' },
  submitBtn: { backgroundColor: '#B86B4B', paddingVertical: 11, borderRadius: 8, alignItems: 'center' },
  btnDisabled: { opacity: 0.6 },
  submitBtnText: { color: '#fff', fontWeight: 'bold' },
  statusMsg: { fontSize: 13, color: '#B86B4B', fontWeight: '600' },
  empty: { color: '#6E625F', fontStyle: 'italic' },
  commentItem: { borderBottomWidth: 1, borderBottomColor: '#EBD6C8', paddingVertical: 8, gap: 4 },
  commentHeader: { flexDirection: 'row', justifyContent: 'space-between' },
  commentAuthor: { fontWeight: 'bold', color: '#2B211E' },
  commentStars: { color: '#d97706', fontWeight: '600' },
  commentContent: { color: '#2B211E', fontSize: 14 },
  commentDate: { color: '#6E625F', fontSize: 11 },
});
