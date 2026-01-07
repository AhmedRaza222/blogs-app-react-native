import React, { useRef, useState } from 'react';
import { ScrollView, Text, TouchableOpacity, StyleSheet, ActivityIndicator, View, LayoutChangeEvent, NativeSyntheticEvent, NativeScrollEvent } from 'react-native';
import { colors, spacing } from '../theme/colors';

interface TagFilterProps {
  tags: string[];
  selectedTag: string | null;
  onSelectTag: (tag: string | null) => void;
  loading?: boolean;
}

/**
 * A horizontal scrollable list of tags for filtering blogs.
 * 
 * Features:
 * - Displays an 'All' option by default.
 * - Highlights the currently selected tag.
 * - Shows interactive '‹' and '›' arrows for navigation when content overflows.
 * - Handles horizontal scrolling state to toggle arrow visibility.
 */
export const TagFilter: React.FC<TagFilterProps> = ({ tags, selectedTag, onSelectTag, loading }) => {
  const scrollViewRef = useRef<ScrollView>(null);
  const [scrollX, setScrollX] = useState(0);
  const [contentWidth, setContentWidth] = useState(0);
  const [layoutWidth, setLayoutWidth] = useState(0);

  const handleScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    setScrollX(event.nativeEvent.contentOffset.x);
  };

  const handleContentSizeChange = (width: number) => {
    setContentWidth(width);
  };

  const handleLayout = (event: LayoutChangeEvent) => {
    setLayoutWidth(event.nativeEvent.layout.width);
  };

  const scrollRight = () => {
    if (scrollViewRef.current) {
        // Scroll by a fixed amount approx half screen or 150
        scrollViewRef.current.scrollTo({ x: scrollX + 150, animated: true });
    }
  };

  const scrollLeft = () => {
      if (scrollViewRef.current) {
          scrollViewRef.current.scrollTo({ x: scrollX - 150, animated: true });
      }
  };

  // Determine visibility with a small buffer
  const showLeftArrow = scrollX > 10;
  // contentWidth sometimes needs a valid value. If 0, don't show right arrow yet.
  const showRightArrow = contentWidth > layoutWidth && scrollX < (contentWidth - layoutWidth - 10);

  if (loading) {
     return (
        <View style={styles.loadingContainer}>
            <ActivityIndicator size="small" color={colors.primary} />
        </View>
     )
  }

  return (
    <View style={styles.wrapper}>
      <ScrollView 
        ref={scrollViewRef}
        horizontal 
        showsHorizontalScrollIndicator={false} 
        contentContainerStyle={styles.container}
        style={styles.scrollView}
        onScroll={handleScroll}
        scrollEventThrottle={16}
        onContentSizeChange={handleContentSizeChange}
        onLayout={handleLayout}
      >
        <TouchableOpacity
          style={[styles.tag, selectedTag === null && styles.selectedTag]}
          onPress={() => onSelectTag(null)}
        >
          <Text style={[styles.tagText, selectedTag === null && styles.selectedTagText]}>
            All
          </Text>
        </TouchableOpacity>

        {tags.map((tag) => {
          const isSelected = tag === selectedTag;
          return (
            <TouchableOpacity
              key={tag}
              style={[styles.tag, isSelected && styles.selectedTag]}
              onPress={() => onSelectTag(tag)}
            >
              <Text style={[styles.tagText, isSelected && styles.selectedTagText]}>
                {tag}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
      
      {showLeftArrow && (
        <TouchableOpacity style={styles.arrowContainerLeft} onPress={scrollLeft}>
             <Text style={styles.arrow}>‹</Text>
        </TouchableOpacity>
      )}

      {showRightArrow && (
        <TouchableOpacity style={styles.arrowContainerRight} onPress={scrollRight}>
             <Text style={styles.arrow}>›</Text>
        </TouchableOpacity>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    marginBottom: spacing.s,
    position: 'relative',
  },
  scrollView: {
    height: 40,
    flexGrow: 0,
  },
  container: {
    paddingLeft: spacing.m,
    paddingRight: spacing.xl, // Extra space for the arrow
    alignItems: 'center',
    height: '100%', 
  },
  loadingContainer: {
      height: 40,
      justifyContent: 'center',
      alignItems: 'center',
      marginBottom: spacing.s,
  },
  arrowContainerLeft: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: spacing.s,
    backgroundColor: 'rgba(255,255,255,0.9)', // slightly more opaque
    zIndex: 10,
    borderTopRightRadius: 8,
    borderBottomRightRadius: 8,
  },
  arrowContainerRight: {
    position: 'absolute',
    right: 0,
    top: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: spacing.s,
    backgroundColor: 'rgba(255,255,255,0.9)',
    zIndex: 10,
    borderTopLeftRadius: 8,
    borderBottomLeftRadius: 8,
  },
  arrow: {
    fontSize: 24,
    color: colors.textSecondary,
    fontWeight: 'bold',
    marginTop: -2, 
  },
  tag: {
    paddingHorizontal: spacing.m,
    height: 32,
    justifyContent: 'center',
    borderRadius: 16,
    backgroundColor: colors.white,
    marginRight: spacing.s,
    borderWidth: 1,
    borderColor: colors.border,
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  selectedTag: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  tagText: {
    color: colors.text,
    fontWeight: '600',
    fontSize: 14,
    textTransform: 'capitalize',
  },
  selectedTagText: {
    color: colors.white,
  },
});
