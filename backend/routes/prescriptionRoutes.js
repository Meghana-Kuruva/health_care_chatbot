const express = require("express");
const router = express.Router();
const Prescription = require("../models/Prescription");
const { auth } = require("./authRoutes");

// Create prescription (Doctor only)
router.post("/create", auth, async (req, res) => {
    try {
        if (req.user.role !== "doctor") return res.status(403).send({ error: "Only doctors can prescribe" });

        const { patientId, patientName, medications, instructions } = req.body;
        const prescription = new Prescription({
            doctor: req.user._id,
            patient: patientId,
            patientName,
            medications,
            instructions,
        });
        await prescription.save();
        res.status(201).send(prescription);
    } catch (error) {
        res.status(400).send({ error: error.message });
    }
});

// Get prescriptions for a user (either as doctor or patient)
router.get("/history", auth, async (req, res) => {
    try {
        const query = req.user.role === "doctor" ? { doctor: req.user._id } : { patient: req.user._id };
        const prescriptions = await Prescription.find(query).populate("doctor", "name specialization").populate("patient", "name");
        res.send(prescriptions);
    } catch (error) {
        res.status(500).send({ error: error.message });
    }
});

module.exports = router;
