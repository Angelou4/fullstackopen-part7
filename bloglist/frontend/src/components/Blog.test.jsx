import { test, expect, vi } from 'vitest'
import { render } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import Blog from './Blog'

test('renders title and author but hides url and likes by default', () => {
  const blog = {
    title: 'Testing React components',
    author: 'Angelo',
    url: 'https://example.com',
    likes: 10,
    user: {
      username: 'angelo',
      name: 'Angelo',
    },
  }

  const updateBlog = vi.fn()
  const removeBlog = vi.fn()

  const { container } = render(
    <Blog
      blog={blog}
      updateBlog={updateBlog}
      removeBlog={removeBlog}
      loggedUser={blog.user}
    />
  )

  const summary = container.querySelector('.blog-summary')
  const details = container.querySelector('.blog-details')

  expect(summary).toHaveTextContent('Testing React components')
  expect(summary).toHaveTextContent('Angelo')

  expect(details).not.toBeVisible()
})

test('shows url and likes after clicking view', async () => {
  const blog = {
    title: 'Testing React components',
    author: 'Angelo',
    url: 'https://example.com',
    likes: 10,
    user: {
      username: 'angelo',
      name: 'Angelo',
    },
  }

  const updateBlog = vi.fn()
  const removeBlog = vi.fn()
  const user = userEvent.setup()

  const { container } = render(
    <Blog
      blog={blog}
      updateBlog={updateBlog}
      removeBlog={removeBlog}
      loggedUser={blog.user}
    />
  )

  const viewButton = container.querySelector('button')
  await user.click(viewButton)

  const details = container.querySelector('.blog-details')

  expect(details).toBeVisible()
  expect(details).toHaveTextContent('https://example.com')
  expect(details).toHaveTextContent('likes 10')
})

test('calls updateBlog twice when like button is clicked twice', async () => {
  const blog = {
    title: 'Testing React components',
    author: 'Angelo',
    url: 'https://example.com',
    likes: 10,
    user: {
      username: 'angelo',
      name: 'Angelo',
    },
  }

  const updateBlog = vi.fn()
  const removeBlog = vi.fn()
  const user = userEvent.setup()

  const { container } = render(
    <Blog
      blog={blog}
      updateBlog={updateBlog}
      removeBlog={removeBlog}
      loggedUser={blog.user}
    />
  )

  const viewButton = container.querySelector('.blog-summary button')
  await user.click(viewButton)

  const likeButton = container.querySelector('.like-button')

  await user.click(likeButton)
  await user.click(likeButton)

  expect(updateBlog).toHaveBeenCalledTimes(2)
})
