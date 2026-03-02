const Confession = require('../models/Confession');
const { KARMA_POINTS, awardKarma } = require('../utils/karmaUtils');

const ANON_AVATAR = 'https://placehold.co/100x100/1F2937/9CA3AF?text=%3F&font=inter';
const ANON_NAME = 'Anonymous DRAITian';

const VALID_REACTIONS = ['fire', 'laugh', 'cry', 'skull'];

// @desc    Create a confession (always anonymous)
// @route   POST /api/confessions
const createConfession = async (req, res) => {
  const { content } = req.body;

  if (!content || !content.trim()) {
    return res.status(400).json({ message: 'Confession content is required.' });
  }

  const confession = new Confession({
    content,
    user: req.user._id,
  });

  const created = await confession.save();

  // Award karma
  await awardKarma(req.user._id, KARMA_POINTS.CONFESSION);

  // Return safe version (no user id)
  const safe = created.toObject();
  delete safe.user;
  safe.authorName = ANON_NAME;
  safe.authorAvatar = ANON_AVATAR;

  res.status(201).json(safe);
};

// @desc    Get all confessions (newest first)
// @route   GET /api/confessions
const getConfessions = async (req, res) => {
  const confessions = await Confession.find({}).sort({ createdAt: -1 });

  // Strip user IDs — never expose who confessed
  const safeConfessions = confessions.map(c => {
    const obj = c.toObject();
    delete obj.user;
    obj.authorName = ANON_NAME;
    obj.authorAvatar = ANON_AVATAR;
    return obj;
  });

  res.json(safeConfessions);
};

// @desc    React to a confession (toggle reaction)
// @route   PUT /api/confessions/:id/react
const reactToConfession = async (req, res) => {
  const { reaction } = req.body;

  if (!VALID_REACTIONS.includes(reaction)) {
    return res.status(400).json({ message: 'Invalid reaction. Use: fire, laugh, cry, skull' });
  }

  const confession = await Confession.findById(req.params.id);

  if (!confession) {
    return res.status(404).json({ message: 'Confession not found' });
  }

  const reactionArray = confession.reactions[reaction];
  const alreadyReacted = reactionArray.some(id => id.equals(req.user._id));

  if (alreadyReacted) {
    // Remove reaction (toggle off)
    confession.reactions[reaction] = reactionArray.filter(id => !id.equals(req.user._id));
  } else {
    // Add reaction (toggle on)
    reactionArray.push(req.user._id);
  }

  await confession.save();

  // Return safe reaction counts
  const reactionCounts = {
    fire: confession.reactions.fire.length,
    laugh: confession.reactions.laugh.length,
    cry: confession.reactions.cry.length,
    skull: confession.reactions.skull.length,
  };

  // Return which ones current user has reacted to
  const userReactions = {
    fire: confession.reactions.fire.some(id => id.equals(req.user._id)),
    laugh: confession.reactions.laugh.some(id => id.equals(req.user._id)),
    cry: confession.reactions.cry.some(id => id.equals(req.user._id)),
    skull: confession.reactions.skull.some(id => id.equals(req.user._id)),
  };

  res.json({ reactionCounts, userReactions });
};

module.exports = { createConfession, getConfessions, reactToConfession };
