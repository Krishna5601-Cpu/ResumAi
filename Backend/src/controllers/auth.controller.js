const userModel = require("../models/user.model");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const tokenBlacklistModel = require("../models/blacklist.model");

// Cookie settings: JS can't read it, and it's only sent over https in production
const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
  maxAge: 24 * 60 * 60 * 1000, // 1 day
};

// Create a JWT and store it in the cookie
function setAuthCookie(res, user) {
  const token = jwt.sign(
    { id: user._id, username: user.username },
    process.env.JWT_SECRET,
    { expiresIn: "1d" },
  );
  res.cookie("token", token, cookieOptions);
}

// Only send safe user fields to the client
function publicUser(user) {
  return { id: user._id, username: user.username, email: user.email };
}

/**
 * @name registerUserController
 * @description register a new user, expects username, email and password in the request body
 * @access Public
 */
async function registerUserController(req, res) {
  const { username, email, password } = req.body;

  const isUserAlreadyExists = await userModel.findOne({
    $or: [{ username }, { email }],
  });

  if (isUserAlreadyExists) {
    return res.status(400).json({
      message: "Account already exists with this email address or username",
    });
  }

  const hash = await bcrypt.hash(password, 10);
  const user = await userModel.create({ username, email, password: hash });

  setAuthCookie(res, user);

  res.status(201).json({
    message: "User registered successfully",
    user: publicUser(user),
  });
}

/**
 * @name loginUserController
 * @description login a user, expects email and password in the request body
 * @access Public
 */
async function loginUserController(req, res) {
  const { email, password } = req.body;

  const user = await userModel.findOne({ email });
  const isPasswordValid =
    user && (await bcrypt.compare(password, user.password));

  // Same message for both cases so we don't reveal which emails exist
  if (!isPasswordValid) {
    return res.status(400).json({ message: "Invalid email or password" });
  }

  setAuthCookie(res, user);

  res.status(200).json({
    message: "User loggedIn successfully.",
    user: publicUser(user),
  });
}

/**
 * @name logoutUserController
 * @description clear token from user cookie and add the token in blacklist
 * @access public
 */
async function logoutUserController(req, res) {
  const token = req.cookies.token;

  if (token) {
    await tokenBlacklistModel.create({ token });
  }

  // Options must match the ones used when setting the cookie
  res.clearCookie("token", { ...cookieOptions, maxAge: undefined });

  res.status(200).json({ message: "User logged out successfully" });
}

/**
 * @name getMeController
 * @description get the current logged in user details.
 * @access private
 */
async function getMeController(req, res) {
  const user = await userModel.findById(req.user.id);

  // User may have been deleted after the token was issued
  if (!user) {
    return res.status(404).json({ message: "User not found." });
  }

  res.status(200).json({
    message: "User details fetched successfully",
    user: publicUser(user),
  });
}

module.exports = {
  registerUserController,
  loginUserController,
  logoutUserController,
  getMeController,
};
