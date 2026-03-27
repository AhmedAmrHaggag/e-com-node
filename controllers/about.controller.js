const About = require('../models/about.model');

exports.getAbout = async (req, res) => {
    const data = await About.findOne();
    res.json(data);
};

exports.updateAbout = async (req, res) => {
    const { name, address, subject, message, yearsExperience, projectsDone } = req.body;
    const portfolioImage = req.file ? req.file.filename : undefined;

    const data = await About.findOneAndUpdate({},
        { name, portfolioImage, address, subject, message, yearsExperience, projectsDone },
        { new: true, upsert: true }
    );
    res.send(data);
};
exports.deleteAbout = async (req, res) => {
    const data = await About.findByIdAndDelete(req.params.id);
    res.send(data);
};