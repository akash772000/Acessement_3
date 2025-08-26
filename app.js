const express = require('express');
const path = require('path');
const dotenv = require('dotenv');
const cookieParser = require('cookie-parser');
const session = require('express-session');
const flash = require('connect-flash');

dotenv.config();

// Database Connection
const Connection = require('./app/config/DbConfig');
Connection();

const app = express();

// Middlewares
app.use(cookieParser());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Setup EJS
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Serve static files
app.use(express.static(path.join(__dirname, 'public')));

// Session & Flash setup
app.use(session({
    secret: process.env.SESSION_SECRET || 'mySecretKey',
    resave: false,
    saveUninitialized: true
}));
app.use(flash());

// Make flash messages available in all views
app.use((req, res, next) => {
    res.locals.success_msg = req.flash('success_msg')[0] || null;
    res.locals.error_msg = req.flash('error_msg')[0] || null;
    next();
});

// Routes
const userRouter = require('./app/router/userRouter');
app.use('/', userRouter);

// Start server
const port =2727||process.env.PORT;
app.listen(port, () => {
    console.log(`App is running on port ${port}`);
});
