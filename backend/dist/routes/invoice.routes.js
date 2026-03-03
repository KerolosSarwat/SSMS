"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const invoice_controller_1 = require("../controllers/invoice.controller");
const rbac_1 = require("../middleware/rbac");
const auth_1 = require("../middleware/auth");
const router = (0, express_1.Router)();
// Get partially paid invoices (for installment collection page)
router.get('/partial', auth_1.authenticate, (0, rbac_1.checkPermission)(['RECEPTIONIST', 'ACCOUNTANT', 'ADMINISTRATOR']), invoice_controller_1.getPartiallyPaidInvoices);
// Accountant/Admin/Manager can view invoices
router.get('/', auth_1.authenticate, (0, rbac_1.checkPermission)(['ACCOUNTANT', 'ADMINISTRATOR', 'MANAGER']), invoice_controller_1.getInvoices);
// Accountant/Admin can create invoices
router.post('/', auth_1.authenticate, (0, rbac_1.checkPermission)(['ACCOUNTANT', 'ADMINISTRATOR']), invoice_controller_1.createInvoice);
// Collect payment on an invoice
router.post('/:id/collect', auth_1.authenticate, (0, rbac_1.checkPermission)(['RECEPTIONIST', 'ACCOUNTANT', 'ADMINISTRATOR']), invoice_controller_1.collectPayment);
// Accountant/Admin can update invoice status/payment
router.patch('/:id', auth_1.authenticate, (0, rbac_1.checkPermission)(['ACCOUNTANT', 'ADMINISTRATOR']), invoice_controller_1.updateInvoice);
exports.default = router;
