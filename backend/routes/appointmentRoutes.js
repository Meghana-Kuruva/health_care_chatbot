const express = require("express");
const router = express.Router();
const Appointment = require("../models/Appointment");
const User = require("../models/User");
const { auth } = require("./authRoutes");

// 1. Book an Appointment
router.post("/book", auth, async (req, res) => {
    try {
        const { doctorId, date, timeSlot, type, reason } = req.body;

        // Check if doctor exists and is a doctor
        const doctor = await User.findOne({ _id: doctorId, role: "doctor" });
        if (!doctor) return res.status(404).send({ error: "Doctor not found" });

        const appointment = new Appointment({
            patient: req.user._id,
            doctor: doctorId,
            date,
            timeSlot,
            type,
            reason
        });

        await appointment.save();
        res.status(201).send(appointment);
    } catch (error) {
        res.status(400).send({ error: error.message });
    }
});

// 2. Get Patient's Appointments
router.get("/patient", auth, async (req, res) => {
    try {
        const appointments = await Appointment.find({ patient: req.user._id })
            .populate("doctor", "name specialization email")
            .sort({ date: 1 });
        res.send(appointments);
    } catch (error) {
        res.status(500).send({ error: error.message });
    }
});

// 3. Get Doctor's Appointments
router.get("/doctor", auth, async (req, res) => {
    try {
        const appointments = await Appointment.find({ doctor: req.user._id })
            .populate("patient", "name email")
            .sort({ date: 1 });
        res.send(appointments);
    } catch (error) {
        res.status(500).send({ error: error.message });
    }
});

// 4. Get All Available Doctors
router.get("/doctors", auth, async (req, res) => {
    try {
        const doctors = await User.find({ role: "doctor" }).select("name specialization email");
        res.send(doctors);
    } catch (error) {
        res.status(500).send({ error: error.message });
    }
});

// 5. Update Appointment status (Doctor only)
router.patch("/status/:id", auth, async (req, res) => {
    try {
        const { status } = req.body;
        const appointment = await Appointment.findByIdAndUpdate(
            req.params.id,
            { status },
            { new: true }
        );
        res.send(appointment);
    } catch (error) {
        res.status(400).send({ error: error.message });
    }
});

module.exports = router;
