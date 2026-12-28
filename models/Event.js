const mongoose = require('mongoose');

const eventSchema = new mongoose.Schema({
  title: { type: String, required: true },
  dateLabel: { type: String, required: true },
  countdownTarget: { type: String, required: true },
  venue: { type: String, required: true },
  ticketUrl: { type: String, required: true },
  description: { type: String, default: '' },
  poster: { type: String, default: '' },
  lineups: { type: [String], default: [] },
  tickets: {
    type: [{ name: String, price: String, url: String }],
    default: [],
  },
  isFeatured: { type: Boolean, default: true },
  isComingSoon: { type: Boolean, default: false },
}, { timestamps: true });

module.exports = mongoose.model('Event', eventSchema);