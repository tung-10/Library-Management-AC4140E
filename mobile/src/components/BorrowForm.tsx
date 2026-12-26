import React, { useState } from 'react';
import { Text, TextInput, TouchableOpacity, View } from 'react-native';
import { sendBorrow } from '../api';
import { commonStyles } from '../commonStyles';
import { Book, User } from '../types';

function getToday() {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${now.getFullYear()}-${month}-${day}`; // YYYY-MM-DD
}

type Props = {
  book: Book;
  user: User;
};

// Form gửi yêu cầu mượn sách
export default function BorrowForm({ book, user }: Props) {
  const [name, setName] = useState(user.full_name);
  const [email, setEmail] = useState('');
  const [borrowDate, setBorrowDate] = useState(getToday());
  const [borrowDays, setBorrowDays] = useState('14');
  const [note, setNote] = useState('');
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);

  const handleSubmit = async () => {
    setSending(true);
    try {
      const data = await sendBorrow({
        book_id: book.id,
        name,
        email,
        borrow_date: borrowDate,
        borrow_days: borrowDays,
        note,
      });
      setMessage(data.message);
      setNote('');
    } catch (e) {
      setMessage(e.message);
    }
    setSending(false);
  };

  return (
    <View style={commonStyles.box}>
      <Text style={commonStyles.title}>Đăng ký mượn sách</Text>
      {message ? <Text style={commonStyles.message}>{message}</Text> : null}

      <TextInput style={commonStyles.input} placeholder="Họ tên người mượn *" value={name} onChangeText={setName} />
      <TextInput
        style={commonStyles.input}
        placeholder="Email người mượn *"
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoCapitalize="none"
      />
      <Text style={commonStyles.label}>Ngày bắt đầu mượn (năm-tháng-ngày)</Text>
      <TextInput style={commonStyles.input} value={borrowDate} onChangeText={setBorrowDate} />
      <Text style={commonStyles.label}>Số ngày mượn (1 - 30)</Text>
      <TextInput
        style={commonStyles.input}
        value={borrowDays}
        onChangeText={setBorrowDays}
        keyboardType="number-pad"
      />
      <TextInput style={commonStyles.input} placeholder="Ghi chú" value={note} onChangeText={setNote} />

      <TouchableOpacity style={commonStyles.btn} onPress={handleSubmit} disabled={sending}>
        <Text style={commonStyles.btnText}>{sending ? 'Đang gửi...' : 'Gửi yêu cầu mượn'}</Text>
      </TouchableOpacity>
    </View>
  );
}
