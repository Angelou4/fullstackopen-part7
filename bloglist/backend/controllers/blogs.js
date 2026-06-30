const blogsRouter = require("express").Router();

const middleware = require("../utils/middleware");
const Blog = require("../models/blog");
const User = require("../models/user");

blogsRouter.get("/", async (request, response) => {
  const blogs = await Blog.find({}).populate("user", { username: 1, name: 1 });

  response.json(blogs);
});

blogsRouter.post(
  "/",
  middleware.userExtractor,
  async (request, response, next) => {
    try {
      const user = request.user;

      const blog = new Blog({
        title: request.body.title,
        author: request.body.author,
        url: request.body.url,
        likes: request.body.likes,
        user: user._id,
        comments: request.body.comments || [],
      });

      const savedBlog = await blog.save();

      user.blogs = user.blogs.concat(savedBlog._id);
      await user.save();

      const populatedBlog = await savedBlog.populate("user", {
        username: 1,
        name: 1,
      });

      response.status(201).json(populatedBlog);
    } catch (error) {
      next(error);
    }
  },
);

blogsRouter.delete(
  "/:id",
  middleware.userExtractor,
  async (request, response, next) => {
    try {
      const user = request.user;
      const blog = await Blog.findById(request.params.id);

      if (!blog) {
        return response.status(404).end();
      }

      if (blog.user.toString() !== user.id.toString()) {
        return response.status(403).json({
          error: "only the creator can delete this blog",
        });
      }

      await Blog.findByIdAndDelete(request.params.id);

      user.blogs = user.blogs.filter(
        (blogId) => blogId.toString() !== blog.id.toString(),
      );

      await user.save();

      response.status(204).end();
    } catch (error) {
      next(error);
    }
  },
);

blogsRouter.put("/:id", async (request, response, next) => {
  const { title, author, url, likes } = request.body;

  try {
    const updatedBlog = await Blog.findByIdAndUpdate(
      request.params.id,
      { title, author, url, likes },
      {
        new: true,
        runValidators: true,
        context: "query",
      },
    );

    if (!updatedBlog) {
      return response.status(404).end();
    }

    response.json(updatedBlog);
  } catch (error) {
    next(error);
  }
});

blogsRouter.post("/:id/comments", async (request, response) => {
  const blog = await Blog.findById(request.params.id);

  if (!blog) {
    return response.status(404).end();
  }

  const comment = request.body.comment;

  if (!comment || comment.trim() === "") {
    return response.status(400).json({
      error: "comment is required",
    });
  }

  blog.comments = blog.comments.concat(comment);
  const updatedBlog = await blog.save();

  response.json(updatedBlog);
});

module.exports = blogsRouter;
