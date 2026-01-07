import React from 'react';
import renderer from 'react-test-renderer';
import { BlogCard } from '../BlogCard';
import { Blog } from '../../types';

describe('BlogCard', () => {
  const mockBlog: Blog = {
    _id: '1',
    title: 'Test Blog Title',
    sub_title: 'Test Subtitle',
    content: 'Some long content here...',
    slug: 'test-blog',
    author: {
      _id: 'a1',
      first_name: 'John',
      last_name: 'Doe',
      profile_pic_url: 'https://example.com/pic.jpg',
    },
    tags: ['react', 'testing'],
    created_date: '2025-01-01T00:00:00.000Z',
    modified_date: '2025-01-01T00:00:00.000Z',
    imageUrl: 'https://example.com/blog.jpg',
  };

  it('renders correctly with given blog data', () => {
    let tree: renderer.ReactTestRenderer | undefined;
    renderer.act(() => {
      tree = renderer.create(
        <BlogCard blog={mockBlog} onPress={jest.fn()} />
      );
    });
    expect(tree?.toJSON()).toMatchSnapshot();
  });

  it('renders correctly without image and limited tags', () => {
    const simpleBlog: Blog = {
      ...mockBlog,
      imageUrl: undefined,
      tags: [],
    };
    
    let tree: renderer.ReactTestRenderer | undefined;
    renderer.act(() => {
      tree = renderer.create(
        <BlogCard blog={simpleBlog} onPress={jest.fn()} />
      );
    });
    expect(tree?.toJSON()).toMatchSnapshot();
  });
});
