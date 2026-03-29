const express = require('express');
const connectDB = require('./config/connectdb');
const cookieParser = require('cookie-parser');
const passport = require("passport");
const session = require("express-session");
const userRouter = require("./routes/userrouter");

require('dotenv').config();
connectDB();

const app = express();
app.use(cookieParser());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
// 🔥 important
 require("./utils/goggleauth"); // Google auth strategy ko initialize karne ke liye

app.use(session({
  secret: "secretkey",
  resave: false,
  saveUninitialized: true,
}));

app.use(passport.initialize());
app.use(passport.session());

// Routes
app.use('/auth', require('./routes/Authroutes'));
app.use('/user', userRouter);

const PORT = process.env.PORT || 3000;

app.get('/', (req, res) => {
  res.send('Hello, World!');
});
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});

module.exports = app;

