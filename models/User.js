const { Schema, model } = require('mongoose');
module.exports = model('User', new Schema({
  username: { type: String, unique: true }, salt: String, hash: String, token: String, tokenAt: Date,
  stars: { type: Object, default: {} }, exam: { type: Object, default: {} }, done: { type: Array, default: [] }, quizOk: { type: Object, default: {} }, wrong: { type: Array, default: [] }, activity: { type: Object, default: {} }
}, { minimize: false }));
