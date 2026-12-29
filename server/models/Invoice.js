const mongoose = require('mongoose');

const invoiceSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  athlete: { type: String, required: true },
  studentId: { type: String },
  sport: { type: String },
  amount: { type: Number, required: true },
  term: { type: String },
  status: { type: String, enum: ['Pending', 'Paid', 'Overdue'], default: 'Pending' },
  dueDate: { type: String },
  paidDate: { type: String, default: null },
  paymentMethod: { type: String },
  transactionRef: { type: String },
  gatewayOrderId: { type: String, default: null },
  discount: { type: String, default: 'None' }
}, { strict: false, id: false, versionKey: false });

invoiceSchema.index({ studentId: 1 });
invoiceSchema.index({ status: 1 });
invoiceSchema.index({ gatewayOrderId: 1 }, { sparse: true });

module.exports = mongoose.models.Invoice || mongoose.model('Invoice', invoiceSchema);
