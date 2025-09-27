import { StackScreenProps } from '@react-navigation/stack';

export type RootStackParamList = {
  Library: undefined;
  BookDetail: { bookId: string };
};

export type LibraryScreenNavigationProp = StackScreenProps<
  RootStackParamList,
  'Library'
>['navigation'];
export type BookDetailScreenNavigationProp = StackScreenProps<
  RootStackParamList,
  'BookDetail'
>['navigation'];

export type BookDetailScreenRouteProp = StackScreenProps<
  RootStackParamList,
  'BookDetail'
>['route'];
export type BookStatus = 'unread' | 'reading' | 'done';

export interface Book {
  id: string;
  title: string;
  author: string;
  status: BookStatus;
  notes: string;
  version: number;
}

export interface ConflictPayload {
  serverBook: Book;
  clientBook: Book;
}
