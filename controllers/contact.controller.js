const Contact = require('../models/contact.model');

exports.getContact = async (req, res) => {
    const data = await Contact.findOne();
    res.json(data);
};

exports.addContact = async (req, res) => {
    const data = await Contact.create(req.body);
    res.json(data);
};

exports.updateContact = async (req, res) => {
    const data = await Contact.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.send(data);
};

exports.deleteContact = async (req, res) => {
    const data = await Contact.findByIdAndDelete(req.params.id);
    res.send(data);
};