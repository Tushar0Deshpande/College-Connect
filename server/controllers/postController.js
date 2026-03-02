const Post = require('../models/Post');
const { KARMA_POINTS, awardKarma, updateStreak } = require('../utils/karmaUtils');

const ANON_AVATAR = 'https://placehold.co/100x100/1F2937/9CA3AF?text=%3F&font=inter';
const ANON_NAME = 'Anonymous DRAITian';

// @desc    Create new post (text or poll)
// @route   POST /api/posts
const createPost = async (req, res) => {
  const { content, isAnonymous, images, isPoll, pollQuestion, pollOptions } = req.body;

  // Validate images — max 2, each ≤ 2MB
  if (images && images.length > 2) {
    return res.status(400).json({ message: 'You can upload a maximum of 2 images.' });
  }
  if (images) {
    for (const img of images) {
      if (img.length > 2.8 * 1024 * 1024) {
        return res.status(400).json({ message: 'Each image must be under 2MB.' });
      }
    }
  }

  // Validate poll
  if (isPoll) {
    if (!pollQuestion || !pollQuestion.trim()) {
      return res.status(400).json({ message: 'Poll question is required.' });
    }
    if (!pollOptions || pollOptions.length < 2 || pollOptions.length > 5) {
      return res.status(400).json({ message: 'Polls must have 2–5 options.' });
    }
  }

  const postData = {
    content,
    user: req.user._id,
    isAnonymous: !!isAnonymous,
    images: images || [],
  };

  if (isPoll) {
    postData.isPoll = true;
    postData.pollQuestion = pollQuestion;
    postData.pollOptions = pollOptions.map(opt => ({ text: opt, votes: [] }));
  }

  const post = new Post(postData);
  const createdPost = await post.save();

  // Award karma + update streak
  await awardKarma(req.user._id, isPoll ? KARMA_POINTS.CREATE_POLL : KARMA_POINTS.CREATE_POST);
  await updateStreak(req.user._id);

  res.status(201).json(createdPost);
};

// @desc    Get all posts for feed
// @route   GET /api/posts
const getPosts = async (req, res) => {
  const posts = await Post.find({})
    .populate('user', 'name profilePicture karma streak')
    .sort({ createdAt: -1 });

  // Mask anonymous posts
  const safePosts = posts.map(post => {
    const p = post.toObject();
    if (p.isAnonymous) {
      p.user = { _id: 'anonymous', name: ANON_NAME, profilePicture: ANON_AVATAR };
    }
    if (p.comments) {
      p.comments = p.comments.map(c => {
        if (c.isAnonymous) {
          return { ...c, name: ANON_NAME, profilePicture: ANON_AVATAR, user: 'anonymous' };
        }
        return c;
      });
    }
    return p;
  });

  res.json(safePosts);
};

// @desc    Like/unlike a post
// @route   PUT /api/posts/:id/like
const likePost = async (req, res) => {
  const post = await Post.findById(req.params.id);

  if (post) {
    const alreadyLiked = post.likes.some(like => like.equals(req.user._id));
    if (alreadyLiked) {
      post.likes = post.likes.filter(like => !like.equals(req.user._id));
    } else {
      post.likes.push(req.user._id);
      // Award karma to post owner for receiving a like (not self-likes)
      if (!post.user.equals(req.user._id)) {
        await awardKarma(post.user, KARMA_POINTS.RECEIVE_LIKE);
      }
    }
    await post.save();
    res.json(post.likes);
  } else {
    res.status(404).json({ message: 'Post not found' });
  }
};

// @desc    Comment on a post
// @route   POST /api/posts/:id/comments
const commentOnPost = async (req, res) => {
  const { text, isAnonymous } = req.body;
  const post = await Post.findById(req.params.id);

  if (post) {
    const comment = {
      text,
      user: req.user._id,
      name: isAnonymous ? ANON_NAME : req.user.name,
      profilePicture: isAnonymous ? ANON_AVATAR : req.user.profilePicture,
      isAnonymous: !!isAnonymous,
    };
    post.comments.push(comment);
    await post.save();

    // Award karma to commenter
    await awardKarma(req.user._id, KARMA_POINTS.COMMENT);

    const safeComments = post.comments.map(c => {
      const co = c.toObject ? c.toObject() : c;
      if (co.isAnonymous) {
        return { ...co, name: ANON_NAME, profilePicture: ANON_AVATAR, user: 'anonymous' };
      }
      return co;
    });

    res.status(201).json(safeComments);
  } else {
    res.status(404).json({ message: 'Post not found' });
  }
};

// @desc    Vote on a poll option
// @route   PUT /api/posts/:id/vote
const votePoll = async (req, res) => {
  const { optionIndex } = req.body;
  const post = await Post.findById(req.params.id);

  if (!post || !post.isPoll) {
    return res.status(404).json({ message: 'Poll not found' });
  }

  if (optionIndex < 0 || optionIndex >= post.pollOptions.length) {
    return res.status(400).json({ message: 'Invalid option index' });
  }

  // Check if user already voted on ANY option
  const alreadyVoted = post.pollOptions.some(opt =>
    opt.votes.some(v => v.equals(req.user._id))
  );

  if (alreadyVoted) {
    return res.status(400).json({ message: 'You have already voted on this poll.' });
  }

  post.pollOptions[optionIndex].votes.push(req.user._id);
  await post.save();

  // Award karma to poll creator
  if (!post.user.equals(req.user._id)) {
    await awardKarma(post.user, KARMA_POINTS.RECEIVE_VOTE);
  }

  res.json(post.pollOptions);
};

module.exports = { createPost, getPosts, likePost, commentOnPost, votePoll };