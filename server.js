// ===============================
// IMPORTS
// ===============================


process.on("uncaughtException", (err) => {
    console.error("UNCAUGHT EXCEPTION:", err)
})

process.on("unhandledRejection", (err) => {
    console.error("UNHANDLED REJECTION:", err)
})

const express = require("express")
const path = require("path")
const bodyParser = require("body-parser")

// Session config
const sessionMiddleware = require("./config/session")

const db = require("./utils/jsonDB")


const app = express()

// TEST DB
app.get("/test-db", (req, res) => {

    db.insert("users.json", {
        id: "test1",
        name: "Samyak"
    })

    const user = db.findOne("users.json", u => u.id === "test1")

    res.json(user)
})

// Routes (currently empty structure)
const authRoutes = require("./routes/authRoutes")
const adminRoutes = require("./routes/adminRoutes")
const studentRoutes = require("./routes/studentRoutes")

// ===============================
// APP INIT
// ===============================


// ===============================
// MIDDLEWARE SETUP
// ===============================

// Parse form data (POST)
app.use(bodyParser.urlencoded({ extended: true }))

// Parse JSON
app.use(express.json())

// Session (VERY IMPORTANT - before routes)
app.use(sessionMiddleware)

// Static files (CSS, JS)
app.use(express.static(path.join(__dirname, "public")))

// ===============================
// VIEW ENGINE
// ===============================

app.set("view engine", "ejs")
app.set("views", path.join(__dirname, "views"))

// ===============================
// GLOBAL REQUEST LOGGER (DEBUG)
// ===============================

app.use((req, res, next) => {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`)
    next()
})

app.use((req, res, next) => {
    res.locals.user = req.session.user || null
    next()
})

// ===============================
// ROUTES
// ===============================

// Auth routes (login/signup)
app.use("/", authRoutes)

// Admin routes
app.use("/admin", adminRoutes)

// Student routes
app.use("/student", studentRoutes)

// ===============================
// ROOT REDIRECT
// ===============================

app.get("/", (req, res) => {
    res.redirect("/login")
})

// ===============================
// ERROR HANDLER (BASIC)
// ===============================

app.use((err, req, res, next) => {
    console.error("Error:", err)
    res.status(500).send("Something went wrong")
})

// ===============================
// SERVER START
// ===============================

const PORT = process.env.PORT || 5001

app.listen(PORT, () => {
    console.log("===================================")
    console.log(`🚀 Server running on port ${PORT}`)
    console.log(`👉 http://localhost:${PORT}`)
    console.log("===================================")
})