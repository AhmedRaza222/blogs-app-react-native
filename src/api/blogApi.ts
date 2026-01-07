import axios from 'axios';
import { API_URL } from '@env';
import { Platform } from 'react-native';
import { BlogsAPIResponse, Blog } from '../types';

// Handle Android Emulator localhost issue
const getBaseUrl = () => {
  if (Platform.OS === 'android' && API_URL.includes('localhost')) {
    return API_URL.replace('localhost', '10.0.2.2');
  }
  return API_URL;
};

const apiClient = axios.create({
  baseURL: getBaseUrl(),
  headers: {
    'Content-Type': 'application/json',
  },
});

/**
 * Fetches a paginated list of blogs, optionally filtered by tag or search query.
 * 
 * @param page - The page number to fetch (default: 1).
 * @param limit - The number of items per page (default: 10).
 * @param tag - (Optional) The tag to filter blogs by.
 * @param search - (Optional) The search query to filter blogs by title/content.
 * @returns A promise resolving to the blogs response containing data and pagination info.
 */
export const fetchBlogs = async (
  page: number = 1,
  limit: number = 10,
  tag?: string,
  search?: string
): Promise<BlogsAPIResponse> => {
  try {
    const params: any = { page, limit };
    if (tag) params.tags = tag;
    if (search) params.search = search; 

    // Endpoint: GET /api/blogs
    const response = await apiClient.get<BlogsAPIResponse>('/api/blogs', { params });
    return response.data;
  } catch (error) {
    console.error('Error fetching blogs:', error);
    throw error;
  }
};

/**
 * Updates a specific blog post by its ID.
 * 
 * @param id - The unique identifier of the blog to update.
 * @param updates - An object containing the fields to update.
 * @returns A promise resolving to the updated Blog object.
 */
export const updateBlog = async (id: string, updates: Partial<Blog>): Promise<Blog> => {
  try {
     // Endpoint: PUT /api/blogs/:id
    const response = await apiClient.put<Blog>(`/api/blogs/${id}`, updates);
    return response.data;
  } catch (error) {
    console.error(`Error updating blog ${id}:`, error);
    throw error;
  }
};

/**
 * Fetches the list of all available tags for filtering.
 * 
 * @returns A promise resolving to an array of tag strings.
 */
export const fetchTags = async (): Promise<string[]> => {
  try {
    const response = await apiClient.get<{ tags: string[] }>('/api/blogs/tags');
    return response.data.tags;
  } catch (error) {
    console.error('Error fetching tags:', error);
    throw error;
  }
};

