import { useState } from 'react'
import styled from 'styled-components'

const Form = styled.form`
  display: flex;
  flex-direction: column;
  gap: 12px;
  max-width: 420px;
  padding: 20px;
  border: 1px solid #cccccc;
  border-radius: 8px;
  background: #f7f7f7;
`

const Field = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;
`

const Input = styled.input`
  padding: 8px;
  border: 1px solid #999999;
  border-radius: 4px;
  font-size: 16px;
`

const Button = styled.button`
  width: fit-content;
  padding: 8px 16px;
  border: none;
  border-radius: 4px;
  background: #1976d2;
  color: white;
  cursor: pointer;

  &:hover {
    background: #125ca1;
  }
`

const BlogForm = ({ createBlog }) => {
  const [title, setTitle] = useState('')
  const [author, setAuthor] = useState('')
  const [url, setUrl] = useState('')

  const addBlog = (event) => {
    event.preventDefault()

    createBlog({
      title,
      author,
      url,
    })

    setTitle('')
    setAuthor('')
    setUrl('')
  }

  return (
    <div>
      <h2>create new</h2>

      <Form onSubmit={addBlog}>
        <Field>
          <label htmlFor="title">title</label>
          <Input
            id="title"
            type="text"
            value={title}
            name="Title"
            onChange={({ target }) => setTitle(target.value)}
          />
        </Field>

        <Field>
          <label htmlFor="author">author</label>
          <Input
            id="author"
            type="text"
            value={author}
            name="Author"
            onChange={({ target }) => setAuthor(target.value)}
          />
        </Field>

        <Field>
          <label htmlFor="url">url</label>
          <Input
            id="url"
            type="text"
            value={url}
            name="Url"
            onChange={({ target }) => setUrl(target.value)}
          />
        </Field>

        <Button type="submit">create</Button>
      </Form>
    </div>
  )
}

export default BlogForm
