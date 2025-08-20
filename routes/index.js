const express = require('express');
const router = express.Router();
const bcrypt = require('bcrypt');
const User = require('../models/user-model');
const Product = require('../models/product-model');

// Home page route
router.get('/', (req, res) => {
    res.render('index', { title: 'Scatch - Welcome' });
});

// Shop page (sneakers)
router.get('/shop', async (req, res) => {
    try {
        const sneakers = await Product.find({ category: 'sneakers' }).lean();
        res.render('shop.ejs/index', { title: 'Sneakers Shop', products: sneakers, user: { id: req.cookies.userId, name: req.cookies.userFullname, isAdmin: req.cookies.isAdmin } });
    } catch (error) {
        console.error('Shop error:', error);
        res.status(500).send('Failed to load shop');
    }
});

// Admin dashboard (basic)
router.get('/admin', async (req, res) => {
    try {
        if (!req.cookies || req.cookies.isAdmin !== true && req.cookies.isAdmin !== 'true') {
            return res.status(403).send('Forbidden');
        }
        const products = await Product.find({}).lean();
        res.render('admin.ejs/index', { title: 'Admin Dashboard', products });
    } catch (error) {
        console.error('Admin error:', error);
        res.status(500).send('Failed to load admin');
    }
});

// Login page route
router.get('/login', (req, res) => {
    res.render('login', { 
        title: 'Scatch - Login',
        error: null,
        success: null
    });
});

// Login form submission
router.post('/login', async (req, res) => {
    try {
        const { fullname, password } = req.body;
        
        // Find user by fullname
        const user = await User.findOne({ fullname: fullname });
        
        if (!user) {
            return res.render('login', {
                title: 'Scatch - Login',
                error: 'User not found. Please check your credentials.',
                success: null
            });
        }
        
        // Check password
        const isPasswordValid = await bcrypt.compare(password, user.password);
        
        if (!isPasswordValid) {
            return res.render('login', {
                title: 'Scatch - Login',
                error: 'Invalid password. Please try again.',
                success: null
            });
        }
        
        // Set session/cookie for logged in user
        res.cookie('userId', user._id, { httpOnly: true });
        res.cookie('userFullname', user.fullname, { httpOnly: true });
        res.cookie('isAdmin', user.isadmin, { httpOnly: true });
        
        // Redirect based on user type
        if (user.isadmin) {
            res.redirect('/admin');
        } else {
            res.redirect('/shop');
        }
        
    } catch (error) {
        console.error('Login error:', error);
        res.render('login', {
            title: 'Scatch - Login',
            error: 'An error occurred during login. Please try again.',
            success: null
        });
    }
});

// Register page route
router.get('/register', (req, res) => {
    res.render('register', { 
        title: 'Scatch - Create Account',
        error: null,
        success: null
    });
});

// Register form submission
router.post('/register', async (req, res) => {
    try {
        const { fullname, password, confirmPassword, contact } = req.body;
        
        // Validation
        if (!fullname || !password || !confirmPassword || !contact) {
            return res.render('register', {
                title: 'Scatch - Create Account',
                error: 'All fields are required.',
                success: null
            });
        }
        
        if (password !== confirmPassword) {
            return res.render('register', {
                title: 'Scatch - Create Account',
                error: 'Passwords do not match.',
                success: null
            });
        }
        
        if (password.length < 6) {
            return res.render('register', {
                title: 'Scatch - Create Account',
                error: 'Password must be at least 6 characters long.',
                success: null
            });
        }
        
        // Check if user already exists
        const existingUser = await User.findOne({ fullname: fullname });
        if (existingUser) {
            return res.render('register', {
                title: 'Scatch - Create Account',
                error: 'Username already exists. Please choose a different one.',
                success: null
            });
        }
        
        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);
        
        // Create new user
        const newUser = new User({
            fullname: fullname,
            password: hashedPassword,
            contact: contact,
            isadmin: false,
            cart: [],
            orders: [],
            picture: ''
        });
        
        await newUser.save();
        
        res.render('register', {
            title: 'Scatch - Create Account',
            error: null,
            success: 'Account created successfully! You can now login.'
        });
        
    } catch (error) {
        console.error('Registration error:', error);
        res.render('register', {
            title: 'Scatch - Create Account',
            error: 'An error occurred during registration. Please try again.',
            success: null
        });
    }
});

// Logout route
router.get('/logout', (req, res) => {
    res.clearCookie('userId');
    res.clearCookie('userFullname');
    res.clearCookie('isAdmin');
    res.redirect('/login');
});

module.exports = router;
