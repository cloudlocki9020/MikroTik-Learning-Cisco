const { Schema, model } = require('mongoose');
module.exports = model('Feedback', new Schema({
  kind: String, ref: String, text: String, user: String, createdAt: { type: Date, default: Date.now }
}));
