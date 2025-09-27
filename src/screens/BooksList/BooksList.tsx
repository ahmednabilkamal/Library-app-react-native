import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  TextInput,
  ActivityIndicator,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';

import { useBookStore } from '../../store/bookStore';
import { Book } from '../../types/types';
import { BookListItem } from '../../components';
import styles from './styles';

const BooksList: React.FC = () => {
  const onClick = useNavigation();
  const { books, isLoading, error, fetchBooks } = useBookStore();
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState<'title' | 'version'>('title');

  useEffect(() => {
    fetchBooks();
  }, [fetchBooks]);

  const onRefresh = useCallback(() => {
    fetchBooks(true);
  }, [fetchBooks]);

  const filteredAndSortedBooks = useMemo(() => {
    let filtered = books.filter(
      book =>
        book.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        book.author.toLowerCase().includes(searchTerm.toLowerCase()),
    );

    filtered.sort((a, b) => {
      if (sortBy === 'title') {
        return a.title.localeCompare(b.title);
      }
      return b.version - a.version;
    });

    return filtered;
  }, [books, searchTerm, sortBy]);

  const renderItem = ({ item }: { item: Book }) => (
    <BookListItem
      book={item}
      onPress={() =>
        onClick.navigate('BookDetails', {
          bookId: item.id,
          bookTitle: item?.title,
        })
      }
    />
  );

  const keyExtractor = (item: Book) => item.id;

  if (isLoading && books.length === 0) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="green" />
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorText}>Error: {error}</Text>
        <TouchableOpacity
          onPress={() => fetchBooks()}
          style={styles.retryButton}
        >
          <Text style={styles.retryButtonText}>Tap to Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <TextInput
        style={styles.searchInput}
        placeholder="Search by title or author..."
        value={searchTerm}
        onChangeText={setSearchTerm}
      />

      <View style={styles.sortContainer}>
        <Text>Sort By:</Text>
        <TouchableOpacity
          onPress={() => setSortBy('title')}
          style={[styles.sortButton, sortBy === 'title' && styles.activeSort]}
        >
          <Text style={sortBy === 'title' && styles.activeSortText}>Title</Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => setSortBy('version')}
          style={[styles.sortButton, sortBy === 'version' && styles.activeSort]}
        >
          <Text style={sortBy === 'version' && styles.activeSortText}>
            Last Updated
          </Text>
        </TouchableOpacity>
      </View>

      {filteredAndSortedBooks.length === 0 && (
        <View style={styles.center}>
          <Text>No books found.</Text>
        </View>
      )}

      <FlatList
        data={filteredAndSortedBooks}
        renderItem={renderItem}
        keyExtractor={keyExtractor}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl refreshing={isLoading} onRefresh={onRefresh} />
        }
      />
    </View>
  );
};

export { BooksList };
