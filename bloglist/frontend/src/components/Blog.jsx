import { useState } from 'react'

const Blog = ({ blog, updateBlog, removeBlog, loggedUser }) => {
  const [visible, setVisible] = useState(false)

  const hideWhenVisible = {
    display: visible ? 'none' : '',
  }

  const showWhenVisible = {
    display: visible ? '' : 'none',
  }

  const toggleVisibility = () => {
    setVisible(!visible)
  }

  const blogStyle = {
    paddingTop: 10,
    paddingLeft: 2,
    border: 'solid',
    borderWidth: 1,
    marginBottom: 5,
  }

  const canRemove =
    blog.user && loggedUser && blog.user.username === loggedUser.username

  return (
    <div className="blog" style={blogStyle}>
      <div className="blog-summary" style={hideWhenVisible}>
        {blog.title} {blog.author}
        <button onClick={toggleVisibility}>view</button>
      </div>

      <div className="blog-details" style={showWhenVisible}>
        <div>
          {blog.title} {blog.author}
          <button onClick={toggleVisibility}>hide</button>
        </div>

        <div>{blog.url}</div>

        <div>
          likes {blog.likes}
          <button className="like-button" onClick={() => updateBlog(blog)}>
            like
          </button>
        </div>

        <div>{blog.user?.name}</div>

        {canRemove && (
          <div>
            <button onClick={() => removeBlog(blog)}>remove</button>
          </div>
        )}
      </div>
    </div>
  )
}

export default Blog
