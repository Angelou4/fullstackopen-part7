import { useQuery } from '@tanstack/react-query'
import { Link, useParams } from 'react-router-dom'
import styled from 'styled-components'
import userService from '../services/users'

const BlogList = styled.ul`
  padding-left: 20px;
`

const BlogItem = styled.li`
  margin-bottom: 8px;
`

const BlogLink = styled(Link)`
  color: #1d4ed8;
  text-decoration: none;

  &:hover {
    text-decoration: underline;
  }
`

const UserContainer = styled.div`
  padding: 24px;
  border-radius: 8px;
  background: white;
`

const UserBlogList = styled.ul`
  padding-left: 0;
  list-style: none;
`

const UserBlogItem = styled.li`
  margin-bottom: 10px;
  padding: 12px 14px;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  background: #f9fafb;
`

const User = () => {
  const id = useParams().id

  const result = useQuery({
    queryKey: ['users'],
    queryFn: userService.getAll,
  })

  if (result.isLoading) {
    return <div>loading user...</div>
  }

  if (result.isError) {
    return <div>user could not be loaded</div>
  }

  const users = result.data
  const user = users.find((user) => user.id === id)

  if (!user) {
    return <div>user not found</div>
  }

  return (
    <UserContainer>
      <h2>{user.name}</h2>

      <h3>added blogs</h3>

      {user.blogs.length === 0 ? (
        <p>This user has not added any blogs.</p>
      ) : (
        <UserBlogList>
          {user.blogs.map((blog) => (
            <UserBlogItem key={blog.id}>
              <BlogLink to={`/blogs/${blog.id}`}>{blog.title}</BlogLink>
            </UserBlogItem>
          ))}
        </UserBlogList>
      )}
    </UserContainer>
  )
}

export default User
