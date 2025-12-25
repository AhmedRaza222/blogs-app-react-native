
import axios from 'axios';
import { fetchBlogs, fetchTags, updateBlog } from '../blogApi';

// Use strict manual mock
jest.mock('axios');

// Access the shared mocks from the manual mock
const mockedAxios = axios as any;
const mockGet = mockedAxios._mockGet;
const mockPut = mockedAxios._mockPut;

describe('blogApi', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('fetchBlogs', () => {
    it('should fetch blogs successfully', async () => {
      const mockResponse = {
        data: {
          data: [{ _id: '1', title: 'Test Blog' }],
          pagination: { total: 1, page: 1, limit: 10, pages: 1 }
        }
      };
      mockGet.mockResolvedValue(mockResponse);

      const result = await fetchBlogs(1, 10, 'tech');

      expect(mockGet).toHaveBeenCalledWith('/api/blogs', {
        params: { page: 1, limit: 10, tags: 'tech' }
      });
      expect(result).toEqual(mockResponse.data);
    });

    it('should fetch blogs with search query', async () => {
        const mockResponse = { data: { data: [], pagination: {} } };
        mockGet.mockResolvedValue(mockResponse);
  
        await fetchBlogs(1, 10, undefined, 'react');
  
        expect(mockGet).toHaveBeenCalledWith('/api/blogs', {
          params: { page: 1, limit: 10, search: 'react' }
        });
      });

    it('should handle errors', async () => {
      const mockError = new Error('Network error');
      mockGet.mockRejectedValue(mockError);

      await expect(fetchBlogs()).rejects.toThrow('Network error');
    });
  });

  describe('fetchTags', () => {
    it('should fetch tags successfully', async () => {
      const mockResponse = { data: { tags: ['tech', 'life'] } };
      mockGet.mockResolvedValue(mockResponse);

      const result = await fetchTags();

      expect(mockGet).toHaveBeenCalledWith('/api/blogs/tags');
      expect(result).toEqual(['tech', 'life']);
    });
  });

  describe('updateBlog', () => {
    it('should update blog successfully', async () => {
      const mockBlog = { _id: '1', title: 'Updated' };
      const mockResponse = { data: mockBlog };
      mockPut.mockResolvedValue(mockResponse);

      const result = await updateBlog('1', { title: 'Updated' });

      expect(mockPut).toHaveBeenCalledWith('/api/blogs/1', { title: 'Updated' });
      expect(result).toEqual(mockBlog);
    });
  });
});
