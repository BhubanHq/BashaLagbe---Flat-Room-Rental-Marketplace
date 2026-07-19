const passport = require('passport');
const GoogleStrategy = require('passport-google-oauth20').Strategy;
const User = require('../models/User');

const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID;
const GOOGLE_CLIENT_SECRET = process.env.GOOGLE_CLIENT_SECRET;
const GOOGLE_CALLBACK_URL = process.env.GOOGLE_CALLBACK_URL || 'http://localhost:5000/api/auth/google/callback';

if (GOOGLE_CLIENT_ID && GOOGLE_CLIENT_SECRET) {
  passport.use(new GoogleStrategy({
    clientID: GOOGLE_CLIENT_ID,
    clientSecret: GOOGLE_CLIENT_SECRET,
    callbackURL: GOOGLE_CALLBACK_URL,
  }, async (accessToken, refreshToken, profile, done) => {
    try {
      let user = await User.findOne({ googleId: profile.id });

      if (!user) {
        const email = profile.emails && profile.emails[0] && profile.emails[0].value;
        // Link to an existing email/password account if one already exists
        if (email) {
          user = await User.findOne({ email });
        }
        if (user) {
          user.googleId = profile.id;
          await user.save();
        } else {
          user = new User({
            name: profile.displayName,
            email,
            googleId: profile.id,
            role: 'renter',
          });
          await user.save();
        }
      }

      done(null, user);
    } catch (error) {
      done(error, null);
    }
  }));
} else {
  console.warn('[passport] GOOGLE_CLIENT_ID/GOOGLE_CLIENT_SECRET not set — Google OAuth login is disabled');
}

module.exports = passport;
