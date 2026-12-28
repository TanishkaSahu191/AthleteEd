const mongoose = require('mongoose');

const feeSchema = new mongoose.Schema({
  id: { type: String, unique: true, sparse: true },
  studentId: { type: String, required: true },
  invoiceNo: { type: String, required: true, unique: true },
  title: { type: String, required: true },
  amount: { type: Number, required: true },
  currency: { type: String, default: 'USD' },
  dueDate: { type: mongoose.Schema.Types.Mixed, required: true },
  breakdown: [{
    item: String,
    amount: Number
  }],
  status: { type: String, enum: ['Pending', 'Paid', 'Overdue'], default: 'Pending' },
  paidAt: { type: mongoose.Schema.Types.Mixed, default: null },
  paymentMethod: { type: String },
  gatewayOrderId: { type: String, default: null },
  gatewayRef: { type: String },
  receiptUrl: { type: String }
}, { strict: false, id: false, versionKey: false });

module.exports = mongoose.models.Fee || mongoose.model('Fee', feeSchema);
