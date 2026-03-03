import { Router } from 'express';
import { createInvoice, getInvoices, updateInvoice, getPartiallyPaidInvoices, collectPayment } from '../controllers/invoice.controller';
import { checkPermission } from '../middleware/rbac';
import { authenticate } from '../middleware/auth';

const router = Router();

// Get partially paid invoices (for installment collection page)
router.get('/partial', authenticate, checkPermission(['RECEPTIONIST', 'ACCOUNTANT', 'ADMINISTRATOR', 'REVIEWER', 'MANAGER']), getPartiallyPaidInvoices);

// All roles with Billing access can view invoices (Receptionist is Create, so maybe they should be able to view them as well to create payments)
router.get('/', authenticate, checkPermission(['RECEPTIONIST', 'ACCOUNTANT', 'ADMINISTRATOR', 'MANAGER', 'REVIEWER']), getInvoices);

// Accountant/Admin/Manager/Reviewer/Receptionist can create invoices
router.post('/', authenticate, checkPermission(['RECEPTIONIST', 'ACCOUNTANT', 'ADMINISTRATOR', 'MANAGER', 'REVIEWER']), createInvoice);

// Collect payment on an invoice
router.post('/:id/collect', authenticate, checkPermission(['RECEPTIONIST', 'ACCOUNTANT', 'ADMINISTRATOR', 'MANAGER', 'REVIEWER']), collectPayment);

// Full access roles can update invoice status/payment
router.patch('/:id', authenticate, checkPermission(['ACCOUNTANT', 'ADMINISTRATOR', 'MANAGER', 'REVIEWER']), updateInvoice);

export default router;
