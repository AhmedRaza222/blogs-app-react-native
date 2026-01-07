import React, { useEffect, useCallback, useState } from 'react';
import { View, FlatList, StyleSheet, ActivityIndicator, Text, SafeAreaView, StatusBar } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { RootState, AppDispatch } from '../store/store';
import { getBlogs, getTags, setPage, setTag, setSearchQuery, resetBlogs } from '../store/slices/blogSlice';
import { BlogCard } from '../components/BlogCard';
import { TagFilter } from '../components/TagFilter';
import { SearchBar } from '../components/SearchBar';
import { colors, spacing, typography } from '../theme/colors';
import { Blog } from '../types';

/**
 * The main Landing Screen of the application.
 * 
 * Responsibilities:
 * - Fetches initial data (tags and blogs).
 * - Manages search input with debouncing to prevent excessive API calls.
 * - Handles pull-to-refresh and infinite scroll pagination.
 * - Orchestrates the interaction between SearchBar, TagFilter, and BlogCard list.
 * - Displays appropriate loading, error, and empty states.
 */
export const HomeScreen = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { 
    items, 
    loading, 
    error, 
    page, 
    selectedTag, 
    searchQuery, 
    hasMore,
    tags,
    loadingTags,
   } = useSelector((state: RootState) => state.blogs);

  // Local state for debounce
  const [localSearch, setLocalSearch] = useState(searchQuery);

  useEffect(() => {
    // Initial fetch of tags and blogs
    dispatch(getTags());
    dispatch(getBlogs({ page: 1, tag: selectedTag || undefined, search: searchQuery }));
  }, [dispatch]); 

  // Debouncing search
  useEffect(() => {
    const handler = setTimeout(() => {
        if (localSearch !== searchQuery) {
            dispatch(setSearchQuery(localSearch));
        }
    }, 500); // 500ms debounce

    return () => clearTimeout(handler);
  }, [localSearch, searchQuery, dispatch]);

  // Fetch blogs when filters change (Tag or Debounced Search)
  useEffect(() => {
      // Avoid double fetching on mount (handled by initial effect)
      // We check if it's strictly a filter change
      // A simple way is to rely on the fact that setSearchQuery/setTag clears items.
      // But getBlogs handles the logic.
      // We want to skip this on the very first render if possible, but actually
      // the first render 'searchQuery' and 'selectedTag' are default.
      // The issue is distinguishing "Mount" from "Update".
      // However, redux state changes trigger this.
      // Efficient pattern:
      // Only fetch if NOT loading might be risky if we want to cancel previous?
      // createAsyncThunk aborts automatically? No.
      
      // Let's just run it. If items are empty (cleared by slice), we definitely need to fetch.
      if (items.length === 0 && !loading) {
         dispatch(getBlogs({ page: 1, tag: selectedTag || undefined, search: searchQuery }));
      }
  }, [dispatch, selectedTag, searchQuery, items.length, loading]);

  const loadMore = useCallback(() => {
    if (!loading && hasMore) {
      const nextPage = page + 1;
      dispatch(setPage(nextPage));
      dispatch(getBlogs({ page: nextPage, tag: selectedTag || undefined, search: searchQuery }));
    }
  }, [dispatch, loading, hasMore, page, selectedTag, searchQuery]);

  const handleRefresh = useCallback(() => {
    dispatch(resetBlogs());
    dispatch(getTags());
    dispatch(getBlogs({ page: 1, tag: selectedTag || undefined, search: searchQuery }));
  }, [dispatch, selectedTag, searchQuery]);

  const handleTagSelect = (tag: string | null) => {
    // Clear search when selecting a tag if desired? 
    // User said "search should be global... tag not selected".
    // Usually if I explicitly click a tag, I might want to clear search OR search inside tag.
    // Given the previous requirement, let's keep search if it exists?
    // Actually, user said "search should be global...". 
    // If I type "React" -> Global search.
    // If I click "Lifestyle" -> I probably expect Lifestyle posts.
    // Let's clear search when picking a tag to be safe.
    if (tag) {
        setLocalSearch(''); 
        dispatch(setSearchQuery(''));
    }
    dispatch(setTag(tag));
  };

  const handleSearch = (text: string) => {
    setLocalSearch(text);
  };

  const renderFooter = () => {
    if (!loading) return <View style={{ height: 20 }} />;
    return (
      <View style={styles.loaderContainer}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  };

  const renderItem = ({ item }: { item: Blog }) => (
    <BlogCard blog={item} onPress={() => {}} />
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={colors.background} />
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Blog World</Text>
      </View>
      
      <SearchBar value={localSearch} onChangeText={handleSearch} />
      
      <TagFilter 
        tags={tags} 
        selectedTag={selectedTag} 
        onSelectTag={handleTagSelect} 
        loading={loadingTags}
      />

      {loading && items.length === 0 ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      ) : error && items.length === 0 ? (
        <View style={styles.center}>
          <Text style={styles.errorText}>{error}</Text>
          <Text style={styles.retryText} onPress={handleRefresh}>Tap to Retry</Text>
        </View>
      ) : items.length === 0 ? (
        <View style={styles.center}>
           <Text style={styles.noDataText}>No blogs found matching your criteria.</Text>
           <Text style={styles.noDataSubText}>Try changing your search or filters.</Text>
        </View>
      ) : (
        <FlatList
          data={items}
          renderItem={renderItem}
          keyExtractor={(item) => item._id}
          contentContainerStyle={styles.list}
          style={styles.flatList}
          onEndReached={loadMore}
          onEndReachedThreshold={0.5}
          ListFooterComponent={items.length > 0 ? renderFooter : null}
          showsVerticalScrollIndicator={false}
          onRefresh={handleRefresh}
          refreshing={false}
        />
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    padding: spacing.m,
    paddingTop: spacing.s,
    backgroundColor: colors.background,
  },
  headerTitle: {
    ...typography.h1,
    color: colors.text,
  },
  list: {
    paddingBottom: spacing.xl,
  },
  loaderContainer: {
    paddingVertical: spacing.m,
    alignItems: 'center',
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorText: {
    color: colors.error,
    fontSize: 16,
    marginBottom: spacing.s,
  },
  retryText: {
    color: colors.primary,
    fontSize: 16,
    fontWeight: '600',
  },
  noDataText: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.text,
    marginBottom: spacing.s,
  },
  noDataSubText: {
     fontSize: 14,
     color: colors.textSecondary,
  },
  flatList: {
      flex: 1,
  },
});
