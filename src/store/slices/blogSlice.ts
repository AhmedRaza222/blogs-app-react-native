import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { Blog, BlogsAPIResponse } from '../../types';
import { fetchBlogs, fetchTags } from '../../api/blogApi';

interface BlogState {
  items: Blog[];
  loading: boolean;
  error: string | null;
  page: number;
  totalPages: number;
  selectedTag: string | null;
  searchQuery: string;
  hasMore: boolean;
  
  // Tags state
  tags: string[];
  loadingTags: boolean;
  tagsError: string | null;
}

const initialState: BlogState = {
  items: [],
  loading: false,
  error: null,
  page: 1,
  totalPages: 1,
  selectedTag: null,
  searchQuery: '',
  hasMore: true,
  
  tags: [],
  loadingTags: false,
  tagsError: null,
};

/**
 * Async thunk to fetch blogs with pagination, tag filtering, and search.
 * Dispatches pending, fulfilled, and rejected actions.
 */
export const getBlogs = createAsyncThunk(
  'blogs/getBlogs',
  async (
    { page, tag, search }: { page: number; tag?: string; search?: string },
    { rejectWithValue }
  ) => {
    try {
      const response = await fetchBlogs(page, 10, tag, search);
      return response;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to fetch blogs');
    }
  }
);

/**
 * Async thunk to fetch the list of available tags.
 */
export const getTags = createAsyncThunk(
  'blogs/getTags',
  async (_, { rejectWithValue }) => {
    try {
      const tags = await fetchTags();
      return tags;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to fetch tags');
    }
  }
);

const blogSlice = createSlice({
  name: 'blogs',
  initialState,
  reducers: {
    /** Sets the current page number for pagination. */
    setPage: (state, action: PayloadAction<number>) => {
      state.page = action.payload;
    },
    /** 
     * Sets the current tag filter. 
     * Resets page to 1 and clears existing items to trigger a fresh fetch.
     */
    setTag: (state, action: PayloadAction<string | null>) => {
      state.selectedTag = action.payload;
      state.page = 1;
      state.items = []; // Clear items when filter changes
    },
    /**
     * Sets the search query.
     * Clears selected tag if search is active (global search).
     * Resets page to 1 and clears existing items.
     */
    setSearchQuery: (state, action: PayloadAction<string>) => {
      state.searchQuery = action.payload;
      if (action.payload.length > 0) {
        state.selectedTag = null; // Clear tag filter for global search
      }
      state.page = 1;
      state.items = [];
    },
    /** Resets the blog list to initial state. */
    resetBlogs: (state) => {
      state.items = [];
      state.page = 1;
      state.hasMore = true;
    }
  },
  extraReducers: (builder) => {
    builder
      // getBlogs lifecycle
      .addCase(getBlogs.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getBlogs.fulfilled, (state, action: PayloadAction<BlogsAPIResponse>) => {
        state.loading = false;
        
        const { data, pagination } = action.payload;

        if (state.page === 1) {
            state.items = data;
        } else {
            // Append new items, filtering distinct ones just in case
            const newItems = data.filter(
                (newItem) => !state.items.some((item) => item._id === newItem._id)
            );
            state.items = [...state.items, ...newItems];
        }
        
        state.totalPages = pagination.pages;
        state.hasMore = state.page < state.totalPages;
      })
      .addCase(getBlogs.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      // getTags lifecycle
      .addCase(getTags.pending, (state) => {
        state.loadingTags = true;
        state.tagsError = null;
      })
      .addCase(getTags.fulfilled, (state, action: PayloadAction<string[]>) => {
        state.loadingTags = false;
        state.tags = action.payload;
      })
      .addCase(getTags.rejected, (state, action) => {
        state.loadingTags = false;
        state.tagsError = action.payload as string;
      });
  },
});

export const { setPage, setTag, setSearchQuery, resetBlogs } = blogSlice.actions;
export default blogSlice.reducer;
