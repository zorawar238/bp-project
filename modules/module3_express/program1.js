/* Question 1: Write an Express.js program that creates a server on port 3000.
   When a user opens http://localhost:3000/ in the browser, the server should
   respond with the message "Hello, Express!". Show the program and its output. */

const express = require('express');
const app = express();

app.get('/', (req, res) => {
    res.send('Hello, Express!');
});

app.listen(3000, () => {
    console.log('Server running on port 3000');
});
