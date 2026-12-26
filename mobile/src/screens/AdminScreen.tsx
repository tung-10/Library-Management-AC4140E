import React, { useEffect, useState } from 'react';
import { ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { deleteBook, deleteComment, deleteContact, fetchAdminData, fetchBooks } from '../api';
import { commonStyles } from '../commonStyles';
import { confirmDelete } from '../confirm';
import { Book, Comment, Contact } from '../types';

export default function AdminScreen({ navigation }: any) {
  const [tab, setTab] = useState('books');
  const [totalViews, setTotalViews] = useState(0);
  const [books, setBooks] = useState<Book[]>([]);
  const [comments, setComments] = useState<Comment[]>([]);
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [message, setMessage] = useState('');

  const loadData = async () => {
    try {
      const data = await fetchAdminData();
      setTotalViews(data.totalViews);
      setComments(data.comments);
      setContacts(data.contacts);

      const result = await fetchBooks('');
      setBooks(result.data);
    } catch (e) {
      setMessage(e.message);
    }
  };

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', loadData);
    return unsubscribe;
  }, [navigation]);

  const handleDelete = (question: string, action: (id: number) => Promise<any>, id: number) => {
    confirmDelete(question, async () => {
      try {
        const data = await action(id);
        setMessage(data.message);
        await loadData();
      } catch (e) {
        setMessage(e.message);
      }
    });
  };

  const tabs = [
    { key: 'books', label: `Sách (${books.length})` },
    { key: 'comments', label: `Bình luận (${comments.length})` },
    { key: 'contacts', label: `Liên hệ (${contacts.length})` },
  ];

  return (
    <ScrollView contentContainerStyle={commonStyles.container}>
      <View style={commonStyles.box}>
        <Text style={commonStyles.title}>Tổng lượt xem website: {totalViews}</Text>
      </View>

      <View style={commonStyles.row}>
        {tabs.map((item) => (
          <TouchableOpacity
            key={item.key}
            style={[commonStyles.smallBtn, tab === item.key && { backgroundColor: '#B86B4B' }]}
            onPress={() => setTab(item.key)}
          >
            <Text style={commonStyles.smallBtnText}>{item.label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {message ? <Text style={commonStyles.message}>{message}</Text> : null}

      {tab === 'books' ? (
        <>
          <TouchableOpacity style={commonStyles.btn} onPress={() => navigation.navigate('BookForm', { book: null })}>
            <Text style={commonStyles.btnText}>+ Thêm sách</Text>
          </TouchableOpacity>
          {books.map((book) => (
            <View key={book.id} style={commonStyles.box}>
              <Text style={commonStyles.itemTitle}>{book.title}</Text>
              <Text style={commonStyles.note}>
                {book.code} | {book.author} | Còn {book.quantity} cuốn
              </Text>
              <View style={commonStyles.row}>
                <TouchableOpacity
                  style={commonStyles.smallBtn}
                  onPress={() => navigation.navigate('BookForm', { book })}
                >
                  <Text style={commonStyles.smallBtnText}>Sửa</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[commonStyles.smallBtn, commonStyles.dangerBtn]}
                  onPress={() =>
                    handleDelete('Xóa sách này cùng bình luận và phiếu mượn liên quan?', deleteBook, book.id)
                  }
                >
                  <Text style={commonStyles.smallBtnText}>Xóa</Text>
                </TouchableOpacity>
              </View>
            </View>
          ))}
        </>
      ) : null}

      {tab === 'comments'
        ? comments.map((comment) => (
            <View key={comment.id} style={commonStyles.box}>
              <Text style={commonStyles.itemTitle}>{comment.book_title}</Text>
              <Text style={commonStyles.note}>
                {comment.name} ({comment.email}) - {comment.rating}/5 {'\u2605'}
              </Text>
              <Text style={commonStyles.text}>{comment.content}</Text>
              <View style={commonStyles.row}>
                <TouchableOpacity
                  style={[commonStyles.smallBtn, commonStyles.dangerBtn]}
                  onPress={() => handleDelete('Xóa bình luận này?', deleteComment, comment.id)}
                >
                  <Text style={commonStyles.smallBtnText}>Xóa</Text>
                </TouchableOpacity>
              </View>
            </View>
          ))
        : null}

      {tab === 'contacts'
        ? contacts.map((contact) => (
            <View key={contact.id} style={commonStyles.box}>
              <Text style={commonStyles.itemTitle}>{contact.subject || 'Không có tiêu đề'}</Text>
              <Text style={commonStyles.note}>
                {contact.name} ({contact.email})
              </Text>
              <Text style={commonStyles.text}>{contact.message}</Text>
              <View style={commonStyles.row}>
                <TouchableOpacity
                  style={[commonStyles.smallBtn, commonStyles.dangerBtn]}
                  onPress={() => handleDelete('Xóa ý kiến này?', deleteContact, contact.id)}
                >
                  <Text style={commonStyles.smallBtnText}>Xóa</Text>
                </TouchableOpacity>
              </View>
            </View>
          ))
        : null}
    </ScrollView>
  );
}
