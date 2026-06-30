import { afterEach, test, expect, vi } from 'vitest'
import { render, screen, cleanup } from '@testing-library/react'
import BlogView from './BlogView'

afterEach(() => {
  cleanup()
})

const blog = {
  id: '123',
  title: 'Testing React components',
  author: 'Angelo',
  url: 'https://example.com',
  likes: 10,
  user: {
    id: 'user1',
    username: 'angelo',
    name: 'Angelo',
  },
}

test('shows blog information but no buttons to unauthenticated users', () => {
  const updateBlog = vi.fn()
  const removeBlog = vi.fn()

  render(
    <BlogView
      blog={blog}
      loggedUser={null}
      updateBlog={updateBlog}
      removeBlog={removeBlog}
    />
  )

  expect(screen.getByText(/Testing React components/)).toBeVisible()
  expect(screen.getByText('https://example.com')).toBeVisible()
  expect(screen.getByText('10 likes')).toBeVisible()
  expect(screen.getByText('added by Angelo')).toBeVisible()

  expect(screen.queryByText('like')).not.toBeInTheDocument()
  expect(screen.queryByText('remove')).not.toBeInTheDocument()
})

test('shows only like button to authenticated user who is not the creator', () => {
  const updateBlog = vi.fn()
  const removeBlog = vi.fn()

  const otherUser = {
    id: 'user2',
    username: 'otheruser',
    name: 'Other User',
  }

  render(
    <BlogView
      blog={blog}
      loggedUser={otherUser}
      updateBlog={updateBlog}
      removeBlog={removeBlog}
    />
  )

  expect(screen.getByText('like')).toBeVisible()
  expect(screen.queryByText('remove')).not.toBeInTheDocument()
})

test('shows like and remove buttons to the blog creator', () => {
  const updateBlog = vi.fn()
  const removeBlog = vi.fn()

  const creator = {
    id: 'user1',
    username: 'angelo',
    name: 'Angelo',
  }

  render(
    <BlogView
      blog={blog}
      loggedUser={creator}
      updateBlog={updateBlog}
      removeBlog={removeBlog}
    />
  )

  expect(screen.getByText('like')).toBeVisible()
  expect(screen.getByText('remove')).toBeVisible()
})
