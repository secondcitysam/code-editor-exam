// ===============================
// AUTH MIDDLEWARE
// ===============================

// Check if user is logged in
function isLoggedIn(req, res, next) {

    if (!req.session.user) {
        return res.redirect("/login")
    }

    next()
}

// Check if admin
function isAdmin(req, res, next) {

    if (!req.session.user || req.session.user.role !== "admin") {
        return res.send("Access Denied (Admin only)")
    }

    next()
}

// Check if student
function isStudent(req, res, next) {

    if (!req.session.user || req.session.user.role !== "student") {
        return res.send("Access Denied (Student only)")
    }

    next()
}

module.exports = {
    isLoggedIn,
    isAdmin,
    isStudent
}