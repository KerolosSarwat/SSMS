"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const invoice_controller_1 = require("../controllers/invoice.controller");
const rbac_1 = require("../middleware/rbac");
const auth_1 = require("../middleware/auth");
const router = (0, express_1.Router)();
// Get partially paid invoices (for installment collection page)
router.get('/partial', auth_1.authenticate, (0, rbac_1.checkPermission)(['RECEPTIONIST', 'ACCOUNTANT', 'ADMINISTRATOR', 'REVIEWER', 'MANAGER']), invoice_controller_1.getPartiallyPaidInvoices);
// All roles with Billing access can view invoices (Receptionist is Create, so maybe they should be able to view them as well to create payments)
router.get('/', auth_1.authenticate, (0, rbac_1.checkPermission)(['RECEPTIONIST', 'ACCOUNTANT', 'ADMINISTRATOR', 'MANAGER', 'REVIEWER']), invoice_controller_1.getInvoices);
// Accountant/Admin/Manager/Reviewer/Receptionist can create invoices
router.post('/', auth_1.authenticate, (0, rbac_1.checkPermission)(['RECEPTIONIST', 'ACCOUNTANT', 'ADMINISTRATOR', 'MANAGER', 'REVIEWER']), invoice_controller_1.createInvoice);
// Collect payment on an invoice
router.post('/:id/collect', auth_1.authenticate, (0, rbac_1.checkPermission)(['RECEPTIONIST', 'ACCOUNTANT', 'ADMINISTRATOR', 'MANAGER', 'REVIEWER']), invoice_controller_1.collectPayment);
// Full access roles can update invoice status/payment
router.patch('/:id', auth_1.authenticate, (0, rbac_1.checkPermission)(['ACCOUNTANT', 'ADMINISTRATOR', 'MANAGER', 'REVIEWER']), invoice_controller_1.updateInvoice);
exports.default = router;
