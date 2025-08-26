const User = require('../model/User');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken')

class HomeController {

    async getLoginPage(req, res) {
        res.render('loginform'); // Flash messages are in res.locals
    }

    async getRegisterPage(req, res) {
        res.render('register'); // Flash messages are in res.locals
    }
    async dashboard(req, res) {
        res.render("dashboard", { username: req.user.name, email: req.user.email, id: req.user.id });
    }


    async updateProfilePage(req, res) {
        try {
            // user ID from session (best way) or params
            const userId =  req.params.id;
            console.log(userId);
            

            if (!userId) {
                req.flash("error_msg", "Please login first");
                return res.redirect("/login");
            }

            // Fetch user from DB
            const user = await User.findById(userId);

            if (!user) {
                req.flash("error_msg", "User not found");
                return res.redirect("/login");
            }

            // Render page with DB user data
            res.render("updateProfile", {
                username: user.username,
                email: user.email,
                id:user.id
            });
        } catch (error) {
            console.error(error);
            req.flash("error_msg", "Something went wrong");
            res.redirect("/dashboard");
        }
    }


     async createBlogPage(req,res){
        res.render('blogpage',{id:req.params.id})

     }



    // POST Routes REGISTER

    async register(req, res) {
        try {
            const { uname, email, password } = req.body;

            if (!uname || !email || !password) {
                req.flash('error_msg', 'All fields are required');
                return res.redirect('/register');
            }

            const existingUser = await User.findOne({ email });
            if (existingUser) {
                req.flash('error_msg', 'Email already registered');
                return res.redirect('/register');
            }

            const hashedPassword = await bcrypt.hash(password, 10);

            const newUser = new User({
                username: uname,
                email,
                password: hashedPassword
            });
            await newUser.save();

            req.flash('success_msg', 'Registration successful! Please login.');
            return res.redirect('/login');

        } catch (error) {
            console.error(error);
            req.flash('error_msg', 'Something went wrong. Please try again.');
            return res.redirect('/register');
        }
    }


    // POST ROUTES LOGIN

    async postLogin(req, res) {


        const { email, password } = req.body;

        try {
            if (!email || !password) {
                req.flash('error_msg', 'All fields are required');
                return res.redirect('/login');
            }

            const user = await User.findOne({ email });
            if (!user) {
                req.flash('error_msg', 'Invalid email or password');
                return res.redirect('/login');
            }

            const isMatch = await bcrypt.compare(password, user.password);
            if (!isMatch) {
                req.flash('error_msg', 'Invalid email or password');
                return res.redirect('/login');
            }

            // Generate JWT
            const payload = { id: user._id, email: user.email, name: user.username };
            const token = jwt.sign(payload, process.env.JWT_SECRET || 'mySecretKey', { expiresIn: '1h' });

            // Store token in HTTP-only cookie
            res.cookie('token', token, {
                httpOnly: true,
                maxAge: 3600000 // 1 hour
            });

            req.flash('success_msg', 'Login successful!');
            return res.redirect('/dashboard');

        } catch (error) {
            console.error(error);
            req.flash('error_msg', 'Something went wrong. Please try again.');
            return res.redirect('/login');
        }
    }

    // logout button
    async logout(req, res) {
        try {
            // Clear the cookie
            res.clearCookie("token");

            req.flash("success_msg", "You have been logged out successfully.");
            return res.redirect("/login");
        } catch (err) {
            console.error("Logout error:", err);
            req.flash("error_msg", "Something went wrong while logging out.");
            return res.redirect("/dashboard");
        }
    }



    async updateProfile(req, res) {
        try {
            const userId = req.params.id;
            console.log(userId);
            
            const { username, email, password } = req.body;

            if (!userId) {
                req.flash("error_msg", "Please login first");
                return res.redirect("/login");
            }

            // Fetch existing user
            const user = await User.findById(userId);

            if (!user) {
                req.flash("error_msg", "User not found");
                return res.redirect("/dashboard");
            }

            // Update fields
            user.username = username || user.username;
            user.email = email || user.email;

            // If password provided, hash it
            if (password && password.trim() !== "") {
                const salt = await bcrypt.genSalt(10);
                user.password = await bcrypt.hash(password, salt);
            }

            await user.save();

            req.flash("success_msg", "Profile updated successfully!");
            res.redirect("/dashboard");
        } catch (error) {
            console.error(error);
            req.flash("error_msg", "Something went wrong while updating profile");
            res.redirect("/update-profile");
        }
    }




   



}

module.exports = new HomeController();
