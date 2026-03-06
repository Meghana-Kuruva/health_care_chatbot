const express = require("express");
const router = express.Router();
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");

// Authentication middleware
const auth = async (req, res, next) => {
    try {
        const token = req.header("Authorization").replace("Bearer ", "");
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const user = await User.findOne({ _id: decoded._id });
        if (!user) throw new Error();
        req.user = user;
        next();
    } catch (error) {
        res.status(401).send({ error: "Please authenticate." });
    }
};

// Register
router.post("/register", async (req, res) => {
    try {
        const { name, email, password, role, specialization } = req.body;
        const existingUser = await User.findOne({ email });
        if (existingUser) return res.status(400).send({ error: "Email already exists" });

        const hashedPassword = await bcrypt.hash(password, 8);
        const user = new User({ name, email, password: hashedPassword, role, specialization });
        await user.save();

        const token = jwt.sign({ _id: user._id.toString() }, process.env.JWT_SECRET);
        res.status(201).send({ user, token });
    } catch (error) {
        res.status(400).send({ error: error.message });
    }
});

// Login
router.post("/login", async (req, res) => {
    try {
        const { email, password } = req.body;
        const user = await User.findOne({ email });
        if (!user) return res.status(400).send({ error: "Incorrect email/password" });

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) return res.status(400).send({ error: "Incorrect email/password" });

        const token = jwt.sign({ _id: user._id.toString() }, process.env.JWT_SECRET);
        res.send({ user, token });
    } catch (error) {
        res.status(500).send({ error: error.message });
    }
});

// Get profile
router.get("/me", auth, async (req, res) => {
    res.send(req.user);
});

// Get all doctors
router.get("/doctors", auth, async (req, res) => {
    try {
        const doctors = await User.find({ role: "doctor" }).select("-password");
        res.send(doctors);
    } catch (error) {
        res.status(500).send({ error: error.message });
    }
});

// Get all patients
router.get("/patients", auth, async (req, res) => {
    try {
        const patients = await User.find({ role: "patient" }).select("-password");
        res.send(patients);
    } catch (error) {
        res.status(500).send({ error: error.message });
    }
});

module.exports = { router, auth };

