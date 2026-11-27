// routes/students.js
const express = require('express');
const router = express.Router();

router.get('/', (req, res) => {
    res.json([{ id: 1, name: "Anu" }]);
});

module.exports = router;
