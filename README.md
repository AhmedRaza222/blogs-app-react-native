# Blog App - React Native Assessment

We created this project as a assessment, React Native application to demonstrate practices in mobile development, state management, and testing.

## Getting Started

Follow these instructions to set up and run the project on your local machine.

### Prerequisites

- **Node.js** (>= 20, developed with v25.2.1)
- **npm** or **yarn**
- **CocoaPods** (for iOS)
- **Android Studio** / **Xcode** (for emulators/simulators)

### Installation

1. **Clone the repository:**

   ```sh
   git clone <repository_url>
   cd blogs-app-react-native
   ```

2. **Install dependencies:**

   ```sh
   npm install
   # or
   yarn install
   ```

3. **Install iOS Pods (Mac only):**
   ```sh
   cd ios && pod install && cd ..
   ```

### Running the App

1. **Start Metro Bundler:**

   ```sh
   npm start
   ```

2. **Run on Android:**

   ```sh
   npm run android
   ```

3. **Run on iOS:**
   ```sh
   npm run ios
   ```

### Running Tests

We have included a comprehensive test suite covering Unit and Snapshot tests.

```sh
npm test
```

---

## Architecture & approach

### 1. Architecture: Redux Toolkit Pattern & TypeScript

We are using **Redux Toolkit** to manage global state, effectively separating UI logic from business logic. We also utilized **TypeScript** throughout the codebase to ensure robust type checking and reduce runtime errors.

- **Store** (`src/store/store.ts`): The central state container.
- **Slice** (`src/store/slices/blogSlice.ts`):
  - **State**: Manages `items` (blog list), `loading`, `error`, `page` (pagination), `searchQuery`, and `selectedTag`.
  - **Async Thunks**: `getBlogs` and `getTags` handle side effects (API calls). They dispatch `pending`, `fulfilled`, and `rejected` actions automatically.
  - **Pagination Logic**: When `getBlogs.fulfilled` triggers, we check if `page === 1`. If so, we **replace** the list; if `page > 1`, we **append** to the existing list.

### 2. Networking Layer

- **API Client** (`src/api/blogApi.ts`):
  - Uses **Axios** for HTTP requests.
  - **Emulator Handler**: Includes a helper to automatically swap `localhost` to `10.0.2.2` when running on Android Emulators, ensuring the API works across both platforms.
  - **Environment Variables**: Uses `react-native-dotenv` to inject the `API_URL` safely.

### 3. Core Features Implementation

#### A. Infinite Scroll (Pagination)

- **Component**: `FlatList` in `HomeScreen.tsx`.
- **Logic**:
  - We use the `onEndReached` prop to detect when the user scrolls to the bottom.
  - It triggers `loadMore`, which increments the Redux `page` state and dispatches `getBlogs` for the next page.
  - **Safety Check**: We only load more if `!loading` and `hasMore` is true, preventing duplicate requests.

#### B. Debounced Search

- **Problem**: Searching on every keystroke causes excessive API calls and UI performance issues.
- **Solution**:
  - We maintain a `localSearch` state in `HomeScreen` for immediate UI feedback (typing).
  - A `useEffect` hook with a `setTimeout` of **500ms** waits for the user to stop typing before dispatching the actual `setSearchQuery` action to Redux.

#### C. Smart Tag Filter

- **Component**: `TagFilter.tsx`.
- **Interaction**: horizontal `ScrollView`.
- **Visual Engineering**:
  - Uses `onScroll` and `onContentSizeChange` to calculate if the content overflows the screen width.
  - **Dynamic Arrows**: Renders floating `‹` and `›` buttons only when necessary (e.g., Right arrow hides if you scroll to the very end).
  - Clicking an arrow programmatically scrolls the view by a fixed distance (`scrollTo`).

#### D. Pull-to-Refresh

- **Logic**: The `FlatList`'s `onRefresh` prop triggers a `handleRefresh` function.
- **Action**: It dispatches `resetBlogs()` (clearing the list) followed immediately by fetching page 1, ensuring a clean state reload.

### 4. Testing Strategy

- **Unit Tests** (`src/api/__tests__`, `src/store/slices/__tests__`):

  - We used **Manual Mocks** for Axios. This intercepts network requests during tests so we don't hit the real backend.
  - Verifies that Redux state updates correctly (e.g., loading turns true, data populates).

- **Snapshot & Component Tests** (`src/components/__tests__`):
  - Although component testing was mentioned as optional, we proactively implemented **Snapshot Tests** using `react-test-renderer`. This ensures that UI components like `BlogCard` are rendered correctly and any unintended visual regressions are caught immediately.
