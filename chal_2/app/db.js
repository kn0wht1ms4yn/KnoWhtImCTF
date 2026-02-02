import crypto from 'crypto';

export default class db {
    constructor() {
        setInterval(() => {
            console.log('clearing sessions');
            this.db.forEach(item => item.session && item.session.destroy());
            this.initDb();
        }, 300000);
        this.initDb();
    }

    initDb() {
        this.db = [
            {
                username: 'admin',
                password: crypto.randomBytes(32).toString('hex'),
                session: null
            }
        ];
    }

    userExists(username) {
        return this.db.filter(item => item.username === username).length;
    }

    addUser(username, password, session) {
        this.db.push({
            username,
            password,
            session
        });
    }

    checkAuth(username, password, session) {
        const user = this.db.find(item => item.username === username && item.password === password);
        if (user) {
            user.session = session;
        }
        return user;
    }
}