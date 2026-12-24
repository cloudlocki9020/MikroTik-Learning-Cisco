const { Schema, model } = require('mongoose');
const Step = new Schema({ title: String, text: String, say: String, cmd: String, hop: [String] }, { _id: false });
const Lesson = new Schema({
  order: Number, slug: { type: String, unique: true }, title: String, level: String, summary: String,
  scene: { nodes: [Object], links: [[String]] },
  steps: [Step],
  quiz: [{ q: String, options: [String], answer: Number, why: String }]
});
module.exports = model('Lesson', Lesson);
