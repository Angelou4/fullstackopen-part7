import styled from 'styled-components'
import { useState } from 'react'

const BlogCard = styled.article`
  max-width: 700px;
  padding: 24px;
  border: 1px solid #d1d5db;
  border-radius: 10px;
  background: white;
  box-shadow: 0 4px 14px rgb(0 0 0 / 8%);
`

const Title = styled.h2`
  margin-top: 0;
  margin-bottom: 18px;
  color: #111827;
`

const BlogUrl = styled.a`
  display: inline-block;
  margin-bottom: 16px;
  color: #2563eb;
  overflow-wrap: anywhere;

  &:hover {
    text-decoration: none;
  }
`

const LikesRow = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 14px;
`

const Creator = styled.div`
  margin-bottom: 18px;
  color: #4b5563;
`

const LikeButton = styled.button`
  padding: 6px 14px;
  border: none;
  border-radius: 4px;
  background: #2563eb;
  color: white;
  cursor: pointer;

  &:hover {
    background: #1d4ed8;
  }
`

const RemoveButton = styled.button`
  padding: 8px 14px;
  border: none;
  border-radius: 4px;
  background: #dc2626;
  color: white;
  cursor: pointer;

  &:hover {
    background: #b91c1c;
  }
`

const CommentsSection = styled.section`
  margin-top: 28px;
  padding-top: 20px;
  border-top: 1px solid #d1d5db;
`

const CommentForm = styled.form`
  display: flex;
  gap: 10px;
  margin-bottom: 18px;
`

const CommentInput = styled.input`
  flex: 1;
  padding: 9px 11px;
  border: 1px solid #9ca3af;
  border-radius: 5px;
  font-size: 15px;
`

const CommentButton = styled.button`
  padding: 9px 14px;
  border: none;
  border-radius: 5px;
  background: #2563eb;
  color: white;
  cursor: pointer;

  &:hover {
    background: #1d4ed8;
  }
`

const CommentList = styled.ul`
  padding-left: 22px;
`

const CommentItem = styled.li`
  margin-bottom: 8px;
  padding: 8px 10px;
  border-radius: 5px;
  background: #f3f4f6;
`

const BlogView = ({ blog, loggedUser, updateBlog, removeBlog, addComment }) => {
  const [comment, setComment] = useState('')

  if (!blog) {
    return null
  }

  const canRemove =
    blog.user && loggedUser && blog.user.username === loggedUser.username

  const handleComment = (event) => {
    event.preventDefault()

    if (!comment.trim()) {
      return
    }

    addComment(blog.id, comment)
    setComment('')
  }

  return (
    <BlogCard>
      <Title>
        {blog.title} {blog.author}
      </Title>

      <BlogUrl href={blog.url} target="_blank" rel="noreferrer">
        {blog.url}
      </BlogUrl>

      <LikesRow>
        <span>{blog.likes} likes</span>

        {loggedUser && (
          <LikeButton onClick={() => updateBlog(blog)}>like</LikeButton>
        )}
      </LikesRow>

      <Creator>added by {blog.user?.name}</Creator>

      {canRemove && (
        <RemoveButton onClick={() => removeBlog(blog)}>remove</RemoveButton>
      )}

      <CommentsSection>
        <h3>comments</h3>

        <CommentForm onSubmit={handleComment}>
          <CommentInput
            value={comment}
            onChange={({ target }) => setComment(target.value)}
          />

          <CommentButton type="submit">add comment</CommentButton>
        </CommentForm>

        {!blog.comments || blog.comments.length === 0 ? (
          <p>no comments yet</p>
        ) : (
          <CommentList>
            {blog.comments.map((comment, index) => (
              <CommentItem key={`${comment}-${index}`}>{comment}</CommentItem>
            ))}
          </CommentList>
        )}
      </CommentsSection>
    </BlogCard>
  )
}
export default BlogView
