const mongoose = require('mongoose');

const aboutSchema = new mongoose.Schema({
    name: { type: String, required: true, trim: true },
    portfolioImage: { type: String },
    address: { type: String, trim: true },
    subject: { type: String, trim: true },
    message: { type: String, required: true },
    yearsExperience: { type: String },
    projectsDone: { type: String }
}, { timestamps: true });

module.exports = mongoose.model('About', aboutSchema);