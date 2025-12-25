import React from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity } from 'react-native';
import { Blog } from '../types';
import { colors, spacing, typography } from '../theme/colors';

interface BlogCardProps {
  blog: Blog;
  onPress: () => void;
}

export const BlogCard: React.FC<BlogCardProps> = ({ blog, onPress }) => {
  // Construct full name if first/last available
  const authorName = blog.author 
    ? `${blog.author.first_name || ''} ${blog.author.last_name || ''}`.trim()
    : 'Unknown Author';

  return (
    <TouchableOpacity
      style={styles.card}
      onPress={onPress}
      activeOpacity={0.9}
    >
      {/* Fallback image logic or remove if no image supported yet from backend */}
      {blog.imageUrl || blog.author?.profile_pic_url ? (
        <Image 
            source={{ uri: blog.imageUrl || blog.author.profile_pic_url }} 
            style={styles.image} 
            resizeMode="cover" 
        />
      ) : null}
      
      <View style={styles.content}>
        <View style={styles.header}>
            <Text style={styles.author}>{authorName}</Text>
            <Text style={styles.date}>{new Date(blog.created_date).toLocaleDateString()}</Text>
        </View>
        
        <Text style={styles.title} numberOfLines={2}>{blog.title}</Text>
        <Text style={styles.subtitle} numberOfLines={3}>{blog.sub_title}</Text>
        
        <View style={styles.tagsContainer}>
          {blog.tags && blog.tags.slice(0, 3).map((tag, index) => (
            <View key={index} style={styles.tag}>
              <Text style={styles.tagText}>#{tag}</Text>
            </View>
          ))}
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderRadius: 16,
    marginHorizontal: spacing.m,
    marginBottom: spacing.m,
    overflow: 'hidden',
    shadowColor: colors.shadow,
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 5,
    borderWidth: 1,
    borderColor: colors.border,
  },
  image: {
    width: '100%',
    height: 180,
    backgroundColor: colors.background,
  },
  content: {
    padding: spacing.m,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.s,
    alignItems: 'center',
  },
  author: {
    ...typography.caption,
    color: colors.primary,
    fontWeight: '600',
  },
  date: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  title: {
    ...typography.h3,
    marginBottom: spacing.xs,
    color: colors.text,
  },
  subtitle: {
    ...typography.body,
    color: colors.textSecondary,
    marginBottom: spacing.m,
    lineHeight: 22,
  },
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  tag: {
    backgroundColor: colors.background,
    paddingHorizontal: spacing.s,
    paddingVertical: spacing.xs,
    borderRadius: 8,
    marginRight: spacing.s,
    marginBottom: spacing.xs,
  },
  tagText: {
    fontSize: 12,
    color: colors.textSecondary,
    fontWeight: '500',
  },
});
