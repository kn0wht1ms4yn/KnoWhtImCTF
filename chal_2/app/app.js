import express from 'express';
import session from 'express-session';
import path from 'path';
import crypto from 'crypto';
import db from './db.js';

const app = express()

// middleware
app.use(express.urlencoded());
app.use('/static', express.static(path.join(process.cwd(), 'static')));
app.use(session({
    resave: false,
    saveUninitialized: false,
    secret: crypto.randomBytes(32).toString('hex')
}));
function isAuthenticated(req, res, next) {
    const username = req.session.username;

    if (!username) {
        return res.redirect('/#Must be authenticated.');
    }
    next();
}
function isAdmin(req, res, next) {
    const username = req.session.username;
    if (username !== 'admin') {
        req.session.destroy();
        return res.redirect('/#Must be admin.');
    }
    next();
}

// routes
app.get('/', (req, res) => {
    const username = req.session.username;

    if (username) {
        return res.redirect('/home');
    }

    return res.sendFile(path.join(process.cwd(), 'views', 'index.html'));
});

const user_db = new db();

app.get('/register', (req, res) => {
    return res.sendFile(path.join(process.cwd(), 'views', 'register.html'));
});

app.post('/register', (req, res) => {
    const username = req.body.username;
    const password = req.body.password;

    if (!username || ! password) {
        return res.redirect('/register#Missing info.');
    }
    if (username.length > 32 || password.length > 32 ) {
        return res.redirect('/register#Invalid info.');
    }

    req.session.username = username;
    req.session.password = password;

    return res.redirect('/createAccount');
});

app.get('/login', (req, res) => {
    return res.sendFile(path.join(process.cwd(), 'views', 'login.html'));
});

app.post('/login', (req, res) => {
    const username = req.body.username;
    const password = req.body.password;
    if (!username || ! password) {
        return res.redirect('/login#Missing info.');
    }
    const session = req.session;
    const authSuccess = user_db.checkAuth(username, password, session);

    if (!authSuccess) {
        return res.redirect('/login#Login failed.');
    }

    req.session.username = username;
    return res.redirect('/home');
});

app.get('/createAccount', (req, res) => {
    const username = req.session.username;
    const password = req.session.password;

    if (!username || !password) {
        return res.redirect('/register#There was an error.');
    }

    // does account for username already exist?
    const exists = user_db.userExists(username);
    if (exists) {
        req.session.destroy();
        return res.redirect('/register#User already exists.');
    }
    
    user_db.addUser(username, password, req.session);

    return res.redirect('/login');
});

app.post('/sayn', isAuthenticated, (req, res) => {
    const sayn = req.body.sayn;
    if (!sayn) {
        return res.redirect('/home#Missing Info.');
    }
    if (sayn.length > 150) {
        return res.redirect('/home#Sayn must not exceed 150 characters.');
    }
    console.log(`set sayn=${sayn}`)
    req.session.sayn = sayn;
    return res.redirect('/home');
});

app.get('/sayn', isAuthenticated, (req, res) => {
    const sayn = req.session.sayn;
    console.log(`get sayn=${sayn}`)
    return res.json({ sayn });
});

app.get('/home', isAuthenticated, (req, res) => {
    return res.sendFile(path.join(process.cwd(), 'views', 'home.html'));
});

app.get('/admin', isAdmin, (req, res) => {
    return res.sendFile(path.join(process.cwd(), 'views', 'admin.html'));
});

// startapp
app.listen(3333, (req, res) => {
    console.log('App running :)');
});