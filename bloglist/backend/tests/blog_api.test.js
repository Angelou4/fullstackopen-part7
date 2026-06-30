const { test, after, beforeEach, describe } = require('node:test')
const assert = require('node:assert')
const mongoose = require('mongoose')
const supertest = require('supertest')
const jwt = require('jsonwebtoken')
const bcrypt = require('bcrypt')
const User = require('../models/user')
const config = require('../utils/config')

const app = require('../app')
const Blog = require('../models/blog')

const api = supertest(app)
let token

const initialBlogs = [
  {
    title: 'React patterns',
    author: 'Michael Chan',
    url: 'https://reactpatterns.com/',
    likes: 7
  },
  {
    title: 'Go To Statement Considered Harmful',
    author: 'Edsger W. Dijkstra',
    url: 'https://example.com/dijkstra',
    likes: 5
  }
]

beforeEach(async () => {
  await Blog.deleteMany({})
  await User.deleteMany({})

  const passwordHash = await bcrypt.hash('secret123', 10)

  const user = new User({
    username: 'root',
    name: 'Superuser',
    passwordHash
  })

  const savedUser = await user.save()

  token = jwt.sign(
    {
      username: savedUser.username,
      id: savedUser._id
    },
    config.SECRET
  )

  const blogsWithUser = initialBlogs.map((blog) => ({
    ...blog,
    user: savedUser._id
  }))

  const savedBlogs = await Blog.insertMany(blogsWithUser)

  savedUser.blogs = savedBlogs.map((blog) => blog._id)
  await savedUser.save()
})

describe('when there are initially some blogs saved', () => {

  test('blogs are returned as json', async () => {
    await api
      .get('/api/blogs')
      .expect(200)
      .expect('Content-Type', /application\/json/)
  })

  test('all blogs are returned', async () => {
    const response = await api.get('/api/blogs')

    assert.strictEqual(response.body.length, initialBlogs.length)
  })

  test('the unique identifier property of the blog posts is named id', async () => {
    const response = await api.get('/api/blogs')

    assert.ok(response.body[0].id)
    })
})

describe('addition of a new blog', () => {
  test('a valid blog can be added', async () => {
    const newBlog = {
      title: 'Async/await simplifies making async calls',
      author: 'Full Stack Open',
      url: 'https://fullstackopen.com/',
      likes: 10
    }

    await api
      .post('/api/blogs')
      .set('Authorization', `Bearer ${token}`)
      .send(newBlog)
      .expect(201)
      .expect('Content-Type', /application\/json/)

    const response = await api.get('/api/blogs')

    assert.strictEqual(
      response.body.length,
      initialBlogs.length + 1
    )

    const titles = response.body.map((blog) => blog.title)

    assert(titles.includes('Async/await simplifies making async calls'))
  })

  test('if likes is missing, it defaults to zero', async () => {
    const newBlog = {
        title: 'Blog without likes',
        author: 'Angelo',
        url: 'https://example.com/blog-without-likes'
    }

    const response = await api
        .post('/api/blogs')
        .set('Authorization', `Bearer ${token}`)
        .send(newBlog)
        .expect(201)
        .expect('Content-Type', /application\/json/)

    assert.strictEqual(response.body.likes, 0)
    })

    test('blog without title is not added', async () => {
        const newBlog = {
            author: 'Angelo',
            url: 'https://example.com/no-title',
            likes: 5
        }

        await api
            .post('/api/blogs')
            .set('Authorization', `Bearer ${token}`)
            .send(newBlog)
            .expect(400)

        const response = await api.get('/api/blogs')

        assert.strictEqual(response.body.length, initialBlogs.length)
    })

    test('blog without url is not added', async () => {
        const newBlog = {
            title: 'Blog without URL',
            author: 'Angelo',
            likes: 5
        }

        await api
            .post('/api/blogs')
            .set('Authorization', `Bearer ${token}`)
            .send(newBlog)
            .expect(400)

        const response = await api.get('/api/blogs')

        assert.strictEqual(response.body.length, initialBlogs.length)
    })

    test('fails with status 401 if token is not provided', async () => {
        const newBlog = {
            title: 'Blog without token',
            author: 'Angelo',
            url: 'https://example.com/no-token',
            likes: 5
        }

        await api
            .post('/api/blogs')
            .send(newBlog)
            .expect(401)

        const blogsAtEnd = await Blog.find({})

        assert.strictEqual(blogsAtEnd.length, initialBlogs.length)
        })
})

describe('deletion of a blog', () => {
  test('a blog can be deleted', async () => {
    const blogsAtStart = await Blog.find({})
    const blogToDelete = blogsAtStart[0]

    await api
      .delete(`/api/blogs/${blogToDelete.id}`)
      .set('Authorization', `Bearer ${token}`)
      .expect(204)

    const blogsAtEnd = await Blog.find({})

    assert.strictEqual(
      blogsAtEnd.length,
      initialBlogs.length - 1
    )

    const titles = blogsAtEnd.map((blog) => blog.title)

    assert(!titles.includes(blogToDelete.title))
  })
})

describe('updating a blog', () => {
  test('the likes of a blog can be updated', async () => {
    const blogsAtStart = await Blog.find({})
    const blogToUpdate = blogsAtStart[0]

    const updatedData = {
      title: blogToUpdate.title,
      author: blogToUpdate.author,
      url: blogToUpdate.url,
      likes: 100
    }

    const response = await api
      .put(`/api/blogs/${blogToUpdate.id}`)
      .send(updatedData)
      .expect(200)
      .expect('Content-Type', /application\/json/)

    assert.strictEqual(response.body.likes, 100)

    const blogsAtEnd = await Blog.find({})
    const updatedBlog = blogsAtEnd.find(
      (blog) => blog.id === blogToUpdate.id
    )

    assert.strictEqual(updatedBlog.likes, 100)
  })

  test('updating a nonexistent blog returns 404', async () => {
    const nonexistentId = new mongoose.Types.ObjectId()

    const updatedData = {
        title: 'Nonexistent blog',
        author: 'Nobody',
        url: 'https://example.com',
        likes: 20
    }

    await api
        .put(`/api/blogs/${nonexistentId}`)
        .send(updatedData)
        .expect(404)
    })
})

after(async () => {
  await mongoose.connection.close()
})