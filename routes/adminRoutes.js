// ===============================
// ADMIN ROUTES
// ===============================

const express = require("express")
const router = express.Router()

const { isLoggedIn, isAdmin } = require("../utils/authMiddleware")
const adminController = require("../controllers/adminController")

// Protect all admin routes
router.use(isLoggedIn, isAdmin)

// ===============================
// DASHBOARD
// ===============================

router.get("/dashboard", (req, res) => {
    res.render("admin/dashboard")
})

// ===============================
// CREATE TEST
// ===============================

router.post("/create-test", adminController.createTest)

// ===============================
// ADD QUESTIONS UI
// ===============================

router.get("/add-questions-ui/:testId", (req, res) => {
    res.render("admin/addQuestions", { testId: req.params.testId })
})

// ===============================
// ADD QUESTIONS ACTION
// ===============================

router.post("/add-questions/:testId", adminController.addQuestions)

// ===============================
// VIEW TESTS
// ===============================

router.get("/tests", adminController.getAllTests)

// ===============================
// DOWNLOAD SUBMISSIONS
// ===============================

router.get("/download/:testId", adminController.downloadSubmissions)

module.exports = router