import express from 'express';
const app = express();
app.listen(3001, () => {
    console.log('[test]: Server is running at http://localhost:3001');
});
