export const colors = {
  primary: '#2563EB', // A vibrant blue
  background: '#F3F4F6', // Light gray background
  card: '#FFFFFF',
  text: '#1F2937', // Dark gray for text
  textSecondary: '#6B7280', // Medium gray for subtitles
  border: '#E5E7EB',
  error: '#EF4444',
  white: '#FFFFFF',
  black: '#000000',
  accent: '#10B981', // Emerald green for tags or success
  shadow: '#000000',
};

export const spacing = {
  xs: 4,
  s: 8,
  m: 16,
  l: 24,
  xl: 32,
};

export const typography = {
  h1: { fontSize: 32, fontWeight: 'bold' as 'bold', color: colors.text },
  h2: { fontSize: 24, fontWeight: 'bold' as 'bold', color: colors.text },
  h3: { fontSize: 20, fontWeight: '600' as '600', color: colors.text },
  body: { fontSize: 16, color: colors.text },
  caption: { fontSize: 14, color: colors.textSecondary },
};
