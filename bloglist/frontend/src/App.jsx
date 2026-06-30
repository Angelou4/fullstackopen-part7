import { useEffect } from 'react'
import ErrorBoundary from './components/ErrorBoundary'
import styled from 'styled-components'
import { Routes, Route, Link, useNavigate, useParams } from 'react-router-dom'
import BlogView from './components/BlogView'
import blogService from './services/blogs'
import loginService from './services/login'
import Notification from './components/Notification'
import BlogForm from './components/BlogForm'
import { useNotificationDispatch } from './contexts/NotificationContext'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useUserDispatch, useUserValue } from './contexts/UserContext'
import persistentUser from './services/persistentUser'
import { useField } from './hooks'
import Users from './components/Users'
import User from './components/User'

const LoginContainer = styled.div`
  max-width: 420px;
  margin-top: 20px;
`

const LoginFormElement = styled.form`
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 20px;
  border: 1px solid #cccccc;
  border-radius: 8px;
  background: #f7f7f7;
`

const LoginField = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;
`

const LoginInput = styled.input`
  padding: 8px;
  border: 1px solid #999999;
  border-radius: 4px;
  font-size: 16px;
`

const LoginButton = styled.button`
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

const Page = styled.div`
  min-height: 100vh;
  padding: 24px;
  background: #f4f6f8;
  color: #1f2937;
  font-family: Arial, sans-serif;
`

const Navigation = styled.nav`
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 14px 18px;
  margin-bottom: 24px;
  border-radius: 8px;
  background: #1f2937;
  color: white;
`

const NavigationLink = styled(Link)`
  color: white;
  font-weight: 600;
  text-decoration: none;

  &:hover {
    text-decoration: underline;
  }
`

const LoggedUser = styled.span`
  margin-left: auto;
`

const LogoutButton = styled.button`
  margin-left: 8px;
  padding: 6px 12px;
  border: none;
  border-radius: 4px;
  background: #ef4444;
  color: white;
  cursor: pointer;

  &:hover {
    background: #dc2626;
  }
`

const Content = styled.main`
  max-width: 900px;
  margin: 0 auto;
`

const BlogListItem = styled.div`
  margin-bottom: 10px;
  padding: 14px 16px;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  background: white;
`

const BlogLink = styled(Link)`
  color: #1d4ed8;
  font-weight: 600;
  text-decoration: none;

  &:hover {
    text-decoration: underline;
  }
`

const NotFound = styled.div`
  padding: 40px;
  text-align: center;
  border-radius: 8px;
  background: white;
`

const HomeLink = styled(Link)`
  display: inline-block;
  margin-top: 12px;
  color: #1d4ed8;
  font-weight: 600;
`

const LoginForm = ({ handleLogin, username, password }) => {
  return (
    <LoginContainer>
      <h2>log in to application</h2>

      <LoginFormElement onSubmit={handleLogin}>
        <LoginField>
          <label htmlFor="username">username</label>

          <LoginInput
            id="username"
            name="Username"
            type={username.type}
            value={username.value}
            onChange={username.onChange}
          />
        </LoginField>

        <LoginField>
          <label htmlFor="password">password</label>

          <LoginInput
            id="password"
            name="Password"
            type={password.type}
            value={password.value}
            onChange={password.onChange}
          />
        </LoginField>

        <LoginButton type="submit">login</LoginButton>
      </LoginFormElement>
    </LoginContainer>
  )
}

const BlogPage = ({ blogs, user, updateBlog, removeBlog, addComment }) => {
  const id = useParams().id
  const blog = blogs.find((blog) => blog.id === id)

  return (
    <BlogView
      blog={blog}
      loggedUser={user}
      updateBlog={updateBlog}
      removeBlog={removeBlog}
      addComment={addComment}
    />
  )
}

const App = () => {
  const queryClient = useQueryClient()
  const username = useField('text')
  const password = useField('password')
  const notificationDispatch = useNotificationDispatch()
  const userDispatch = useUserDispatch()
  const user = useUserValue()

  const navigate = useNavigate()

  const showNotification = (message, type = 'success') => {
    notificationDispatch({
      type: 'SET_NOTIFICATION',
      payload: {
        message,
        type,
      },
    })

    setTimeout(() => {
      notificationDispatch({
        type: 'CLEAR_NOTIFICATION',
      })
    }, 5000)
  }

  const result = useQuery({
    queryKey: ['blogs'],
    queryFn: blogService.getAll,
  })

  const blogs = result.data || []

  const updateBlogMutation = useMutation({
    mutationFn: ({ id, blog }) => blogService.update(id, blog),

    onSuccess: (updatedBlog) => {
      const currentBlogs = queryClient.getQueryData(['blogs']) || []

      queryClient.setQueryData(
        ['blogs'],
        currentBlogs.map((blog) =>
          blog.id === updatedBlog.id ? updatedBlog : blog
        )
      )
    },

    onError: () => {
      showNotification('liking blog failed', 'error')
    },
  })

  const removeBlogMutation = useMutation({
    mutationFn: (blog) => blogService.remove(blog.id),

    onSuccess: (_, deletedBlog) => {
      const currentBlogs = queryClient.getQueryData(['blogs']) || []

      queryClient.setQueryData(
        ['blogs'],
        currentBlogs.filter((blog) => blog.id !== deletedBlog.id)
      )

      showNotification(
        `blog ${deletedBlog.title} by ${deletedBlog.author} removed`,
        'success'
      )

      navigate('/')
    },

    onError: () => {
      showNotification('removing blog failed', 'error')
    },
  })

  const newBlogMutation = useMutation({
    mutationFn: blogService.create,

    onSuccess: (newBlog) => {
      const blogWithUser = {
        ...newBlog,
        user,
      }

      const currentBlogs = queryClient.getQueryData(['blogs']) || []

      queryClient.setQueryData(['blogs'], currentBlogs.concat(blogWithUser))

      showNotification(
        `a new blog ${newBlog.title} by ${newBlog.author} added`,
        'success'
      )

      navigate('/')
    },

    onError: (error) => {
      console.error(error)
      showNotification('blog creation failed', 'error')
    },
  })

  const commentMutation = useMutation({
    mutationFn: ({ id, comment }) => blogService.addComment(id, comment),

    onSuccess: (updatedBlog) => {
      const currentBlogs = queryClient.getQueryData(['blogs']) || []

      queryClient.setQueryData(
        ['blogs'],
        currentBlogs.map((blog) =>
          blog.id === updatedBlog.id ? updatedBlog : blog
        )
      )

      showNotification('comment added', 'success')
    },

    onError: () => {
      showNotification('adding comment failed', 'error')
    },
  })

  const addComment = (blogId, comment) => {
    commentMutation.mutate({
      id: blogId,
      comment,
    })
  }

  useEffect(() => {
    const savedUser = persistentUser.getUser()

    if (savedUser) {
      userDispatch({
        type: 'SET_USER',
        payload: savedUser,
      })

      blogService.setToken(savedUser.token)
    }
  }, [userDispatch])

  const handleLogin = async (event) => {
    event.preventDefault()

    try {
      const user = await loginService.login({
        username: username.value,
        password: password.value,
      })

      persistentUser.saveUser(user)

      blogService.setToken(user.token)
      userDispatch({
        type: 'SET_USER',
        payload: user,
      })
      username.reset()
      password.reset()
      navigate('/')
    } catch {
      showNotification('wrong username or password', 'error')
    }
  }

  const handleLogout = () => {
    persistentUser.removeUser()
    blogService.setToken(null)
    userDispatch({
      type: 'CLEAR_USER',
    })
    navigate('/')
  }

  const addBlog = (blogObject) => {
    newBlogMutation.mutate(blogObject)
  }

  const updateBlog = (blog) => {
    const blogToUpdate = {
      title: blog.title,
      author: blog.author,
      url: blog.url,
      likes: blog.likes + 1,
      user: blog.user?.id,
    }

    updateBlogMutation.mutate({
      id: blog.id,
      blog: blogToUpdate,
    })
  }

  const removeBlog = (blog) => {
    const confirmed = window.confirm(
      `Remove blog ${blog.title} by ${blog.author}?`
    )

    if (!confirmed) {
      return
    }

    removeBlogMutation.mutate(blog)
  }

  const blogList = (
    <div>
      <h2>blogs</h2>

      {[...blogs]
        .sort((a, b) => b.likes - a.likes)
        .map((blog) => (
          <BlogListItem key={blog.id} className="blog">
            <BlogLink to={`/blogs/${blog.id}`}>
              {blog.title} {blog.author}
            </BlogLink>
          </BlogListItem>
        ))}
    </div>
  )

  return (
    <Page>
      <Navigation>
        <NavigationLink to="/">blogs</NavigationLink>
        <NavigationLink to="/users">users</NavigationLink>

        {user && <NavigationLink to="/create">create</NavigationLink>}

        {!user ? (
          <NavigationLink to="/login">login</NavigationLink>
        ) : (
          <LoggedUser>
            {user.name} logged in
            <LogoutButton onClick={handleLogout}>logout</LogoutButton>
          </LoggedUser>
        )}
      </Navigation>
      <ErrorBoundary>
        <Content>
          <Notification />

          <Routes>
            <Route path="/" element={blogList} />

            <Route
              path="/blogs/:id"
              element={
                <BlogPage
                  blogs={blogs}
                  user={user}
                  updateBlog={updateBlog}
                  removeBlog={removeBlog}
                  addComment={addComment}
                />
              }
            />

            <Route
              path="/create"
              element={
                user ? (
                  <BlogForm createBlog={addBlog} />
                ) : (
                  <LoginForm
                    handleLogin={handleLogin}
                    username={username}
                    password={password}
                  />
                )
              }
            />

            <Route
              path="/login"
              element={
                user ? (
                  blogList
                ) : (
                  <LoginForm
                    handleLogin={handleLogin}
                    username={username}
                    password={password}
                  />
                )
              }
            />

            <Route path="/users" element={<Users />} />
            <Route path="/users/:id" element={<User />} />
            <Route
              path="*"
              element={
                <NotFound>
                  <h2>Page not found</h2>
                  <p>The page you are looking for does not exist.</p>
                  <HomeLink to="/">Go back to home</HomeLink>
                </NotFound>
              }
            />
          </Routes>
        </Content>
      </ErrorBoundary>
    </Page>
  )
}

export default App
