// ===============================
// ADMIN CONTROLLER
// ===============================

const { v4: uuidv4 } = require("uuid")
const db = require("../utils/jsonDB")

// ===============================
// CREATE TEST
// ===============================

exports.createTest = (req, res) => {

    const {
        name,
        testId,
        password,
        startTime,
        endTime
    } = req.body

    // Validation
    if (!name || !testId || !password || !startTime || !endTime) {
        return res.redirect("/admin/dashboard")
    }

    // Duplicate check
    const existing = db.findOne("tests.json", t => t.testId === testId)

    if (existing) {
        return res.redirect("/admin/dashboard")
    }

    const newTest = {
        id: uuidv4(),
        name,
        testId,
        password,
        startTime: new Date(startTime).toISOString(),
        endTime: new Date(endTime).toISOString(),
        questions: [],
        createdAt: new Date().toISOString()
    }

    db.insert("tests.json", newTest)

    // ✅ Redirect to tests page (better UX than dashboard)
    res.redirect("/admin/tests")
}


// ===============================
// GET ALL TESTS (ADMIN VIEW)
// ===============================

exports.getAllTests = (req, res) => {

    const tests = db.readData("tests.json")

    const now = new Date()

    const enriched = tests.map(test => {

        const start = new Date(test.startTime)
        const end = new Date(test.endTime)

        let status = "UPCOMING"

        if (now >= start && now <= end) {
            status = "LIVE"
        } else if (now > end) {
            status = "COMPLETED"
        }

        return {
            ...test,
            status
        }
    })

    res.render("admin/tests", { tests: enriched })
}


// ===============================
// ADD QUESTIONS TO TEST
// ===============================

exports.addQuestions = (req, res) => {

    const { testId } = req.params

    let questions = []

    for (let i = 1; i <= 10; i++) {
        questions.push({
            title: req.body[`title_${i}`],
            statement: req.body[`statement_${i}`]
        })
    }

    // Validation (soft)
    if (!questions || questions.length !== 10) {
        return res.redirect(`/admin/add-questions-ui/${testId}`)
    }

    const updated = db.update(
        "tests.json",
        t => t.testId === testId,
        (test) => ({
            ...test,
            questions: questions.map((q, index) => ({
                id: index + 1,
                title: q.title || `Question ${index + 1}`,
                statement: q.statement || "",
                inputFormat: "",
                outputFormat: "",
                constraints: ""
            }))
        })
    )

    if (!updated) {
        return res.redirect("/admin/tests")
    }

    // ✅ Redirect to tests page after adding questions
    res.redirect("/admin/tests")
}


// ===============================
// DOWNLOAD SUBMISSIONS
// ===============================

exports.downloadSubmissions = (req, res) => {

    const { testId } = req.params

    const attempts = db.findMany("attempts.json", a => a.testId === testId)

    if (!attempts.length) {
        return res.redirect("/admin/tests")
    }

    const output = attempts.map(a => ({
        studentId: a.studentId,
        answers: a.answers || [],
        hasSubmitted: a.hasSubmitted,
        submittedAt: a.submittedAt || null,
        startedAt: a.startedAt
    }))

    res.setHeader("Content-Disposition", `attachment; filename=${testId}_submissions.json`)
    res.setHeader("Content-Type", "application/json")

    res.send(JSON.stringify(output, null, 2))
}