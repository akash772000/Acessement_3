const express = require('express');
const router = express.Router();
const HomeController = require('../controller/HomeController');
const Auth = require('../middleware/tokenVerify');
const upload = require('../helper/blogimageUpload');
const Blog=require('../model/Blog')

// GET routes
router.get('/login', HomeController.getLoginPage);
router.get('/register', HomeController.getRegisterPage);
router.get('/dashboard',Auth,HomeController.dashboard)
router.get("/update-profile/:id",Auth,HomeController.updateProfilePage);
router.get("/createBlog/:id",Auth,HomeController.createBlogPage);



// POST routes
router.post('/register', HomeController.register);
router.post('/login', HomeController.postLogin);
router.post('/logout', HomeController.logout);
router.post('/update-profile/:id',Auth,HomeController.updateProfile)
router.post("/createBlog/:id", Auth, upload.single("image"), async (req, res) => {
  try {
    const { title, body } = req.body;
    const image = req.file ? req.file.filename : null;

    await Blog.create({
      title,
      body,
      image,
      author: req.params.id, // <-- store logged-in user id
    });

    req.flash("success", "Blog created successfully.");
    res.send("Blog created successfully");
  } catch (err) {
    console.error("Error creating blog:", err);
    req.flash("error", "Error creating blog.");
    res.redirect("/dashboard");
  }
});


module.exports = router;
