const express = require('express');
const router = express.Router();
const User = require('../models/user-model');

router.use(express.json());

// Promote a user to admin (one-time manual call)
router.post('/:id/promote', async (req, res) => {
  try {
    const updated = await User.findByIdAndUpdate(
      req.params.id,
      { isadmin: true },
      { new: true }
    );
    if (!updated) return res.status(404).send('User not found');
    res.json(updated);
  } catch (err) {
    console.error(err);
    res.status(500).send('Failed to promote user');
  }
});

module.exports = router;
