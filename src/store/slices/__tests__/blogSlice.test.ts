import blogReducer, { 
    setPage, 
    setTag, 
    setSearchQuery, 
    resetBlogs, 
    getBlogs,
    getTags
  } from '../blogSlice';
  import { Blog } from '../../../types';
  
  jest.mock('../../../api/blogApi');
  
  describe('blogSlice', () => {
    const initialState = {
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
  
    it('should return initial state', () => {
      expect(blogReducer(undefined, { type: 'unknown' })).toEqual(initialState);
    });
  
    it('should handle setPage', () => {
      const nextState = blogReducer(initialState, setPage(2));
      expect(nextState.page).toEqual(2);
    });
  
    it('should handle setTag', () => {
      const stateWithItems = { ...initialState, items: [{ _id: '1' } as Blog], page: 2 };
      const nextState = blogReducer(stateWithItems, setTag('tech'));
      
      expect(nextState.selectedTag).toEqual('tech');
      expect(nextState.page).toEqual(1);
      expect(nextState.items).toEqual([]); // Should clear items
    });
  
    it('should handle setSearchQuery', () => {
      // Test global search clears tag
      const stateWithTag = { ...initialState, selectedTag: 'tech', page: 3 };
      const nextState = blogReducer(stateWithTag, setSearchQuery('query'));
      
      expect(nextState.searchQuery).toEqual('query');
      expect(nextState.selectedTag).toBeNull(); // Should clear tag
      expect(nextState.page).toEqual(1);
      expect(nextState.items).toEqual([]);
    });

    it('should handle setSearchQuery empty', () => {
        // Test clearing search does NOT necessarily clear tag if it was set? 
        // Logic says: if (payload.length > 0) clear tag.
        // So empty string shouldn't check that branch.
        const stateWithTag = { ...initialState, selectedTag: 'tech' };
        const nextState = blogReducer(stateWithTag, setSearchQuery(''));
        
        expect(nextState.searchQuery).toEqual('');
        expect(nextState.selectedTag).toEqual('tech'); // Should remain
    });
  
    it('should handle resetBlogs', () => {
      const dirtyState = { ...initialState, items: [{_id: '1'} as Blog], page: 5, hasMore: false };
      const nextState = blogReducer(dirtyState, resetBlogs());
      
      expect(nextState.items).toEqual([]);
      expect(nextState.page).toEqual(1);
      expect(nextState.hasMore).toEqual(true);
    });
  
    // Async Thunk matching can be tricky without a store mock, 
    // but testing the reducers for fulfilled/pending is valuable.
    
    it('should set loading true on getBlogs.pending', () => {
      const action = { type: getBlogs.pending.type };
      const nextState = blogReducer(initialState, action);
      expect(nextState.loading).toBe(true);
      expect(nextState.error).toBeNull();
    });
  
    it('should update state on getBlogs.fulfilled (initial page)', () => {
      const payload = {
        data: [{ _id: '1', title: 'Blog 1' } as Blog],
        pagination: { total: 1, page: 1, limit: 10, pages: 1 }
      };
      
      const action = { type: getBlogs.fulfilled.type, payload };
      const nextState = blogReducer(initialState, action);
      
      expect(nextState.loading).toBe(false);
      expect(nextState.items).toEqual(payload.data);
      expect(nextState.hasMore).toBe(false); // 1 page total, curr page 1 -> no more
    });

    it('should append items on getBlogs.fulfilled (next page)', () => {
        const initialStateWithItems = {
            ...initialState,
            items: [{ _id: '1', title: 'Blog 1' } as Blog],
            page: 2
        };

        const payload = {
          data: [{ _id: '2', title: 'Blog 2' } as Blog],
          pagination: { total: 2, page: 2, limit: 10, pages: 2 }
        };
        
        const action = { type: getBlogs.fulfilled.type, payload };
        const nextState = blogReducer(initialStateWithItems, action);
        
        expect(nextState.items).toHaveLength(2);
        expect(nextState.items[1]._id).toEqual('2');
    });

    it('should set loadingTags true on getTags.pending', () => {
        const action = { type: getTags.pending.type };
        const nextState = blogReducer(initialState, action);
        expect(nextState.loadingTags).toBe(true);
    });

    it('should set tags on getTags.fulfilled', () => {
        const payload = ['Tech', 'Life'];
        const action = { type: getTags.fulfilled.type, payload };
        const nextState = blogReducer(initialState, action);
        
        expect(nextState.loadingTags).toBe(false);
        expect(nextState.tags).toEqual(payload);
    });
  });
