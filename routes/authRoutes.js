// ===============================
// AUTH ROUTES
// ===============================

const express = require("express")
const router = express.Router()

const authController = require("../controllers/authController")

// ===============================
// VIEW ROUTES (TEMP)
// ===============================

// Login page
router.get("/login", (req, res) => {
    res.render("auth/login")
})

router.get("/signup", (req, res) => {
    res.render("auth/signup")
})
// ===============================
// ACTION ROUTES
// ===============================

router.post("/signup", authController.signup)
router.post("/login", authController.login)

router.get("/logout", authController.logout)

module.exports = router