// ===============================
// JSON DATABASE UTILITY
// ===============================

const fs = require("fs")
const path = require("path")

// Base data folder
const basePath = path.join(__dirname, "..", "data")

// ===============================
// INTERNAL HELPER
// ===============================

function getFilePath(fileName) {
    return path.join(basePath, fileName)
}

// ===============================
// READ DATA
// ===============================

function readData(fileName) {
    const filePath = getFilePath(fileName)

    // If file doesn't exist → create it
    if (!fs.existsSync(filePath)) {
        fs.writeFileSync(filePath, JSON.stringify([], null, 2))
    }

    try {
        const raw = fs.readFileSync(filePath)
        return JSON.parse(raw)
    } catch (err) {
        console.error("Read Error:", err)
        return []
    }
}

// ===============================
// WRITE DATA
// ===============================

function writeData(fileName, data) {
    const filePath = getFilePath(fileName)

    try {
        fs.writeFileSync(filePath, JSON.stringify(data, null, 2))
    } catch (err) {
        console.error("Write Error:", err)
    }
}

// ===============================
// FIND ONE
// ===============================

function findOne(fileName, predicateFn) {
    const data = readData(fileName)
    return data.find(predicateFn)
}

// ===============================
// FIND MANY
// ===============================

function findMany(fileName, predicateFn) {
    const data = readData(fileName)
    return data.filter(predicateFn)
}

// ===============================
// INSERT
// ===============================

function insert(fileName, newItem) {
    const data = readData(fileName)

    data.push(newItem)

    writeData(fileName, data)

    return newItem
}

// ===============================
// UPDATE
// ===============================

function update(fileName, predicateFn, updateFn) {
    const data = readData(fileName)

    let updated = false

    const newData = data.map(item => {
        if (predicateFn(item)) {
            updated = true
            return updateFn(item)
        }
        return item
    })

    writeData(fileName, newData)

    return updated
}

// ===============================
// DELETE
// ===============================

function remove(fileName, predicateFn) {
    const data = readData(fileName)

    const newData = data.filter(item => !predicateFn(item))

    writeData(fileName, newData)
}

// ===============================
// EXPORTS
// ===============================

module.exports = {
    readData,
    writeData,
    findOne,
    findMany,
    insert,
    update,
    remove
}