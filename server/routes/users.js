// server/routes/users.js
const router = require('express').Router();
let User = require('../models/user.model');

router.route('/').get((req, res) => {
    const { search } = req.query;
    let query = {};
    if (search) {
        // Search by 'name' instead of 'username'
        query = { name: { $regex: search, $options: 'i' } };
    }
  User.find(query)
    .then(users => res.json(users))
    .catch(err => res.status(400).json('Error: ' + err));
});

module.exports = router;