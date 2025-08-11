// server/routes/groups.js
const router = require('express').Router();
let Group = require('../models/group.model');

// Get all groups
router.route('/').get((req, res) => {
  Group.find()
    // Populate the 'name' field from the User model
    .populate('users', 'name') 
    .then(groups => res.json(groups))
    .catch(err => res.status(400).json('Error: ' + err));
});

// Add a new group
router.route('/add').post((req, res) => {
  const name = req.body.name;
  const users = req.body.users;

  const newGroup = new Group({ name, users });

  newGroup.save()
    .then(() => res.json('Group added!'))
    .catch(err => res.status(400).json('Error: ' + err));
});

// Add a user to an existing group
router.route('/adduser').post(async (req, res) => {
    try {
        const { groupId, userId } = req.body;
        const group = await Group.findById(groupId);
        if (!group.users.includes(userId)) {
            group.users.push(userId);
            await group.save();
            res.json('User added to group!');
        } else {
            res.status(400).json('User already in group.');
        }
    } catch (err) {
        res.status(400).json('Error: ' + err);
    }
});

// Get a single group by ID
router.route('/:id').get((req, res) => {
    Group.findById(req.params.id)
        .populate('users', 'name')
        .then(group => res.json(group))
        .catch(err => res.status(400).json('Error: ' + err));
});


module.exports = router;