// ===============================
// SESSION CONFIGURATION
// ===============================

const session = require("express-session")

// We export this so server.js can use it
module.exports = session({

    // Secret key (used to sign session ID)
    secret: "exam_app_super_secret_key",

    // Do NOT save session if nothing changed
    resave: false,

    // Save new sessions even if empty
    saveUninitialized: true,

    // Cookie settings
    cookie: {

        // IMPORTANT:
        // false because we are running locally (HTTP)
        // Render will still work fine
        secure: false,

        // Session expiry (2 hours)
        maxAge: 1000 * 60 * 60 * 2
    }

})