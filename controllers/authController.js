// ===============================
// AUTH CONTROLLER
// ===============================

const { v4: uuidv4 } = require("uuid")
const db = require("../utils/jsonDB")

// ===============================
// SIGNUP
// ===============================

exports.signup = (req, res) => {

    const { email, password, role } = req.body

    // Basic validation
    if (!email || !password || !role) {
        return res.send("All fields required")
    }

    // Check if user already exists
    const existingUser = db.findOne("users.json", u => u.email === email)

    if (existingUser) {
        return res.send("User already exists")
    }

    const newUser = {
        id: uuidv4(),
        email,
        password,
        role // "admin" or "student"
    }

    db.insert("users.json", newUser)
req.session.user = {
    id: newUser.id,
    role: newUser.role
}

if (newUser.role === "admin") {
    return res.redirect("/admin/dashboard")
} else {
    return res.redirect("/student/dashboard")
}
}

// ===============================
// LOGIN
// ===============================

exports.login = (req, res) => {

    const { email, password } = req.body

    const user = db.findOne("users.json", u => u.email === email)

    if (!user || user.password !== password) {
        return res.send("Invalid credentials")
    }

    // Store session
    req.session.user = {
        id: user.id,
        role: user.role
    }

    // Redirect based on role
    if (user.role === "admin") {
        return res.redirect("/admin/dashboard")
    } else {
        return res.redirect("/student/dashboard")
    }
}

// ===============================
// LOGOUT
// ===============================

exports.logout = (req, res) => {

    req.session.destroy(() => {
        res.redirect("/login")
    })
}