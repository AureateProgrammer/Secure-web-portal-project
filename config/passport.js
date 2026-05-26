const GitHubStrategy = require('passport-github2').Strategy;
const User = require('../models/User');

const getPrimaryEmail = (profile) => {
  const emailEntry = profile.emails && profile.emails[0];
  return emailEntry ? emailEntry.value.toLowerCase() : undefined;
};

module.exports = (passport) => {
  passport.use(
    new GitHubStrategy(
      {
        clientID: process.env.GITHUB_CLIENT_ID,
        clientSecret: process.env.GITHUB_CLIENT_SECRET,
        callbackURL: process.env.GITHUB_CALLBACK_URL,
        scope: ['user:email'],
      },
      async (accessToken, refreshToken, profile, done) => {
        try {
          const email = getPrimaryEmail(profile);
          const githubId = profile.id;

          let user = await User.findOne({ githubId });

          if (!user && email) {
            user = await User.findOne({ email });

            if (user) {
              user.githubId = githubId;
              user.name = user.name || profile.displayName || profile.username;
              await user.save();
            }
          }

          if (!user) {
            user = await User.create({
              name: profile.displayName || profile.username,
              email,
              githubId,
            });
          }

          return done(null, user);
        } catch (error) {
          return done(error);
        }
      }
    )
  );

  passport.serializeUser((user, done) => {
    done(null, user.id);
  });

  passport.deserializeUser(async (id, done) => {
    try {
      const user = await User.findById(id);
      done(null, user);
    } catch (error) {
      done(error);
    }
  });
};
