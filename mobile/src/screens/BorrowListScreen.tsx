import React, { useContext, useEffect, useState } from 'react';
import { ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { acceptBorrow, deleteBorrow, fetchBorrows, rejectBorrow } from '../api';
import { commonStyles } from '../commonStyles';
import { confirmDelete } from '../confirm';
import { Borrow } from '../types';
import { UserContext } from '../UserContext';

function getStatusText(borrow: Borrow) {
  if (borrow.status === 'pending') return 'Chờ duyệt';
  if (borrow.status === 'rejected') return 'Từ chối';
  if (borrow.remainingDays < 0) return `Đã duyệt: quá hạn ${-borrow.remainingDays} ngày`;
  return `Đã duyệt: còn ${borrow.remainingDays} ngày (hạn trả ${borrow.due_date})`;
}

// Tab quản lý phiếu mượn sách
export default function BorrowListScreen() {
  const { user } = useContext(UserContext);
  const isAdmin = user.role === 'admin';
  const [borrows, setBorrows] = useState<Borrow[]>([]);
  const [message, setMessage] = useState('');

  const loadBorrows = async () => {
    try {
      const result = await fetchBorrows();
      setBorrows(result.data);
    } catch (e) {
      setMessage(e.message);
    }
  };

  useEffect(() => {
    loadBorrows();
  }, []);

  // Thực hiện hành động rồi load lại danh sách
  const runAction = async (action: (id: number) => Promise<any>, id: number) => {
    try {
      const data = await action(id);
      setMessage(data.message);
      await loadBorrows();
    } catch (e) {
      setMessage(e.message);
    }
  };

  return (
    <ScrollView contentContainerStyle={commonStyles.container}>
      {message ? <Text style={commonStyles.message}>{message}</Text> : null}
      {borrows.length === 0 ? <Text style={commonStyles.note}>Chưa có phiếu mượn nào.</Text> : null}

      {borrows.map((borrow) => (
        <View key={borrow.id} style={commonStyles.box}>
          <Text style={commonStyles.itemTitle}>{borrow.book_title}</Text>
          {isAdmin ? (
            <Text style={commonStyles.text}>
              Người mượn: {borrow.borrower_name} ({borrow.username})
            </Text>
          ) : null}
          <Text style={commonStyles.text}>
            Mượn từ {borrow.borrow_date}, {borrow.borrow_days} ngày
          </Text>
          {borrow.note ? <Text style={commonStyles.note}>Ghi chú: {borrow.note}</Text> : null}
          <Text style={commonStyles.message}>{getStatusText(borrow)}</Text>

          <View style={commonStyles.row}>
            {isAdmin && borrow.status === 'pending' ? (
              <>
                <TouchableOpacity
                  style={[commonStyles.smallBtn, commonStyles.acceptBtn]}
                  onPress={() => runAction(acceptBorrow, borrow.id)}
                >
                  <Text style={commonStyles.smallBtnText}>Duyệt</Text>
                </TouchableOpacity>
                <TouchableOpacity style={commonStyles.smallBtn} onPress={() => runAction(rejectBorrow, borrow.id)}>
                  <Text style={commonStyles.smallBtnText}>Từ chối phiếu</Text>
                </TouchableOpacity>
              </>
            ) : null}
            {isAdmin || borrow.status === 'rejected' ? (
              <TouchableOpacity
                style={[commonStyles.smallBtn, commonStyles.dangerBtn]}
                onPress={() => confirmDelete('Xóa phiếu mượn này?', () => runAction(deleteBorrow, borrow.id))}
              >
                <Text style={commonStyles.smallBtnText}>Xóa</Text>
              </TouchableOpacity>
            ) : null}
          </View>
        </View>
      ))}
    </ScrollView>
  );
}
