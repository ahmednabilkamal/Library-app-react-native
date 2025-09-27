The library App contains my books list and its details.

- **Steps to Run the Project**:
    1- Clone the Repository: 
        git clone [repo-link]
    2- Install Dependencies
        npm install
    3- Run the app
        for Android: npx react-native run-android
        for iOS: npx react-native run-ios

- **Trade-offs.md **:
  - State Management: Zustand
    - Easy to read
    - Simple
    - Performance
    - Fast
    - Prevent unnecessary re-render
    - No need to create a provider
  
  - **How you handled optimistic updates, retries, and conflicts:**
    - Optimistic Update: When a user clicks 'Save', the updateBookOptimistic action first locally updates the book in the Zustand store with the new values and the client's current version (book.version).
  
    - Undo History: Before the optimistic update, the original book object is saved into a Zustand undoHistory Map.
  
    - Sync Operation: If saveBook succeeds, then the store updates the books list with the new book object returned by saveBook, which includes the server version.
  
    - Undo Action: If the user clicks 'Undo', then the local state is reverted to the copy from undoHistory function, and the item will be removed from undoHistory.
  
    - Conflict Detection: The sync.ts file detects a conflict if the clientBook.version is less than the serverBook.version. It rejects with a ConflictPayload function.


- **Architecture Diagram**:
  
  A[BooksList Screen] ->|Renders| B(ListItem Component)
  B -->|onPress| C[BookDetails Screen]
  C -->|Optimistic Update| D[Zustand] 
  C -->|Save Book| D 
  D -->|Saves original state| E(Undo History Map) 
  D -->|Calls| F[sync.ts (Mock API)] 
  F -->|On success| D 
  F -->|On 15% Failure| C 
  F -->|On Version Mismatch| C 
  D --|>|Renders filtered/sorted| A 
  D --|>|Renders current state| C 
  E -->|On Undo| D