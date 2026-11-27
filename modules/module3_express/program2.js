/* Question 2: Write an Express.js program that uses a middleware function
   to print the HTTP method and URL of every incoming request in the
   terminal. The middleware must then pass control to the route.
   Show the program and its output. */

const express = require('express');
const app = express();

app.use((req, res, next) => {
    console.log(req.method, req.url);
    next();
});

app.get('/', (req, res) => {
    res.send('Home');
});

app.listen(3000, () => {
    console.log('Server running on port 3000');
});
