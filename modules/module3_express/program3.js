/* Question 3: Write an Express.js program that uses express.Router() to keep
   the students route in a separate file (routes/students.js). Mount the router
   in the main file at /students so that GET /students returns
   [{"id": 1, "name": "Anu"}]. Show both files and the output. */

const express = require('express');
const app = express();

const studentsRouter = require('./routes/students');
app.use('/students', studentsRouter);

app.listen(3000, () => {
    console.log('Server running on port 3000');
});
