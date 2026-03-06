const mongoose = require("mongoose");

const prescriptionSchema = new mongoose.Schema({
    doctor: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    patient: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    patientName: { type: String, required: true },
    medications: [
        {
            name: { type: String, required: true },
            dosage: { type: String, required: true },
            duration: { type: String },
        },
    ],
    instructions: { type: String },
    date: { type: Date, default: Date.now },
});

module.exports = mongoose.model("Prescription", prescriptionSchema);
