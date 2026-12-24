const { Schema, model } = require('mongoose');
module.exports = model('Question', new Schema({ topic: String, q: String, options: [String], answer: Number, why: String, track: String, asked: { type: Number, default: 0 }, wrongCount: { type: Number, default: 0 } }));
