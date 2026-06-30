import { test, expect, vi } from 'vitest'
import { render } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import BlogForm from './BlogForm'

test('calls createBlog with the correct blog details', async () => {
  const createBlog = vi.fn()
  const user = userEvent.setup()

  const { container } = render(<BlogForm createBlog={createBlog} />)

  const titleInput = container.querySelector('input[name="Title"]')
  const authorInput = container.querySelector('input[name="Author"]')
  const urlInput = container.querySelector('input[name="Url"]')
  const createButton = container.querySelector('button[type="submit"]')

  await user.type(titleInput, 'React testing')
  await user.type(authorInput, 'Angelo')
  await user.type(urlInput, 'https://example.com/react-testing')

  await user.click(createButton)

  expect(createBlog).toHaveBeenCalledTimes(1)

  expect(createBlog.mock.calls[0][0]).toEqual({
    title: 'React testing',
    author: 'Angelo',
    url: 'https://example.com/react-testing',
  })
})
