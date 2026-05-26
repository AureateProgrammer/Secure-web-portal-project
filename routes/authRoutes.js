const express = require('express');
const passport = require('passport');
const generateToken = require('../utils/generateToken');

const router = express.Router();

router.get('/github', passport.authenticate('github', { scope: ['user:email'] }));

router.get(
  '/github/callback',
  passport.authenticate('github', { failureRedirect: '/auth/github/failure', session: false }),
  (req, res) => {
    const token = generateToken(req.user);

    res.json({
      message: 'GitHub authentication successful',
      token,
      user: {
        id: req.user.id,
        name: req.user.name,
        email: req.user.email,
      },
    });
  }
);

router.get('/github/failure', (req, res) => {
  res.status(401).json({ message: 'GitHub authentication failed' });
});

module.exports = router;
