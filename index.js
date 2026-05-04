const express = require('express');
const businessesRouter = require('./routes/businesses');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use('/api/businesses', businessesRouter);

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

module.exports = app;
