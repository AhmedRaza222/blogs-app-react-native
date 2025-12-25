/**
 * Represents the author of a blog post.
 */
export interface Author {
  _id: string;
  first_name: string;
  last_name: string;
  bio?: string;
  profile_pic_url?: string;
}

/**
 * Represents a Blog post structure matching the backend data model.
 */
export interface Blog {
  _id: string;
  title: string;
  sub_title: string;
  content: string;
  slug: string;
  author: Author;
  tags: string[];
  created_date: string;
  modified_date: string;
  imageUrl?: string;
}

/**
 * API response structure for fetching a list of blogs.
 * Includes pagination metadata.
 */
export interface BlogsAPIResponse {
  data: Blog[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    pages: number;
  };
}

/**
 * API response structure for fetching available tags.
 */
export interface TagsAPIResponse {
  tags: string[];
}
