// ===============================
// STUDENT ROUTES
// ===============================

const express = require("express")
const router = express.Router()

const { isLoggedIn, isStudent } = require("../utils/authMiddleware")
const studentController = require("../controllers/studentController")

// Protect routes
router.use(isLoggedIn, isStudent)

// ===============================
// DASHBOARD (USES CONTROLLER)
// ===============================

router.get("/dashboard", studentController.getAvailableTests)

// ===============================
// ENTER TEST PAGE (PASSWORD UI)
// ===============================

router.get("/enter/:testId", (req, res) => {
    res.render("student/enterTest", { testId: req.params.testId })
})

// ===============================
// ENTER TEST ACTION
// ===============================

router.post("/enter-test", studentController.enterTest)

// ===============================
// EXIT TEST
// ===============================

router.post("/exit-test", studentController.exitTest)

// ===============================
// SUBMIT TEST
// ===============================

router.post("/submit-test", studentController.submitTest)

// ===============================
// SAVE ANSWER
// ===============================

router.post("/save-answer", studentController.saveAnswer)

module.exports = router