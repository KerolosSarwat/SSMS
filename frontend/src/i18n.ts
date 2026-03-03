import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

const resources = {
    en: {
        translation: {
            "Dashboard": "Dashboard",
            "Login": "Login",
            "Signup": "Signup",
            "Logout": "Logout",
            "Clinics": "Clinics",
            "Doctors": "Doctors",
            "Services": "Services",
            "app": {
                "name": "SSHospital",
                "logout": "Logout",
                "login": "Login",
                "signup": "Signup",
                "dashboardSubtitle": "Here is what is happening today."
            },
            "common": {
                "loading": "Loading...",
                "close": "Close",
                "error": {
                    "save": "Failed to save data",
                    "load": "Failed to load data",
                    "generic": "An error occurred"
                },
                "username": "Username",
                "password": "Password",
                "role": "Role",
                "confirmPassword": "Confirm Password",
                "backToHome": "Back to Home"
            },
            "auth": {
                "welcomeBack": "Welcome back",
            },
            "Revenue": "Revenue",
            "Settings": "Settings",
            "Welcome": "Welcome",
            "nav": {
                "dashboard": "Dashboard",
                "bookAppointment": "Book Appointment",
                "appointments": "Appointments",
                "reservations": "Reservations",
                "receptionistReports": "Receptionist Reports",
                "externalPartyReports": "External Party Report",
                "clinics": "Clinics",
                "doctors": "Doctors",
                "settings": "Settings",
                "services": "Services",
                "revenue": "Revenue",
                "externalParties": "External Parties",
                "installments": "Installments",
                "reports": "Reports",
                "manual": "User Manual"
            },
            "manual": {
                "title": "System User Manual",
                "subtitle": "Learn how to use the hospital management system effectively.",
                "overview": "System Overview",
                "roles": "Roles & Permissions",
                "patients": "Patient Management",
                "appointments": "Appointments & Booking",
                "billing": "Billing & Installments",
                "reports": "Reports & Analytics",
                "financials": "Financial Calculations & Salaries",
                "external": "External Parties",
                "settings": "System Settings"
            },
            "login": {
                "title": "Welcome Back",
                "subtitle": "Sign in to access your dashboard",
                "submit": "Sign In",
                "submitting": "Signing in...",
                "noAccount": "Don't have an account?",
                "signupLink": "Sign up",
                "placeholderUsername": "Enter your username",
                "placeholderPassword": "Enter your password",
                "failed": "Login failed. Please try again."
            },
            "signup": {
                "title": "Create Account",
                "subtitle": "Sign up to get started",
                "submit": "Create Account",
                "submitting": "Creating account...",
                "haveAccount": "Already have an account?",
                "signinLink": "Sign in",
                "placeholderUsername": "Choose a username",
                "placeholderPassword": "Create a password",
                "placeholderConfirm": "Confirm your password",
                "errorMatch": "Passwords do not match",
                "errorLength": "Password must be at least 6 characters",
                "failed": "Signup failed. Please try again."
            },
            "roles": {
                "RECEPTIONIST": "Receptionist",
                "ACCOUNTANT": "Accountant",
                "ADMINISTRATOR": "Administrator",
                "REVIEWER": "Reviewer",
                "MANAGER": "Manager"
            },
            "admin": {
                "clinics": {
                    "title": "Clinics Management",
                    "subtitle": "Manage hospital clinics",
                    "add": "Add Clinic",
                    "edit": "Edit",
                    "name": "Clinic Name",
                    "maxBookings": "Max Bookings/Day",
                    "actions": "Actions",
                    "save": "Save",
                    "cancel": "Cancel",
                    "placeholderName": "Enter clinic name",
                    "placeholderMax": "Enter max bookings",
                    "noClinics": "No clinics found. Create one to get started."
                },
                "doctors": {
                    "title": "Doctors",
                    "subtitle": "Manage medical staff and their schedules",
                    "add": "Add New Doctor",
                    "edit": "Edit Doctor",
                    "addNew": "Add New Doctor",
                    "name": "Doctor Name",
                    "specialization": "Specialization",
                    "clinic": "Clinic",
                    "status": "Status",
                    "actions": "Actions",
                    "save": "Save Doctor",
                    "cancel": "Cancel",
                    "delete": "Delete",
                    "saving": "Saving...",
                    "placeholderName": "Dr. John Doe",
                    "generalPractitioner": "General Practitioner",
                    "noClinic": "No Clinic Assigned",
                    "placeholderSpec": "Enter specialization",
                    "selectClinic": "Select Clinic"
                },
                "services": {
                    "title": "Services",
                    "subtitle": "Manage medical services and assign to clinics",
                    "add": "Add Service",
                    "edit": "Edit Service",
                    "name": "Service Name",
                    "price": "Price ($)",
                    "duration": "Duration (mins)",
                    "assignedClinics": "Assigned Clinics",
                    "selectClinics": "Please select at least one clinic",
                    "cancel": "Cancel",
                    "save": "Save",
                    "placeholderName": "General Checkup"
                },
                "revenue": {
                    "title": "Revenue Settings",
                    "subtitle": "Configure doctor revenue share for each service",
                    "selectDoctor": "Select Doctor",
                    "chooseDoctor": "Choose a doctor...",
                    "service": "Service",
                    "servicePrice": "Service Price",
                    "revenueType": "Revenue Type",
                    "amount": "Amount",
                    "actions": "Actions",
                    "percentage": "Percentage (%)",
                    "fixed": "Fixed ($)",
                    "save": "Save",
                    "success": "Revenue setting saved successfully"
                },
                "externalParties": {
                    "title": "External Parties",
                    "subtitle": "Manage insurance companies and other external parties",
                    "add": "Add Party",
                    "edit": "Edit Party",
                    "name": "Party Name",
                    "discountRate": "Discount Rate",
                    "discountRateLabel": "Discount Rate (%)",
                    "actions": "Actions",
                    "save": "Save",
                    "update": "Update",
                    "create": "Create",
                    "cancel": "Cancel",
                    "placeholderName": "e.g. Health Insurance Co.",
                    "searchPlaceholder": "Search parties...",
                    "loading": "Loading...",
                    "noParties": "No parties found",
                    "deleteConfirm": "Are you sure you want to delete this external party?",
                    "off": "Off",
                    "invalidDiscount": "Please enter a valid discount rate (0-100)"
                },
                "schedules": {
                    "title": "Manage Schedule",
                    "manage": "Manage Schedule",
                    "addNew": "Add Schedule",
                    "edit": "Edit Schedule",
                    "existing": "Existing Schedules",
                    "noSchedules": "No schedules set for this doctor",
                    "day": "Day of Week",
                    "startTime": "Start Time",
                    "endTime": "End Time",
                    "save": "Save",
                    "cancel": "Cancel",
                    "delete": "Delete",
                    "confirmDelete": "Are you sure you want to delete this schedule?",
                    "days": {
                        "0": "Sunday",
                        "1": "Monday",
                        "2": "Tuesday",
                        "3": "Wednesday",
                        "4": "Thursday",
                        "5": "Friday",
                        "6": "Saturday"
                    }
                },
                "settings": {
                    "title": "Settings",
                    "subtitle": "Manage system configurations and parameters",
                    "general": "General Settings",
                    "systemSettings": "System Settings",
                    "description": "Configure global application settings such as ticket appearance and print preferences.",
                    "paperSize": "Ticket Paper Size",
                    "headerImage": "Header Image",
                    "upload": "Upload Image",
                    "printLanguage": "Print Language",
                    "save": "Save Settings",
                    "updated": "Settings updated successfully"
                },
                "reports": {
                    "header": "Receptionist Reports",
                    "subtitle": "View financial reports for receptionists",
                    "printHeader": "Receptionist Report",
                    "generatedOn": "Generated on",
                    "selectReceptionist": "Select Receptionist",
                    "chooseReceptionist": "Choose a receptionist...",
                    "startDate": "Start Date",
                    "endDate": "End Date",
                    "generate": "Generate Report",
                    "print": "Print Report",
                    "summary": {
                        "totalBookings": "Total Bookings",
                        "confirmed": "Confirmed",
                        "completed": "Completed",
                        "cancelled": "Cancelled",
                        "totalRevenue": "Total Revenue"
                    },
                    "table": {
                        "title": "Appointment Details",
                        "noAppointments": "No appointments found for this period"
                    }
                }
            },
            "dashboard": {
                "title": "Dashboard & Analytics",
                "stats": {
                    "revenue": "Total Revenue",
                    "patients": "Active Patients",
                    "appointments": "Appointments",
                    "utilization": "Clinic Utilization"
                },
                "charts": {
                    "weekly": "Weekly Appointments"
                },
                "activity": {
                    "title": "Recent Activity"
                },
                "capacity": {
                    "title": "Clinic Capacity Overview",
                    "subtitle": "Real-time occupancy across all clinics",
                    "refresh": "Refresh",
                    "appointmentsToday": "Appointments Today",
                    "outpatientClinic": "OUTPATIENT CLINIC",
                    "lastUpdated": "Last updated",
                    "autoRefresh": "auto-refreshes every 60 s",
                    "noClinicAdmin": "No clinics found. Ask an administrator to add clinics.",
                    "errorLoad": "Failed to load clinic capacity. Please try again.",
                    "stats": {
                        "totalClinics": "Total Clinics",
                        "totalAppointments": "Total Appointments",
                        "totalCapacity": "Total Capacity",
                        "atCriticalLoad": "At Critical Load"
                    },
                    "status": {
                        "lowOccupancy": "Low Occupancy",
                        "criticalOccupancy": "Critical Occupancy",
                        "nearCapacity": "Near Capacity",
                        "averageLoad": "Average Load",
                        "stableLoad": "Stable Load"
                    }
                }
            },
            "appointmentsView": {
                "titleDay": "Daily Appointments",
                "titleWeek": "Weekly Appointments",
                "subtitleToday": "Today is {{date}} • You have {{count}} appointments today",
                "subtitleWeek": "Week of {{startDate}} – {{endDate}} • {{count}} appointments",
                "tabs": {
                    "today": "Today",
                    "week": "Week"
                },
                "filters": {
                    "doctor": "Filter by Doctor",
                    "allDoctors": "All Doctors",
                    "status": "Status",
                    "allStatuses": "All Statuses"
                },
                "card": {
                    "patientId": "Patient ID",
                    "mins": "{{n}} mins",
                    "queue": "Queue #{{n}}"
                },
                "status": {
                    "CONFIRMED": "Confirmed",
                    "COMPLETED": "Completed",
                    "CANCELLED": "Cancelled",
                    "PENDING": "Pending",
                    "IN_PROGRESS": "In Progress"
                },
                "dayHeader": "{{day}}",
                "noAppointments": "No appointments for this period",
                "noAppointmentsHint": "Try adjusting the filters or check another date.",
                "loading": "Loading appointments...",
                "errorLoad": "Failed to load appointments. Please try again.",
                "stats": {
                    "total": "Total",
                    "confirmed": "Confirmed",
                    "completed": "Completed",
                    "cancelled": "Cancelled"
                }
            },
            "reservations": {
                "title": "Reservations",
                "subtitle": "View and manage all appointment reservations",
                "print": "Print Report",
                "searchPlaceholder": "Search by patient name or reservation number...",
                "search": "Search",
                "filters": "Filters",
                "filter": {
                    "startDate": "Start Date",
                    "endDate": "End Date",
                    "status": "Status",
                    "allStatuses": "All Statuses"
                },
                "status": {
                    "confirmed": "Confirmed",
                    "cancelled": "Cancelled",
                    "completed": "Completed"
                },
                "table": {
                    "number": "Reservation #",
                    "patient": "Patient",
                    "clinic": "Clinic",
                    "doctor": "Doctor",
                    "service": "Service",
                    "dateTime": "Date & Time",
                    "price": "Price",
                    "status": "Status",
                    "createdBy": "Created By",
                    "actions": "Actions"
                },
                "actions": {
                    "cancel": "Cancel"
                },
                "confirmCancel": "Are you sure you want to cancel this appointment?",
                "printTicket": "Print Ticket",
                "reprintTicket": "Reprint Ticket"
            },
            "booking": {
                "title": "Book Appointment",
                "subtitle": "Follow the steps to book a patient appointment",
                "steps": {
                    "clinic": "Select Clinic",
                    "patient": "Patient Info",
                    "service": "Select Service",
                    "doctor": "Doctor & Time",
                    "confirmation": "Confirmation",
                    "selection": "Booking Selection"
                },
                "buttons": {
                    "next": "Next",
                    "back": "Back",
                    "cancel": "Cancel",
                    "confirm": "Confirm Booking",
                    "booking": "Booking...",
                    "backToDashboard": "Back to Dashboard",
                    "printTicket": "Print Ticket",
                    "bookAnother": "Book Another",
                    "dashboard": "Dashboard"
                },
                "clinic": {
                    "selectTitle": "Select Clinic Specialty",
                    "availableSlots": "Available slots: {{count}}/day",
                    "chooseClinic": "Choose Clinic / Department",
                    "selectDepartment": "Select Department..."
                },
                "patient": {
                    "title": "Patient Information",
                    "firstName": "First Name",
                    "lastName": "Last Name",
                    "dob": "Date of Birth",
                    "phone": "Phone Number",
                    "email": "Email Address",
                    "externalParty": "External Party (Insurance)",
                    "externalPartyPlaceholder": "None (Private Patient)",
                    "errors": {
                        "firstName": "First name is required",
                        "lastName": "Last name is required",
                        "dob": "Date of birth is required"
                    }
                },
                "service": {
                    "selectTitle": "Select Service",
                    "duration": "{{duration}} minutes",
                    "requiredServices": "Clinic Services Required",
                    "noServicesAdded": "No services added",
                    "servicesAndSupplies": "Services & Supplies",
                    "medicalServices": "Medical Services",
                    "supplies": "Supplies",
                    "searchServices": "Search services...",
                    "searchSupplies": "Search supplies..."
                },
                "doctor": {
                    "selectTitle": "Select Doctor & Time",
                    "selectDoctor": "Select Doctor",
                    "selectDate": "Select Date",
                    "selectTime": "Select Time Slot",
                    "noSlots": "No available slots for this date. Please select another date.",
                    "chooseSpecialist": "Select Specialist",
                    "selectSpecialist": "Select Doctor...",
                    "dateTimeSelection": "Date & Time Selection",
                    "availableSlotsLabel": "Available Slots",
                    "selectDoctorFirst": "Please select a doctor first to see availability."
                },
                "confirmation": {
                    "title": "Confirm Booking",
                    "success": "Appointment Booked Successfully!",
                    "reservationNumber": "Reservation Number",
                    "details": "Appointment Details",
                    "importantNotes": "Important Notes:",
                    "notes": {
                        "1": "Please arrive 15 minutes before your appointment time",
                        "2": "Bring this ticket and a valid ID",
                        "3": "Bring any relevant medical records or test results",
                        "4": "For cancellations, please call at least 24 hours in advance"
                    },
                    "successTitle": "Booking Successful!",
                    "successMessage": "Your appointment has been successfully booked. You can print the ticket below or from the dashboard later.",
                    "ticketPreview": "Ticket Preview",
                    "confirmed": "Confirmed",
                    "contact": "Contact",
                    "summaryTitle": "Appointment Summary",
                    "discount": "Discount Applied",
                    "specialist": "Specialist",
                    "notSelected": "Not selected",
                    "schedule": "Schedule",
                    "notScheduled": "Not scheduled",
                    "services": "Services",
                    "estTotal": "Est. Total",
                    "notesTitle": "Notes",
                    "notesPlaceholder": "Any special requests...",
                    "continueToConfirmation": "Continue to Confirmation",
                    "cancelRegistration": "Cancel Registration"
                },
                "ticket": {
                    "title": "Appointment Ticket",
                    "reservationNumber": "رقم الحجز",
                    "tagline": "Your Health, Our Priority",
                    "status": "Status",
                    "notesTitle": "Important Notes",
                    "notes": {
                        "arriveEarly": "Please arrive 15 minutes before your scheduled appointment time.",
                        "idRequired": "Bring a valid ID and insurance card if applicable.",
                        "cancellation": "For cancellations, please call the hospital at least 24 hours in advance."
                    },
                    "footer": "Excellence in Healthcare",
                    "appointmentDetails": "Appointment Details",
                    "patientName": "Patient Name",
                    "mRN": "MRN",
                    "doctor": "Doctor",
                    "clinic": "Clinic",
                    "service": "Service",
                    "date": "Date",
                    "time": "Time",
                    "ticketId": "Ticket ID",
                    "queueNumber": "Queue Number",
                    "reprintNotice": "This copy is identical to the original ticket"
                }
            },
            "payment": {
                "paidAmount": "Amount Paid",
                "remainingBalance": "Remaining Balance",
                "partialPayment": "Payment Details",
                "optional": "Optional",
                "exceedsTotal": "Paid amount cannot exceed the total amount",
                "installmentNote": "The remaining amount will be recorded as an installment.",
                "statusLabel": "Status",
                "status": {
                    "paid": "Paid",
                    "partiallyPaid": "Partially Paid",
                    "pending": "Pending"
                }
            },
            "installments": {
                "title": "Installment Payments",
                "subtitle": "Search for partially paid reservations and collect remaining payments",
                "searchPlaceholder": "Search by patient name or reservation number...",
                "search": "Search",
                "noResults": "No partially paid reservations found",
                "noResultsHint": "Try searching with a different term or leave empty to see all",
                "collectPayment": "Collect Payment",
                "paymentAmountLabel": "Payment Amount",
                "payFullRemaining": "Pay Full Remaining",
                "payHalf": "Pay Half",
                "newRemaining": "New Remaining After Payment",
                "collectBtn": "Collect Payment",
                "collecting": "Collecting...",
                "paymentSuccess": "Payment Collected Successfully!",
                "collectedFrom": "collected from",
                "fullyPaid": "Invoice is now fully paid!",
                "remainingAfter": "Remaining",
                "printReceipt": "Print Receipt",
                "card": {
                    "total": "Total",
                    "paid": "Paid",
                    "remaining": "Remaining"
                },
                "errors": {
                    "invalidAmount": "Please enter a valid payment amount",
                    "exceedsRemaining": "Payment amount exceeds remaining balance"
                },
                "receipt": {
                    "title": "Payment Receipt",
                    "paymentDetails": "Payment Details",
                    "totalAmount": "Total Invoice Amount",
                    "previouslyPaid": "Previously Paid",
                    "thisPayment": "This Payment",
                    "totalPaidNow": "Total Paid Now",
                    "remainingBalance": "Remaining Balance",
                    "fullyPaid": "FULLY PAID",
                    "collectedBy": "Collected by"
                }
            },
            "reports": {
                "title": "Reports",
                "subtitle": "Generate summary and detailed reports for clinic operations",
                "print": "Print Report",
                "generate": "Generate Report",
                "startDate": "Start Date",
                "endDate": "End Date",
                "generatedOn": "Generated on",
                "noData": "No data found for the selected criteria",
                "tabs": {
                    "summary": "Summary Report",
                    "detailed": "Detailed Report",
                    "doctorRevenue": "Doctor Revenue"
                },
                "summary": {
                    "printTitle": "Clinic Summary Report",
                    "clinicBreakdown": "Clinic Breakdown",
                    "clinicName": "Clinic Name",
                    "patientCount": "Patient Count",
                    "totalPatients": "Total Patients",
                    "totalBilled": "Total Billed",
                    "totalPaid": "Total Paid",
                    "outstanding": "Outstanding Balance",
                    "grandTotal": "Grand Total"
                },
                "detailed": {
                    "printTitle": "Clinic Detailed Report",
                    "selectClinic": "Select Clinic",
                    "chooseClinic": "Choose a clinic...",
                    "appointmentDetails": "Appointment Details",
                    "totalAppointments": "Total Appointments",
                    "cancelled": "cancelled",
                    "reservationNum": "Reservation #",
                    "patient": "Patient",
                    "mrn": "MRN",
                    "doctor": "Doctor",
                    "services": "Services",
                    "status": "Status",
                    "paymentStatus": "Payment",
                    "date": "Date"
                },
                "doctorRevenue": {
                    "printTitle": "Doctor Revenue Report",
                    "selectDoctor": "Select Doctor",
                    "chooseDoctor": "Choose a doctor...",
                    "bookedTickets": "Booked Tickets",
                    "totalRevenue": "Total Revenue",
                    "doctorAmount": "Doctor Amount",
                    "date": "Date"
                },
                "doctorSalary": {
                    "tabLabel": "Doctor Salary",
                    "printTitle": "Doctor Salary Report",
                    "selectDoctor": "Select Doctor",
                    "chooseDoctor": "Choose a doctor...",
                    "date": "Date",
                    "service": "Service",
                    "count": "Count",
                    "totalAmount": "Total Amount",
                    "dueAmount": "Due Amount"
                }
            },
            "externalPartyReport": {
                "header": "External Party Settlement Report",
                "subtitle": "View outstanding settlement amounts owed by each external party",
                "printHeader": "External Party Settlement Report",
                "selectParty": "Select External Party",
                "chooseParty": "Choose a party...",
                "startDate": "Start Date",
                "endDate": "End Date",
                "generate": "Generate Report",
                "print": "Print Report",
                "discountRate": "Discount Rate",
                "totalBilled": "Total Billed",
                "totalPaid": "Total Paid",
                "totalRemaining": "Total Remaining (To Settle)",
                "grandTotal": "Grand Total",
                "noRecords": "No reservations found for this party in the selected period",
                "printedBy": "Printed by",
                "table": {
                    "ticketId": "Ticket ID",
                    "patient": "Patient",
                    "clinic": "Clinic",
                    "date": "Date",
                    "totalAmount": "Total",
                    "paidAmount": "Paid",
                    "remaining": "Remaining"
                }
            }
        }
    },
    ar: {
        translation: {
            "app": {
                "name": "مستشفى القديس سمعان - بطمس",
                "hospitalName": "مستشفى القديس سمعان - بطمس",
                "logout": "تسجيل الخروج",
                "login": "تسجيل الدخول",
                "signup": "إنشاء حساب",
                "dashboardSubtitle": "إليك ما يحدث اليوم."
            },
            "nav": {
                "dashboard": "لوحة التحكم",
                "appointments": "المواعيد",
                "doctors": "الأطباء",
                "patients": "المرضى",
                "clinics": "العيادات",
                "services": "الخدمات",
                "users": "المستخدمين",
                "settings": "الإعدادات",
                "admin": "الإدارة",
                "reports": "التقارير",
                "receptionistReports": "تقارير موظف الاستقبال",
                "externalPartyReports": "تقرير التسوية",
                "reservations": "الحجوزات",
                "bookAppointment": "حجز موعد",
                "revenue": "الإيرادات",
                "externalParties": "الجهات الخارجية",
                "installments": "الأقساط",
                "manual": "دليل المستخدم",
                "loading": "جاري التحميل..."
            },
            "manual": {
                "title": "دليل مستخدم النظام",
                "subtitle": "تعلم كيفية استخدام نظام إدارة المستشفى بفعالية.",
                "overview": "نظرة عامة على النظام",
                "roles": "الأدوار والصلاحيات",
                "patients": "إدارة المرضى",
                "appointments": "المواعيد والحجز",
                "billing": "الفواتير والأقساط",
                "reports": "التقارير والتحليلات",
                "financials": "الحسابات المالية والرواتب",
                "external": "الجهات الخارجية",
                "settings": "إعدادات النظام"
            },
            "common": {
                "loading": "جاري التحميل...",
                "close": "إغلاق",
                "error": {
                    "save": "فشل حفظ البيانات",
                    "load": "فشل تحميل البيانات",
                    "generic": "حدث خطأ"
                }
            },
            "auth": {
                "welcomeBack": "مرحباً بعودتك",
                "loginSubtitle": "أدخل بيانات اعتمادك للوصول إلى حسابك",
                "email": "البريد الإلكتروني",
                "password": "كلمة المرور",
                "signingIn": "جاري الدخول...",
                "signIn": "دخول",
                "noAccount": "ليس لديك حساب؟",
                "createAccount": "أنشئ حساباً",
                "createAccountTitle": "إنشاء حساب",
                "createAccountSubtitle": "أدخل بياناتك لإنشاء حسابك",
                "fullName": "الاسم الكامل",
                "username": "اسم المستخدم",
                "role": "الوظيفة",
                "selectRole": "اختر وظيفة",
                "roles": {
                    "administrator": "مسؤول النظام",
                    "doctor": "طبيب",
                    "receptionist": "موظف استقبال",
                    "pharmacist": "صيدلي",
                    "nurse": "ممرض",
                    "accountant": "محاسب",
                    "lab_technician": "فني مختبر"
                },
                "signingUp": "جاري الإنشاء...",
                "signUp": "إنشاء حساب",
                "haveAccount": "لديك حساب بالفعل؟"
            },
            "admin": {
                "clinics": {
                    "title": "إدارة العيادات",
                    "subtitle": "إدارة أقسام العيادات وسعاتها",
                    "add": "أضف عيادة",
                    "edit": "تعديل العيادة",
                    "name": "اسم العيادة",
                    "maxBookings": "الحد الأقصى للحجوزات اليومية",
                    "actions": "إجراءات",
                    "cancel": "إلغاء",
                    "save": "حفظ",
                    "delete": "حذف",
                    "placeholderName": "مثل: أمراض القلب",
                    "confirmDelete": "هل أنت متأكد من حذف هذه العيادة؟",
                    "placeholderSpec": "أدخل التخصص"
                },
                "doctors": {
                    "title": "الأطباء",
                    "subtitle": "إدارة الطاقم الطبي وجداولهم",
                    "add": "إضافة طبيب جديد",
                    "edit": "تعديل بيانات الطبيب",
                    "addNew": "إضافة طبيب جديد",
                    "name": "اسم الطبيب",
                    "specialization": "التخصص",
                    "clinic": "العيادة",
                    "status": "الحالة",
                    "actions": "الإجراءات",
                    "save": "حفظ الطبيب",
                    "cancel": "إلغاء",
                    "delete": "حذف",
                    "saving": "جاري الحفظ...",
                    "placeholderName": "د. أحمد محمد",
                    "generalPractitioner": "طبيب عام",
                    "noClinic": "غير معين في عيادة",
                    "selectClinic": "اختر عيادة"
                },
                "services": {
                    "title": "الخدمات",
                    "subtitle": "إدارة الخدمات الطبية وتعيينها للعيادات",
                    "add": "إضافة خدمة",
                    "edit": "تعديل خدمة",
                    "name": "اسم الخدمة",
                    "price": "السعر ($)",
                    "duration": "المدة (دقيقة)",
                    "assignedClinics": "العيادات المعينة",
                    "selectClinics": "الرجاء اختيار عيادة واحدة على الأقل",
                    "cancel": "إلغاء",
                    "save": "حفظ",
                    "placeholderName": "فحص عام"
                },
                "revenue": {
                    "title": "إعدادات الإيرادات",
                    "subtitle": "تكوين حصة إيرادات الطبيب لكل خدمة",
                    "selectDoctor": "اختر الطبيب",
                    "chooseDoctor": "اختر طبيباً...",
                    "service": "الخدمة",
                    "servicePrice": "سعر الخدمة",
                    "revenueType": "نوع الإيراد",
                    "amount": "المبلغ",
                    "actions": "الإجراءات",
                    "percentage": "نسبة مئوية (%)",
                    "fixed": "مبلغ ثابت ($)",
                    "save": "حفظ",
                    "success": "تم حفظ إعدادات الإيرادات بنجاح"
                },
                "externalParties": {
                    "title": "الجهات الخارجية",
                    "subtitle": "إدارة شركات التأمين والجهات الخارجية الأخرى",
                    "add": "إضافة جهة",
                    "edit": "تعديل الجهة",
                    "name": "اسم الجهة",
                    "discountRate": "نسبة الخصم",
                    "discountRateLabel": "نسبة الخصم (%)",
                    "actions": "الإجراءات",
                    "save": "حفظ",
                    "update": "تحديث",
                    "create": "إنشاء",
                    "cancel": "إلغاء",
                    "placeholderName": "مثال: شركة التأمين الصحي",
                    "searchPlaceholder": "بحث عن جهات...",
                    "loading": "جاري التحميل...",
                    "noParties": "لا توجد جهات موجودة",
                    "deleteConfirm": "هل أنت متأكد من حذف هذه الجهة الخارجية؟",
                    "off": "خصم",
                    "invalidDiscount": "الرجاء إدخال نسبة خصم صحيحة (0-100)"
                },
                "schedules": {
                    "title": "إدارة الجدول الزمني",
                    "manage": "إدارة الجدول",
                    "addNew": "إضافة موعد",
                    "edit": "تعديل الموعد",
                    "existing": "الجداول الحالية",
                    "noSchedules": "لم يتم تعيين جداول لهذا الطبيب",
                    "day": "يوم الأسبوع",
                    "startTime": "وقت البدء",
                    "endTime": "وقت الانتهاء",
                    "save": "حفظ",
                    "cancel": "إلغاء",
                    "delete": "حذف",
                    "confirmDelete": "هل أنت متأكد من حذف هذا الجدول؟",
                    "days": {
                        "0": "الأحد",
                        "1": "الاثنين",
                        "2": "الثلاثاء",
                        "3": "الأربعاء",
                        "4": "الخميس",
                        "5": "الجمعة",
                        "6": "السبت"
                    }
                },
                "settings": {
                    "title": "الإعدادات",
                    "subtitle": "إدارة تكوينات النظام والمعلمات",
                    "general": "الإعدادات العامة",
                    "systemSettings": "إعدادات النظام",
                    "description": "تكوين الإعدادات العالمية للتطبيق مثل مظهر التذكرة وتفضيلات الطباعة.",
                    "paperSize": "حجم ورقة التذكرة",
                    "headerImage": "صورة الترويسة",
                    "upload": "رفع صورة",
                    "printLanguage": "لغة الطباعة",
                    "save": "حفظ الإعدادات",
                    "updated": "تم تحديث الإعدادات بنجاح"
                },
                "reports": {
                    "header": "تقارير موظف الاستقبال",
                    "subtitle": "عرض التقارير المالية لموظفي الاستقبال",
                    "printHeader": "تقرير موظف الاستقبال",
                    "generatedOn": "تم إنشاؤه في",
                    "selectReceptionist": "اختر موظف الاستقبال",
                    "chooseReceptionist": "اختر موظفاً...",
                    "startDate": "تاريخ البدء",
                    "endDate": "تاريخ الانتهاء",
                    "generate": "إنشاء التقرير",
                    "print": "طباعة التقرير",
                    "summary": {
                        "totalBookings": "إجمالي الحجوزات",
                        "confirmed": "المؤكدة",
                        "completed": "المكتملة",
                        "cancelled": "الملغاة",
                        "totalRevenue": "إجمالي الإيرادات"
                    },
                    "table": {
                        "title": "تفاصيل المواعيد",
                        "noAppointments": "لا توجد مواعيد في هذه الفترة"
                    }
                }
            },
            "dashboard": {
                "title": "لوحة التحكم والتحليلات",
                "stats": {
                    "revenue": "إجمالي الإيرادات",
                    "patients": "المرضى النشطين",
                    "appointments": "المواعيد",
                    "utilization": "استخدام العيادة"
                },
                "charts": {
                    "weekly": "المواعيد الأسبوعية"
                },
                "activity": {
                    "title": "النشاط الأخير"
                },
                "capacity": {
                    "title": "نظرة عامة على طاقة العيادات",
                    "subtitle": "الإشغال الفوري عبر جميع العيادات",
                    "refresh": "تحديث",
                    "appointmentsToday": "مواعيد اليوم",
                    "outpatientClinic": "عيادة خارجية",
                    "lastUpdated": "آخر تحديث",
                    "autoRefresh": "يتجدد تلقائياً كل ٦٠ ثانية",
                    "noClinicAdmin": "لا توجد عيادات. يرجى التواصل مع المسؤول.",
                    "errorLoad": "فشل تحميل بيانات العيادات. يرجى المحاولة مرة أخرى.",
                    "stats": {
                        "totalClinics": "إجمالي العيادات",
                        "totalAppointments": "إجمالي المواعيد",
                        "totalCapacity": "الطاقة الكلية",
                        "atCriticalLoad": "في حمل حرج"
                    },
                    "status": {
                        "lowOccupancy": "إشغال منخفض",
                        "criticalOccupancy": "إشغال حرج",
                        "nearCapacity": "قريب من الطاقة",
                        "averageLoad": "حمل متوسط",
                        "stableLoad": "حمل مستقر"
                    }
                }
            },
            "appointmentsView": {
                "titleDay": "المواعيد اليومية",
                "titleWeek": "المواعيد الأسبوعية",
                "subtitleToday": "اليوم هو {{date}} • لديك {{count}} مواعيد اليوم",
                "subtitleWeek": "أسبوع {{startDate}} – {{endDate}} • {{count}} مواعيد",
                "tabs": {
                    "today": "اليوم",
                    "week": "أسبوع"
                },
                "filters": {
                    "doctor": "تصفية بالطبيب",
                    "allDoctors": "جميع الأطباء",
                    "status": "الحالة",
                    "allStatuses": "جميع الحالات"
                },
                "card": {
                    "patientId": "رقم المريض",
                    "mins": "{{n}} دقيقة",
                    "queue": "دور #{{n}}"
                },
                "status": {
                    "CONFIRMED": "مؤكد",
                    "COMPLETED": "مكتمل",
                    "CANCELLED": "ملغى",
                    "PENDING": "قيد الانتظار",
                    "IN_PROGRESS": "قيد التقدم"
                },
                "dayHeader": "{{day}}",
                "noAppointments": "لا توجد مواعيد في هذه الفترة",
                "noAppointmentsHint": "حاول تغيير التصفية أو اختر تاريخاً آخر.",
                "loading": "جاري تحميل المواعيد...",
                "errorLoad": "فشل تحميل المواعيد. يرجى المحاولة مرة أخرى.",
                "stats": {
                    "total": "الإجمالي",
                    "confirmed": "المؤكدة",
                    "completed": "المكتملة",
                    "cancelled": "الملغاة"
                }
            },
            "reservations": {
                "title": "الحجوزات",
                "subtitle": "عرض وإدارة جميع حجوزات المواعيد",
                "print": "طباعة التقرير",
                "searchPlaceholder": "بحث باسم المريض أو رقم الحجز...",
                "search": "بحث",
                "filters": "تصفية",
                "filter": {
                    "startDate": "تاريخ البدء",
                    "endDate": "تاريخ الانتهاء",
                    "status": "الحالة",
                    "allStatuses": "جميع الحالات"
                },
                "status": {
                    "confirmed": "مؤكد",
                    "cancelled": "ملغى",
                    "completed": "مكتمل"
                },
                "table": {
                    "number": "رقم الحجز",
                    "patient": "المريض",
                    "clinic": "العيادة",
                    "doctor": "الطبيب",
                    "service": "الخدمة",
                    "dateTime": "التاريخ والوقت",
                    "price": "السعر",
                    "status": "الحالة",
                    "createdBy": "تم الإنشاء بواسطة",
                    "actions": "الإجراءات"
                },
                "actions": {
                    "cancel": "إلغاء"
                },
                "confirmCancel": "هل أنت متأكد من رغبتك في إلغاء هذا الموعد؟",
                "printTicket": "طباعة التذكرة",
                "reprintTicket": "إعادة طباعة التذكرة"
            },
            "booking": {
                "title": "حجز موعد",
                "subtitle": "اتبع الخطوات لحجز موعد للمريض",
                "steps": {
                    "clinic": "اختيار العيادة",
                    "patient": "بيانات المريض",
                    "service": "اختيار الخدمة",
                    "doctor": "الطبيب والوقت",
                    "confirmation": "تأكيد",
                    "selection": "اختيار الحجز"
                },
                "ticket": {
                    "title": "تذكرة الموعد",
                    "reservationNumber": "رقم الحجز",
                    "tagline": "صحتك تهمنا",
                    "status": "الحالة",
                    "notesTitle": "ملاحظات هامة",
                    "notes": {
                        "arriveEarly": "يرجى الحضور قبل الموعد بـ 15 دقيقة.",
                        "idRequired": "يرجى إحضار بطاقة الهوية وبطاقة التأمين إذا كان ذلك منطبقاً.",
                        "cancellation": "لإلغاء الموعد، يرجى الاتصال بالمستشفى قبل 24 ساعة على الأقل."
                    },
                    "footer": "Excellence in Healthcare",
                    "appointmentDetails": "تفاصيل الموعد",
                    "patientName": "اسم المريض",
                    "mRN": "MRN",
                    "doctor": "الطبيب",
                    "clinic": "العيادة",
                    "service": "الخدمة",
                    "date": "التاريخ",
                    "time": "الوقت",
                    "ticketId": "رقم التذكرة",
                    "queueNumber": "رقم الدور",
                    "reprintNotice": "هذه النسخة مطابقة للتذكرة الأصلية"
                },
                "buttons": {
                    "next": "التالي",
                    "back": "السابق",
                    "cancel": "إلغاء",
                    "confirm": "تأكيد الحجز",
                    "booking": "جاري الحجز...",
                    "backToDashboard": "العودة للوحة التحكم",
                    "printTicket": "طباعة التذكرة",
                    "bookAnother": "حجز موعد آخر",
                    "dashboard": "لوحة التحكم"
                },
                "clinic": {
                    "selectTitle": "اختر تخصص العيادة",
                    "availableSlots": "المواعيد المتاحة: {{count}}/يوم",
                    "chooseClinic": "اختر العيادة / القسم",
                    "selectDepartment": "اختر القسم..."
                },
                "patient": {
                    "title": "معلومات المريض",
                    "firstName": "الاسم الأول",
                    "lastName": "اسم العائلة",
                    "dob": "تاريخ الميلاد",
                    "phone": "رقم الهاتف",
                    "email": "البريد الإلكتروني",
                    "externalParty": "الجهة الخارجية (التأمين)",
                    "externalPartyPlaceholder": "لا يوجد (مريض خاص)",
                    "errors": {
                        "firstName": "الاسم الأول مطلوب",
                        "lastName": "اسم العائلة مطلوب",
                        "dob": "تاريخ الميلاد مطلوب"
                    }
                },
                "service": {
                    "selectTitle": "اختر الخدمة",
                    "duration": "{{duration}} دقيقة",
                    "requiredServices": "خدمات العيادة المطلوبة",
                    "noServicesAdded": "لم يتم إضافة خدمات",
                    "servicesAndSupplies": "الخدمات والمستلزمات",
                    "medicalServices": "الخدمات الطبية",
                    "supplies": "المستلزمات",
                    "searchServices": "البحث عن خدمات...",
                    "searchSupplies": "البحث عن مستلزمات..."
                },
                "doctor": {
                    "selectTitle": "اختر الطبيب والوقت",
                    "selectDoctor": "اختر الطبيب",
                    "selectDate": "اختر التاريخ",
                    "selectTime": "اختر الوقت",
                    "noSlots": "لا توجد مواعيد متاحة في هذا التاريخ. الرجاء اختيار تاريخ آخر."
                },
                "confirmation": {
                    "title": "تأكيد الحجز",
                    "success": "تم حجز الموعد بنجاح!",
                    "reservationNumber": "رقم الحجز",
                    "details": "تفاصيل الموعد",
                    "importantNotes": "ملاحظات هامة:",
                    "notes": {
                        "1": "الرجاء الحضور قبل 15 دقيقة من موعدك",
                        "2": "احضر هذه التذكرة وإثبات هوية ساري المفعول",
                        "3": "احضر أي سجلات طبية أو نتائج اختبارات ذات صلة",
                        "4": "للإلغاء، يرجى الاتصال قبل 24 ساعة على الأقل"
                    },
                    "discount": "تم تطبيق الخصم",
                    "reprintNotice": "هذه النسخة مطابقة للتذكرة الأصلية",
                    "summaryTitle": "ملخص الموعد",
                    "specialist": "الأخصائي",
                    "notSelected": "لم يتم الاختيار",
                    "schedule": "الجدول",
                    "notScheduled": "غير مجدول",
                    "services": "الخدمات",
                    "estTotal": "الإجمالي التقديري",
                    "notesTitle": "ملاحظات",
                    "notesPlaceholder": "أي طلبات خاصة...",
                    "continueToConfirmation": "المتابعة للتأكيد",
                    "cancelRegistration": "إلغاء التسجيل"
                }
            },
            "payment": {
                "paidAmount": "المبلغ المدفوع",
                "remainingBalance": "المبلغ المتبقي",
                "partialPayment": "تفاصيل الدفع",
                "optional": "اختياري",
                "exceedsTotal": "المبلغ المدفوع لا يمكن أن يتجاوز الإجمالي",
                "installmentNote": "سيتم تسجيل المبلغ المتبقي كقسط.",
                "statusLabel": "الحالة",
                "status": {
                    "paid": "مدفوع",
                    "partiallyPaid": "مدفوع جزئياً",
                    "pending": "معلق"
                }
            },
            "installments": {
                "title": "تحصيل الأقساط",
                "subtitle": "البحث عن الحجوزات المدفوعة جزئياً وتحصيل المبالغ المتبقية",
                "searchPlaceholder": "البحث باسم المريض أو رقم الحجز...",
                "search": "بحث",
                "noResults": "لا توجد حجوزات مدفوعة جزئياً",
                "noResultsHint": "جرب البحث بكلمة مختلفة أو اتركه فارغاً لعرض الكل",
                "collectPayment": "تحصيل دفعة",
                "paymentAmountLabel": "مبلغ الدفع",
                "payFullRemaining": "دفع المتبقي بالكامل",
                "payHalf": "دفع النصف",
                "newRemaining": "المتبقي بعد الدفع",
                "collectBtn": "تحصيل الدفعة",
                "collecting": "جاري التحصيل...",
                "paymentSuccess": "تم تحصيل الدفعة بنجاح!",
                "collectedFrom": "تم تحصيلها من",
                "fullyPaid": "تم سداد الفاتورة بالكامل!",
                "remainingAfter": "المتبقي",
                "printReceipt": "طباعة الإيصال",
                "card": {
                    "total": "الإجمالي",
                    "paid": "المدفوع",
                    "remaining": "المتبقي"
                },
                "errors": {
                    "invalidAmount": "يرجى إدخال مبلغ دفع صحيح",
                    "exceedsRemaining": "مبلغ الدفع يتجاوز الرصيد المتبقي"
                },
                "receipt": {
                    "title": "إيصال دفع",
                    "paymentDetails": "تفاصيل الدفع",
                    "totalAmount": "إجمالي مبلغ الفاتورة",
                    "previouslyPaid": "المدفوع سابقاً",
                    "thisPayment": "هذه الدفعة",
                    "totalPaidNow": "إجمالي المدفوع الآن",
                    "remainingBalance": "الرصيد المتبقي",
                    "fullyPaid": "مدفوع بالكامل",
                    "collectedBy": "تم التحصيل بواسطة"
                }
            },
            "reports": {
                "title": "التقارير",
                "subtitle": "إنشاء تقارير ملخصة وتفصيلية لعمليات العيادات",
                "print": "طباعة التقرير",
                "generate": "إنشاء التقرير",
                "startDate": "تاريخ البدء",
                "endDate": "تاريخ الانتهاء",
                "generatedOn": "تم الإنشاء في",
                "noData": "لا توجد بيانات للمعايير المحددة",
                "tabs": {
                    "summary": "التقرير الملخص",
                    "detailed": "التقرير التفصيلي",
                    "doctorRevenue": "إيرادات الطبيب",
                    "doctorSalary": "راتب الطبيب"
                },
                "summary": {
                    "printTitle": "تقرير ملخص العيادات",
                    "clinicBreakdown": "توزيع العيادات",
                    "clinicName": "اسم العيادة",
                    "patientCount": "عدد المرضى",
                    "totalPatients": "إجمالي المرضى",
                    "totalBilled": "القيمة الإجمالية",
                    "totalPaid": "القيمة المدفوعة",
                    "outstanding": "الرصيد المعلق",
                    "grandTotal": "الإجمالي الكلي"
                },
                "detailed": {
                    "printTitle": "تقرير تفصيلي للعيادة",
                    "selectClinic": "اختر العيادة",
                    "chooseClinic": "اختر عيادة...",
                    "appointmentDetails": "تفاصيل المواعيد",
                    "totalAppointments": "إجمالي المواعيد",
                    "cancelled": "ملغاة",
                    "reservationNum": "رقم الحجز",
                    "patient": "المريض",
                    "mrn": "رقم السجل الطبي",
                    "doctor": "الطبيب",
                    "services": "الخدمات",
                    "status": "الحالة",
                    "paymentStatus": "الدفع",
                    "date": "التاريخ"
                },
                "doctorRevenue": {
                    "printTitle": "تقرير إيرادات الطبيب",
                    "selectDoctor": "اختر الطبيب",
                    "chooseDoctor": "اختر طبيباً...",
                    "bookedTickets": "التذاكر المحجوزة",
                    "totalRevenue": "إجمالي الإيرادات",
                    "doctorAmount": "مستحقات الطبيب",
                    "date": "التاريخ"
                },
                "doctorSalary": {
                    "tabLabel": "راتب الطبيب",
                    "printTitle": "تقرير راتب الطبيب",
                    "selectDoctor": "اختر الطبيب",
                    "chooseDoctor": "اختر طبيباً...",
                    "date": "التاريخ",
                    "service": "الخدمة",
                    "count": "العدد",
                    "totalAmount": "إجمالي المبلغ",
                    "dueAmount": "المبلغ المستحق"
                }
            },
            "externalPartyReport": {
                "header": "تقرير تسوية الجهة الخارجية",
                "subtitle": "عرض المبالغ المتبقية المستحقة على كل جهة خارجية",
                "printHeader": "تقرير تسوية الجهة الخارجية",
                "selectParty": "اختر الجهة الخارجية",
                "chooseParty": "اختر جهة...",
                "startDate": "تاريخ البدء",
                "endDate": "تاريخ الانتهاء",
                "generate": "إنشاء التقرير",
                "print": "طباعة التقرير",
                "discountRate": "نسبة الخصم",
                "totalBilled": "إجمالي الفواتير",
                "totalPaid": "إجمالي المدفوع",
                "totalRemaining": "إجمالي المتبقي (للتسوية)",
                "grandTotal": "المجموع الكلي",
                "noRecords": "لا توجد حجوزات لهذه الجهة في الفترة المحددة",
                "printedBy": "طُبع بواسطة",
                "table": {
                    "ticketId": "رقم التذكرة",
                    "patient": "المريض",
                    "clinic": "العيادة",
                    "date": "التاريخ",
                    "totalAmount": "الإجمالي",
                    "paidAmount": "المدفوع",
                    "remaining": "المتبقي"
                }
            }
        }
    }
};

i18n
    .use(LanguageDetector)
    .use(initReactI18next)
    .init({
        resources,
        fallbackLng: 'en',
        interpolation: {
            escapeValue: false
        }
    });

export default i18n;
