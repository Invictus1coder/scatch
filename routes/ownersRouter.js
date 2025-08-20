const express = require('express');
const router = express.Router();
const ownerModel = require("../models/owner-model");

router.use(express.json());
// POST /owners/create
router.post('/create', async function (req, res) {
  try {
    // Find all owners
    let owners = await ownerModel.find();

    // If owners already exist, block creation
    if (owners.length > 0) {
      return res
        .status(503)
        .send("You don't have permission to create a new owner");
    }

    // Destructure data from request body
    const { fullname, email, password } = req.body;

    // Check if all required fields are provided
    if (!fullname || !email || !password) {
      return res.status(400).send("fullname, email, and password are required");
    }

    // Create new owner
    let createdOwner = await ownerModel.create({
      fullname,
      email,
      password,
    });

    res.status(201).send(createdOwner);

  } catch (err) {
    console.error(err); // log the actual error
    res.status(500).send("Internal Server Error");
  }
});

// GET /owners
router.get('/', (req, res) => {
  res.send('Owners route works!');
});

module.exports = router;
