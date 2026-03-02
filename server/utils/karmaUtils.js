const User = require('../models/User');

const KARMA_POINTS = {
  CREATE_POST: 3,
  RECEIVE_LIKE: 2,
  COMMENT: 1,
  CREATE_POLL: 3,
  RECEIVE_VOTE: 1,
  CONFESSION: 2,
  STREAK_BONUS: 1,
};

const BADGES = [
  { min: 0, badge: '🥉', title: 'Fresher' },
  { min: 11, badge: '🥈', title: 'Regular' },
  { min: 51, badge: '🥇', title: 'Popular' },
  { min: 151, badge: '⭐', title: 'Star' },
  { min: 500, badge: '👑', title: 'Campus Legend' },
];

/**
 * Award karma points atomically using $inc
 */
const awardKarma = async (userId, points) => {
  if (!userId || !points) return;
  await User.findByIdAndUpdate(userId, { $inc: { karma: points } });
};

/**
 * Get badge info based on karma score
 */
const getBadge = (karma) => {
  let result = BADGES[0];
  for (const b of BADGES) {
    if (karma >= b.min) result = b;
  }
  return result;
};

/**
 * Update user streak based on last post date.
 * Returns the new streak value.
 */
const updateStreak = async (userId) => {
  const user = await User.findById(userId);
  if (!user) return 0;

  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  if (user.lastPostDate) {
    const lastDate = new Date(user.lastPostDate);
    const lastDay = new Date(lastDate.getFullYear(), lastDate.getMonth(), lastDate.getDate());
    const diffDays = Math.floor((today - lastDay) / (1000 * 60 * 60 * 24));

    if (diffDays === 0) {
      // Already posted today, no streak change
      return user.streak;
    } else if (diffDays === 1) {
      // Posted yesterday — continue streak
      user.streak += 1;
    } else {
      // Missed a day — reset streak
      user.streak = 1;
    }
  } else {
    // First post ever
    user.streak = 1;
  }

  user.lastPostDate = now;
  await user.save();

  // Award streak bonus karma
  await awardKarma(userId, KARMA_POINTS.STREAK_BONUS);

  return user.streak;
};

module.exports = { KARMA_POINTS, awardKarma, getBadge, updateStreak };
