// ===============================
// STUDENT CONTROLLER
// ===============================

const db = require("../utils/jsonDB")

// ===============================
// GET AVAILABLE TESTS
// ===============================
exports.getAvailableTests = (req, res) => {

    const tests = db.readData("tests.json")
    const attempts = db.readData("attempts.json")

    const studentId = req.session.user.id
    const now = new Date()

    const visibleTests = tests
        .map(test => {

            const start = new Date(test.startTime)
            const end = new Date(test.endTime)

            let status = "UPCOMING"

            if (now >= start && now <= end) {
                status = "LIVE"
            } else if (now > end) {
                status = "COMPLETED"
            }

            // check attempt
            const attempt = attempts.find(a =>
                a.studentId === studentId && a.testId === test.testId
            )

            return {
                testId: test.testId,
                name: test.name,
                startTime: test.startTime,
                endTime: test.endTime,
                status,
                hasAttempted: !!attempt
            }
        })
        .filter(test =>
            test.status !== "COMPLETED" &&
            !test.hasAttempted // 🚨 hide attempted tests
        )

    res.render("student/dashboard", { tests: visibleTests })
}


// ===============================
// ENTER TEST
// ===============================

exports.enterTest = (req, res) => {

    const { testId, password } = req.body
    const studentId = req.session.user.id

    const test = db.findOne("tests.json", t => t.testId === testId)

    if (!test) {
        return res.redirect("/student/dashboard")
    }

    if (test.password !== password) {
        return res.redirect(`/student/enter/${testId}`)
    }

    const now = new Date()
    const start = new Date(test.startTime)
    const end = new Date(test.endTime)

    if (!(now >= start && now <= end)) {
        return res.redirect("/student/dashboard")
    }

    let attempt = db.findOne("attempts.json", a =>
        a.studentId === studentId && a.testId === testId
    )

    if (!attempt) {
        attempt = {
            studentId,
            testId,
            hasExited: false,
            hasSubmitted: false,
            answers: [],
            startedAt: new Date().toISOString()
        }

        db.insert("attempts.json", attempt)
    }

    // ===============================
    // RESTRICTIONS
    // ===============================

    if (attempt.hasSubmitted) {
        return res.redirect("/student/dashboard")
    }

    if (attempt.hasExited) {
        return res.redirect("/student/dashboard")
    }

    // ===============================
    // SUCCESS
    // ===============================

    res.render("student/test", {
        test,
        attempt
    })
}


// ===============================
// EXIT TEST
// ===============================

exports.exitTest = (req, res) => {

    const { testId } = req.body
    const studentId = req.session.user.id

    db.update(
        "attempts.json",
        a => a.studentId === studentId && a.testId === testId,
        (a) => ({
            ...a,
            hasExited: true
        })
    )

    // redirect instead of send
    res.redirect("/student/dashboard")
}


// ===============================
// SUBMIT TEST
// ===============================

exports.submitTest = (req, res) => {

    const { testId } = req.body
    const studentId = req.session.user.id

    db.update(
        "attempts.json",
        a => a.studentId === studentId && a.testId === testId,
        (a) => ({
            ...a,
            hasSubmitted: true,
            submittedAt: new Date().toISOString()
        })
    )

    // redirect to dashboard after submission
    res.redirect("/student/dashboard")
}


// ===============================
// SAVE ANSWER
// ===============================

exports.saveAnswer = (req, res) => {

    const { testId, questionId, code } = req.body
    const studentId = req.session.user.id

    db.update(
        "attempts.json",
        a => a.studentId === studentId && a.testId === testId,
        (a) => {

            let answers = a.answers || []

            const existing = answers.find(ans => ans.questionId === questionId)

            if (existing) {
                existing.code = code
            } else {
                answers.push({ questionId, code })
            }

            return {
                ...a,
                answers
            }
        }
    )

    // keep this as response (AJAX call)
    res.send("saved")
}