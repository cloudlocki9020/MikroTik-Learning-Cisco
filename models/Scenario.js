const { Schema, model } = require('mongoose');
// بخش‌های تو‌در‌تو را Mixed می‌گیریم تا Mongoose روی ساختار پیچیده‌ی ماموریت‌ها cast نکند
module.exports = model('Scenario', new Schema({
  order: Number, slug: { type: String, unique: true }, title: String, story: String, icon: String, prompt: String, vendor: String,
  nodes: [Object], links: [[String]], bad: [[String]], threat: [[String]], labels: [Object],
  start: Object, steps: [Object]
}, { minimize: false }));
