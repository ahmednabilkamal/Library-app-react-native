import React from 'react';
import { TouchableOpacity, Text, View } from 'react-native';

import { Book } from '../../types/types';
import styles from './styles';

interface Props {
  book: Book;
  onPress: () => void;
}

const BookListItem: React.FC<Props> = React.memo(({ book, onPress }) => {
  return (
    <View style={styles.itemContainer}>
      <TouchableOpacity
        onPress={onPress}
        activeOpacity={1}
        style={styles.touchable}
      >
        <Text style={styles.title}>{book.title}</Text>
        <Text style={styles.author}>by {book.author}</Text>
        <Text style={styles.status}>Status: {book.status.toUpperCase()}</Text>
      </TouchableOpacity>
    </View>
  );
});

export { BookListItem };
