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
                "search": "Search",
                "searching": "Searching...",
                "noResults": "No results found",
                "username": "Username",
                "password": "Password",
                "role": "Role",
                "confirmPassword": "Confirm Password",
                "backToHome": "Back to Home",
                "cancel": "Cancel",
                "save": "Save",
                "saving": "Saving...",
                "edit": "Edit",
                "deactivate": "Deactivate",
                "print": "Print",
                "view": "View",
                "close": "Close",
                "days": "Days",
                "refresh": "Refresh",
                "processing": "Processing...",
                "error": {
                    "save": "Failed to save data",
                    "load": "Failed to load data",
                    "generic": "An error occurred"
                }
            },
            "currency": {
                "egp": "EGP"
            },
            "dashboard": {
                "capacity": {
                    "title": "Clinic Capacity Dashboard",
                    "subtitle": "Real-time clinic occupancy and availability",
                    "outpatientClinic": "Outpatient Clinic",
                    "appointmentsToday": "Appointments Today",
                    "errorLoad": "Failed to load clinic capacity data",
                    "refresh": "Refresh",
                    "lastUpdated": "Last updated",
                    "autoRefresh": "Auto-refresh enabled",
                    "noClinicAdmin": "No clinics configured for your administration",
                    "criticalAlerts": "Critical Alerts",
                    "criticalAlertsDescription": "clinics require immediate attention",
                    "priorityClinics": "Priority Clinics",
                    "allClinics": "All Clinics",
                    "stats": {
                        "totalAppointments": "Total Appointments",
                        "criticalAlerts": "Critical Alerts",
                        "availableSlots": "Available Slots"
                    },
                    "status": {
                        "lowOccupancy": "Low Occupancy",
                        "stableLoad": "Stable Load",
                        "averageLoad": "Average Load",
                        "nearCapacity": "Near Capacity",
                        "criticalOccupancy": "Critical Occupancy"
                    }
                }
            },
            "auth": {
                "welcomeBack": "Welcome back",
                "loginSubtitle": "Enter your credentials to access your account",
                "email": "Email",
                "username": "Username",
                "password": "Password"
            },
            "simpleReservations": {
                "title": "New Reservations",
                "subtitle": "Add patient reservations quickly and easily",
                "reservation": "Reservation",
                "patientName": "Patient Name",
                "enterPatientName": "Enter patient name",
                "patientPhone": "Phone Number",
                "enterPhone": "Enter phone number",
                "mrn": "Medical Record Number (Optional)",
                "enterMRN": "Enter MRN if available",
                "clinic": "Clinic",
                "selectClinic": "Select clinic",
                "doctor": "Doctor",
                "selectDoctor": "Select doctor",
                "amount": "Amount (Optional)",
                "date": "Date",
                "time": "Time",
                "notes": "Notes (Optional)",
                "enterNotes": "Add any special notes",
                "addAnother": "Add Another Reservation",
                "createReservations": "Create Reservations",
                "howToUse": "How to use:",
                "step1": "Fill in patient information (name and phone are required)",
                "step2": "Select clinic and doctor for the appointment",
                "step3": "Choose date and time for the appointment",
                "step4": "Add amount if payment is being collected",
                "step5": "Click \"Create Reservations\" to save all entries"
            },
            "simplePayments": {
                "title": "Collect Payments",
                "subtitle": "Quickly search and collect patient payments",
                "searchTitle": "Find Patient Invoice",
                "searchPlaceholder": "Enter patient name or invoice number...",
                "results": "Search Results",
                "collectPayment": "Collect Payment",
                "selectedInvoice": "Selected Invoice",
                "patient": "Patient",
                "invoice": "Invoice",
                "total": "Total",
                "paid": "Paid",
                "remaining": "Remaining",
                "paymentAmount": "Payment Amount",
                "maxPayment": "Maximum payment",
                "howToUse": "How to use:",
                "step1": "Enter patient name or invoice number in the search box",
                "step2": "Click \"Search\" to find matching invoices",
                "step3": "Click on an invoice to select it for payment",
                "step4": "Enter the payment amount (maximum is the remaining balance)",
                "step5": "Click \"Collect Payment\" to process the payment"
            },
            "Settings": "Settings",
            "Welcome": "Welcome",
            "nav": {
                "categories": {
                    "dashboard": "Dashboard",
                    "externalClinics": "External Clinics",
                    "inpatient": "Inpatient & Surgery",
                    "management": "Management & Config",
                    "financial": "Financial",
                    "reports": "Reports",
                    "system": "System",
                    "help": "Help & Support"
                },
                "dashboard": "Dashboard",
                "simpleReservations": "New Reservations",
                "simplePayments": "Collect Payments",
                "bookAppointment": "Book Appointment",
                "appointments": "Appointments",
                "hmsAdmission": "Patient Admission",
                "hmsBedMap": "Bed Map",
                "hmsRooms": "Room Management",
                "doctors": "Doctors",
                "clinics": "Clinics",
                "hmsServices": "HMS Services",
                "hmsAdmissionsHistory": "Admissions History",
                "hmsReports": "HMS Reports",
                "hmsDoctorRevenueReport": "Doctor Revenue",
                "hmsSurgeonReport": "Surgeon Settlements",
                "hmsSurgeryPackages": "Surgery Packages",
                "hmsSurgeryRoles": "Surgery Roles",
                "hmsInventory": "Inventory",
                "externalParties": "External Parties",
                "installments": "Installments",
                "reservations": "Reservations",
                "reports": "Reports",
                "users": "Users",
                "auditLogs": "Audit Logs",
                "settings": "Settings",
                "manual": "User Manual"
            },
            "audit": {
                "title": "System Audit Logs",
                "subtitle": "Track system activity and user actions",
                "recentActivity": "Recent Activity",
                "searchPlaceholder": "Search logs...",
                "allEntities": "All Entities",
                "noLogs": "No audit logs found",
                "refineSearch": "Try refining your search terms",
                "timestamp": "Timestamp",
                "user": "User",
                "action": "Action",
                "entity": "Entity",
                "details": "Details",
                "ipAddress": "IP Address"
            },
            "rooms": {
                "type": "Type",
                "typePlaceholder": "e.g. General, Optical...",
                "title": "Rooms Management",
                "addNew": "Add New Room",
                "newRoom": "New Room",
                "editRoom": "Edit Room",
                "ward": "Ward / Section",
                "wardPlaceholder": "e.g. General, ICU, VIP",
                "roomNumber": "Room Number",
                "roomNumberPlaceholder": "e.g. 301",
                "capacity": "Capacity (beds)",
                "beds": "beds",
                "create": "Create Room",
                "empty": "No rooms configured yet. Add your first room.",
                "confirmDelete": "Delete this room and all its beds?",
                "deleteError": "Cannot delete: room has active admissions.",
                "errorRequired": "Ward and Room Number are required."
            },
            "hms": {
                "admission": {
                    "patientInfo": "Patient Information",
                    "patientName": "Patient Full Name",
                    "patientPhone": "Phone Number",
                    "admissionTime": "Admission Date & Time",
                    "surgeryDate": "Surgery Date & Time",
                    "fullNamePlaceholder": "e.g. Ahmed Mohamed Ali",
                    "serviceType": "Admission Type",
                    "title": "New Admission",
                    "selectRoom": "Select Room",
                    "chooseRoom": "Choose a room...",
                    "room": "Room",
                    "available": "available",
                    "optionalRoom": "Optional: Room (post-surgery)",
                    "surgeryType": "Surgery Type",
                    "selectSurgeryType": "Select Category (e.g. General, Optical...)",
                    "billingMode": "Billing Mode",
                    "cash": "Cash",
                    "insurance": "Insurance",
                    "selectInsurance": "Select Insurance Provider...",
                    "coverageOverride": "Manual Coverage Override",
                    "serviceDetails": "Service Details",
                    "ward": "Ward/Room",
                    "surgery": "Surgery (OR)",
                    "nursery": "Nursery",
                    "assignBed": "Assign to Bed",
                    "selectBed": "Select a bed...",
                    "nightlyRate": "Nightly Rate (EGP)",
                    "surgeryPackage": "Surgery Package",
                    "selectPackage": "Select a package...",
                    "surgeon": "Operating Surgeon",
                    "selectDoctor": "Select a doctor...",
                    "attendingDoctor": "Attending Doctor",
                    "surgeonFeeOverride": "Surgeon Fee Override (EGP)",
                    "defaultFromPackage": "Default from package...",
                    "optionalBed": "Optional: Assign Bed post-surgery",
                    "outpatient": "Just Surgery (Outpatient)",
                    "selectMother": "Select mother's record",
                    "summary": "Admission Summary",
                    "details": "Details",
                    "noRoom": "No Room Selected",
                    "totalDeposit": "Total Deposit",
                    "patient": "Patient",
                    "type": "Admission Type",
                    "surgeryCommissionPaid": "Surgeon Commission Paid",
                    "admissionsHistory": "Admissions History",
                    "admissionDate": "Admission Date",
                    "estimatedTotal": "Estimated Total",
                    "nightlyAccumulation": "Based on nightly accumulation",
                    "initialDeposit": "Initial Deposit (EGP)",
                    "admitPatient": "ADMIT PATIENT",
                    "success": "Admission Successful!",
                    "errorPatientName": "Patient name is required.",
                    "errorPatientPhone": "Patient phone number is required.",
                    "errorNameWords": "Full name must contain at least 3 words (first, middle, last).",
                    "errorPhone11": "Phone number must be exactly 11 digits.",
                    "errorSelectRoom": "Please select a room.",
                    "errorWardDetails": "Ward admission requires a Room.",
                    "errorSurgeryPackage": "Surgery requires a Package."
                },
                "details": {
                    "discharge": "Discharge & Lock Account",
                    "trafficLight": "Financial Status",
                    "cleared": "Cleared",
                    "due": "Due",
                    "totalCharges": "Total Charges",
                    "totalPaid": "Total Paid",
                    "netBalance": "Net Balance",
                    "statementTitle": "Detailed Account Statement",
                    "addCharge": "Add Charge",
                    "addPayment": "Add Payment",
                    "caseOverview": "Case Overview",
                    "patientMrn": "Patient MRN",
                    "accommodation": "Accommodation",
                    "stayDuration": "Stay Duration",
                    "consultant": "Consultant",
                    "accountClosed": "Account Closed"
                },
                "chargeCategories": {
                    "ACCOMMODATION": "Accommodation",
                    "SERVICE": "Medical Service",
                    "CONSUMABLE": "Consumable",
                    "OTHER": "Other Charge"
                },
                "admissionsList": {
                    "title": "Admissions History",
                    "subtitle": "Comprehensive record of all patient entries and financial status",
                    "allStatuses": "All Statuses",
                    "active": "Active",
                    "discharged": "Discharged",
                    "admissionNum": "Admission #",
                    "patient": "Patient",
                    "type": "Type",
                    "dates": "Dates",
                    "doctor": "Doctor",
                    "finance": "Finance",
                    "status": "Status",
                    "status_types": {
                        "ACTIVE": "Active",
                        "DISCHARGED": "Discharged",
                        "CANCELLED": "Cancelled"
                    }
                },
                "packages": {
                    "title": "Surgery Packages",
                    "addNew": "Add New Package",
                    "newPackage": "New Surgery Package",
                    "editPackage": "Edit Surgery Package",
                    "name": "Package Name",
                    "description": "Description",
                    "price": "Package Price",
                    "type": "Surgery Type",
                    "typePlaceholder": "e.g. General, Optical...",
                    "doctorFee": "Default Doctor Fee",
                    "actions": "Actions",
                    "create": "Create Package",
                    "empty": "No surgery packages defined yet.",
                    "confirmDelete": "Deactivate this package?"
                },
                "services": {
                    "title": "HMS Services",
                    "addNew": "Add New Service",
                    "newService": "New Hospital Service",
                    "editService": "Edit Hospital Service",
                    "name": "Service Name",
                    "category": "Category",
                    "basePrice": "Base Price",
                    "list": "Service List",
                    "empty": "No hospital services defined yet",
                    "create": "Create Service",
                    "sharingRules": "Revenue Sharing Rules",
                    "doctorShare": "Doctor Share",
                    "activeRules": "Active Rules"
                },
                "inventory": {
                    "title": "Inventory Management",
                    "addNew": "Add New Item",
                    "newItem": "New Inventory Item",
                    "name": "Item Name",
                    "category": "Category",
                    "unit": "Unit",
                    "costPrice": "Cost Price",
                    "sellingPrice": "Selling Price",
                    "description": "Description",
                    "reorderLevel": "Reorder Level",
                    "stockLevel": "Current Stock",
                    "addStock": "Add Stock",
                    "batchNumber": "Batch Number",
                    "expiryDate": "Expiry Date",
                    "quantity": "Quantity",
                    "notes": "Notes",
                    "categories": {
                        "MEDICATION": "Medication",
                        "SUPPLY": "Supply",
                        "CONSUMABLE": "Consumable",
                        "OTHER": "Other"
                    },
                    "units": {
                        "BOX": "Box",
                        "PIECE": "Piece",
                        "VIAL": "Vial",
                        "AMP": "Ampule",
                        "TABLET": "Tablet",
                        "BOTTLE": "Bottle",
                        "PACK": "Pack",
                        "TUBE": "Tube"
                    }
                },
                "bedMap": {
                    "title": "Room Map",
                    "available": "Available",
                    "occupied": "Occupied",
                    "cleaning": "Needs Cleaning",
                    "free": "Free",
                    "total": "Total",
                    "beds": "beds",
                    "rooms": "rooms",
                    "capacity": "Capacity",
                    "allWards": "All Wards",
                    "markCleaned": "Mark as Cleaned",
                    "room": "Room",
                    "ward": "Ward",
                    "noRooms": "No rooms found."
                },
                "reports": {
                    "title": "HMS Reports",
                    "subtitle": "Financial insights for Inpatient, Surgery, and Nursery modules",
                    "cashier": "Cashier Summary",
                    "admissionDate": "Admission Date",
                    "insurance": {
                        "title": "Insurance & Corporate Aging",
                        "description": "Track money owed by third-party insurance companies.",
                        "company": "Company"
                    },
                    "occupancy": {
                        "title": "Occupancy & Resources",
                        "description": "Bed occupancy and average stay by ward.",
                        "rate": "Occupancy Rate",
                        "table": {
                            "action": "Action"
                        }
                    },
                    "detailed": {
                        "description": "Generate and print monthly financial statements for surgeons.",
                        "count": "Count"
                    },
                    "tabs": {
                        "cashFlow": "Cash Flow",
                        "debt": "In-House Debt",
                        "profit": "Package Profitability",
                        "insurance": "Insurance",
                        "occupancy": "Occupancy"
                    },
                    "cashFlow": {
                        "title": "Daily Cashier Summary",
                        "subtitle": "End of shift audit for all collected payments.",
                        "description": "Total deposits and payments received.",
                        "totalReceived": "Total Received",
                        "totalCash": "Total Cash",
                        "totalCard": "Total Card",
                        "admissionsServed": "Admissions Served",
                        "table": {
                            "date": "Date",
                            "admissionNum": "Admission #",
                            "time": "Time",
                            "type": "Type",
                            "method": "Method",
                            "amount": "Amount",
                            "collectedBy": "Collected By",
                            "patient": "Patient",
                            "purpose": "Purpose",
                            "cashier": "Cashier"
                        }
                    },
                    "allDoctors": "All Doctors",
                    "doctorRevenue": {
                        "description": "Inpatient Professional Service & Surgery Earnings"
                    },
                    "debt": {
                        "title": "In-House Active Debt Monitor",
                        "description": "Live monitoring of admitted patients and their outstanding balances.",
                        "table": {
                            "status": "Status",
                            "patient": "Patient",
                            "location": "Location",
                            "admitted": "Admitted",
                            "totalBilled": "Total Billed",
                            "totalPaid": "Total Paid",
                            "balance": "Balance Due",
                            "alert": "Alert",
                            "surgeries": "Surgeries",
                            "surgeryEarnings": "Surgery Earnings",
                            "clinicServices": "Clinic Services",
                            "clinicEarnings": "Clinic Earnings",
                            "totalEarnings": "Total Combined Earnings"
                        }
                    },
                    "profit": {
                        "title": "Surgery Package Profitability",
                        "description": "Assessing actual collected revenue vs. base package rates.",
                        "table": {
                            "name": "Package Name",
                            "cases": "Total Cases",
                            "basePrice": "Base Price",
                            "actualRev": "Actual Rev / Case",
                            "extraBilled": "Total Extra Billed"
                        }
                    },
                    "printable": {
                        "statement": {
                            "title": "Patient Financial Statement",
                            "accommodation": "Accommodation & Room Rent",
                            "services": "Medical Services & Procedures",
                            "procedures": "Medical Procedures & Packages",
                            "pharmacy": "Pharmacy & Consumables",
                            "others": "Miscellaneous",
                            "totalBilled": "Total Billed Amount",
                            "totalPaid": "Total Amount Paid",
                            "balance": "Remaining Balance",
                            "netAmount": "Net Amount",
                            "patientInfo": "Patient Information",
                            "admissionInfo": "Admission Information",
                            "date": "Date",
                            "patient": "Patient",
                            "surgeryType": "Surgery Type",
                            "surgeonNet": "Surgeon Net",
                            "doctorDetails": "Doctor Details",
                            "period": "Statement Period",
                            "totalSurgeonNet": "Total Surgeon Net",
                            "unpaidBalance": "Unpaid Balance",
                            "currency": "EGP"
                        },
                        "surgeon_role": {
                            "PRIMARY_SURGEON": "Primary Surgeon",
                            "ANESTHESIOLOGIST": "Anesthesiologist",
                            "ASSISTANT": "Assistant",
                            "NURSE": "Nurse",
                            "TECHNICIAN": "Technician"
                        },
                        "audit": {
                            "title": "Medical Consumables Audit Report",
                            "item": "Item Name",
                            "quantity": "Qty",
                            "price": "Unit Price",
                            "total": "Total Cost"
                        },
                        "surgeonReceipt": {
                            "title": "Surgeon Settlement Receipt",
                            "basePrice": "Base Surgery Package Price",
                            "hospitalShare": "Hospital Management Share (10%)",
                            "netSurgeon": "Net Surgeon Distribution",
                            "role": "Professional Role",
                            "surgeryDetails": "Surgery Details",
                            "paid": "Paid",
                            "unpaid": "Unpaid",
                            "receipt": "Print Receipt",
                            "legalClause": "This statement serves as a formal settlement receipt for professional surgical services rendered."
                        },
                        "common": {
                            "printedBy": "Printed By",
                            "datePrinted": "Date Printed",
                            "authSignature": "Authorized Signature & Stamp",
                            "medicalSignature": "Medical Professional Signature",
                            "confirmReceipt": "Confirming Receipt of Settlement",
                            "unknownDoctor": "Dr. Unknown",
                            "surgeon": "Surgeon",
                            "professionalRole": "Professional Role"
                        }
                    }
                }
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
                    "price": "Price (EGP)",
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
                    "fixed": "Fixed (جنيه)",
                    "save": "Save",
                    "success": "Revenue setting saved successfully",
                    "bulkMode": "By Clinic & Service",
                    "perDoctorMode": "Per Doctor",
                    "selectClinic": "Select Clinic",
                    "chooseClinic": "Choose a clinic...",
                    "selectService": "Select Service",
                    "configureRevenue": "Configure Revenue",
                    "applyToAll": "Apply to All Doctors",
                    "affectedDoctors": "Affected Doctors",
                    "noServicesInClinic": "No services assigned to this clinic.",
                    "bulkSuccess": "Revenue settings applied successfully"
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
                "progress": {
                    "currentStep": "Step {{current}} of {{total}}",
                    "complete": "Complete"
                },
                "steps": {
                    "clinic": "Select Clinic",
                    "patient": "Patient Info",
                    "service": "Select Service",
                    "doctor": "Doctor & Time",
                    "confirmation": "Confirmation",
                    "selection": "Booking Selection",
                    "patientInfo": "Patient Information",
                    "selectionSubtitle": "Choose clinic, doctor, and time",
                    "patientInfoSubtitle": "Enter patient details"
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
                    "date": "Date",
                    "count": "Count"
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
                "name": "HMS",
                "hospitalName": "HMS",
                "logout": "تسجيل الخروج",
                "login": "تسجيل الدخول",
                "signup": "إنشاء حساب",
                "dashboardSubtitle": "إليك ما يحدث اليوم."
            },
            "nav": {
                "categories": {
                    "dashboard": "لوحة التحكم",
                    "externalClinics": "العيادات الخارجية",
                    "inpatient": "القسم الداخلي والعمليات",
                    "management": "الإدارة والإعداد",
                    "financial": "المالية",
                    "reports": "التقارير",
                    "system": "النظام",
                    "help": "المساعدة والدعم"
                },
                "hmsDoctorRevenueReport": "تقرير أجر الطبيب",
                "dashboard": "لوحة التحكم",
                "simpleReservations": "حجوزات جديدة",
                "simplePayments": "تحصيل فوري",
                "bookAppointment": "حجز موعد",
                "appointments": "المواعيد",
                "hmsAdmission": "دخول مريض",
                "hmsBedMap": "خريطة الأسيرة",
                "hmsRooms": "إدارة الغرف",
                "doctors": "الأطباء",
                "clinics": "العيادات",
                "hmsServices": "خدمات القسم الداخلى و الحضانة",
                "hmsAdmissionsHistory": "ملفات المرضى",
                "hmsReports": "تقارير القسم الداخلى و العمليات",
                "hmsSurgeonReport": "تسويات الجراحين",
                "hmsSurgeryPackages": "باقات العمليات",
                "hmsSurgeryRoles": "أدوار الجراحة",
                "hmsInventory": "المخازن",
                "externalParties": "الجهات الخارجية",
                "installments": "الأقساط",
                "reservations": "الحجوزات",
                "reports": "العيادات الخارجية",
                "users": "المستخدمين",
                "auditLogs": "سجلات المراجعة",
                "settings": "الإعدادات",
                "manual": "دليل المستخدم"
            },
            "audit": {
                "title": "سجلات مراجعة النظام",
                "subtitle": "تتبع نشاط النظام وإجراءات المستخدمين",
                "recentActivity": "النشاط الأخير",
                "searchPlaceholder": "بحث في السجلات...",
                "allEntities": "جميع الكيانات",
                "noLogs": "لم يتم العثور على سجلات مراجعة",
                "refineSearch": "حاول تحسين كلمات البحث",
                "timestamp": "الطابع الزمني",
                "user": "المستخدم",
                "action": "الإجراء",
                "entity": "الكيان",
                "details": "التفاصيل",
                "ipAddress": "عنوان IP"
            },
            "rooms": {
                "title": "إدارة الغرف",
                "addNew": "إضافة غرفة",
                "newRoom": "غرفة جديدة",
                "editRoom": "تعديل الغرفة",
                "ward": "العنبر / القسم",
                "wardPlaceholder": "مثال: عام, عناية مركزة, VIP",
                "roomNumber": "رقم الغرفة",
                "roomNumberPlaceholder": "مثال: 301",
                "capacity": "الطاقة (أسيرة)",
                "beds": "أسيرة",
                "create": "إنشاء الغرفة",
                "empty": "لا توجد غرف مضافة بعد.",
                "confirmDelete": "حذف هذه الغرفة وجميع أسرتها؟",
                "deleteError": "لا يمكن الحذف: الغرفة تحتوي على دخول نشط.",
                "errorRequired": "اسم العنبر ورقم الغرفة مطلوبان."
            },
            "hms": {
                "admission": {
                    "patientInfo": "بيانات المريض",
                    "patientName": "اسم المريض الكامل",
                    "patientPhone": "رقم الهاتف",
                    "admissionTime": "وقت الدخول / العملية",
                    "surgeryDate": "تاريخ العملية",
                    "fullNamePlaceholder": "مثال: أحمد محمد علي",
                    "serviceType": "نوع الدخول",
                    "title": "دخول جديد",
                    "billingMode": "طريقة الحساب",
                    "cash": "نقدي",
                    "insurance": "تأمين",
                    "selectInsurance": "اختر جهة التأمين...",
                    "coverageOverride": "تجاوز نسبة التغطية يدوياً",
                    "serviceDetails": "تفاصيل الخدمة",
                    "ward": "القسم الداخلى",
                    "surgery": "عمليات",
                    "nursery": "حضانة",
                    "assignBed": "تعيين سرير",
                    "selectBed": "اختر سرير...",
                    "nightlyRate": "سعر الليلة (ج.م)",
                    "surgeryPackage": "باقة العمليات",
                    "selectPackage": "اختر باقة...",
                    "surgeon": "الجراح المنفذ",
                    "selectDoctor": "اختر طبيب...",
                    "attendingDoctor": "الطبيب المعالج",
                    "surgeonFeeOverride": "تجاوز أتعاب الجراح (ج.م)",
                    "defaultFromPackage": "الافتراضي من الباقة...",
                    "optionalBed": "اختياري: تعيين سرير بعد العملية",
                    "outpatient": "عملية فقط (خارجي)",
                    "surgeryCommissionPaid": "تم دفع عمولة الجراح",
                    "admissionsHistory": "سجل حالات الدخول",
                    "motherAdmission": "دخول الأم",
                    "selectMother": "اختر سجل الأم",
                    "summary": "ملخص الدخول",
                    "details": "التفاصيل",
                    "noRoom": "لم يتم اختيار غرفة",
                    "totalDeposit": "إجمالي المبلغ المدفوع",
                    "patient": "المريض",
                    "type": "نوع الدخول",
                    "admissionDate": "تاريخ الدخول",
                    "estimatedTotal": "الإجمالي التقديري",
                    "nightlyAccumulation": "يتراكم يومياً حسب سعر الليلة",
                    "initialDeposit": "الدفعة المقدمة (ج.م)",
                    "admitPatient": "تسجيل الدخول",
                    "success": "تم تسجيل الدخول بنجاح!",
                    "errorPatientName": "اسم المريض مطلوب.",
                    "errorPatientPhone": "رقم هاتف المريض مطلوب.",
                    "errorNameWords": "الاسم الكامل يجب أن يحتوي على 3 أجزاء على الأقل.",
                    "errorPhone11": "رقم الهاتف يجب أن يتكون من 11 رقم بالضبط.",
                    "selectRoom": "اختر غرفة",
                    "chooseRoom": "اختر غرفة...",
                    "room": "غرفة",
                    "available": "متاح",
                    "optionalRoom": "اختياري: غرفة (بعد العملية)",
                    "errorSelectRoom": "يرجى اختيار غرفة.",
                    "errorWardDetails": "دخول التنويم يتطلب اختيار غرفة.",
                    "errorSurgeryPackage": "العمليات تتطلب اختيار باقة.",
                    "selectSurgeryType": "اختر نوع العملية (مثال: عامة، عيون...)",
                    "surgeryType": "نوع العملية",
                    "discount": "خصم",
                    "surgeon_role": {
                        "PRIMARY_SURGEON": "جراح",
                        "ANESTHESIOLOGIST": "طبيب تخدير",
                        "ASSISTANT": "مساعد",
                        "NURSE": "ممرض",
                        "TECHNICIAN": "فني"
                    },
                },
                "packages": {
                    "title": "باقات العمليات",
                    "addNew": "إضافة باقة جديدة",
                    "newPackage": "باقة عملية جديدة",
                    "editPackage": "تعديل باقة العملية",
                    "name": "اسم الباقة",
                    "description": "الوصف",
                    "price": "سعر الباقة",
                    "type": "نوع العملية",
                    "typePlaceholder": "مثال: عامة، عيون، عظام...",
                    "doctorFee": "نصيب الطبيب الافتراضي",
                    "actions": "الإجراءات",
                    "create": "إنشاء الباقة",
                    "empty": "لا توجد باقات عمليات محددة بعد.",
                    "confirmDelete": "تعطيل هذه الباقة؟"
                },
                "surgeryRoles": {
                    "title": "أدوار فريق الجراحة",
                    "subtitle": "تحديد الأدوار ونسبة العمولة الافتراضية للفريق الجراحي",
                    "addNew": "إضافة دور جديد",
                    "editRole": "تعديل الدور",
                    "newRole": "دور جراحي جديد",
                    "roleName": "اسم الدور",
                    "defaultShare": "النسبة الافتراضية (%)",
                    "includeByDefault": "تضمين تلقائياً في حالات الدخول الجديدة",
                    "role": "الدور",
                    "isDefault": "تضمين تلقائي",
                    "empty": "لا توجد أدوار محددة بعد."
                },
                "chargeCategories": {
                    "ACCOMMODATION": "إقامة",
                    "SERVICE": "خدمة طبية",
                    "CONSUMABLE": "مستهلك",
                    "OTHER": "أخرى"
                },
                "inventory": {
                    "title": "إدارة المخازن",
                    "addNew": "إضافة صنف جديد",
                    "newItem": "صنف مخزني جديد",
                    "name": "اسم الصنف",
                    "category": "الفئة",
                    "unit": "الوحدة",
                    "costPrice": "سعر التكلفة",
                    "sellingPrice": "سعر البيع",
                    "description": "الوصف",
                    "reorderLevel": "حد إعادة الطلب",
                    "stockLevel": "الرصيد الحالي",
                    "addStock": "إضافة رصيد",
                    "batchNumber": "رقم التشغيلة",
                    "expiryDate": "تاريخ الصلاحية",
                    "quantity": "الكمية",
                    "notes": "ملاحظات",
                    "categories": {
                        "MEDICATION": "دواء",
                        "SUPPLY": "مستلزم",
                        "CONSUMABLE": "مستهلك",
                        "OTHER": "أخرى"
                    },
                    "units": {
                        "BOX": "علبة",
                        "PIECE": "قطعة",
                        "VIAL": "فيال",
                        "AMP": "أمبول",
                        "TABLET": "شريط/قرص",
                        "BOTTLE": "زجاجة",
                        "PACK": "عبوة",
                        "TUBE": "أنبوب"
                    }
                },
                "bedMap": {
                    "title": "خريطة الغرف",
                    "available": "متاح",
                    "occupied": "مشغول",
                    "cleaning": "يحتاج تنظيف",
                    "free": "حر",
                    "total": "الإجمالي",
                    "beds": "أسيرة",
                    "rooms": "غرف",
                    "capacity": "الطاقة الاستيعابية",
                    "allWards": "جميع العنابر",
                    "markCleaned": "تم التنظيف",
                    "room": "غرفة",
                    "ward": "عنبر",
                    "noRooms": "لا توجد غرف."
                },
                "services": {
                    "addNew": "إضافة خدمة جديدة",
                    "title": "خدمات المستشفى",
                    "name": "أسم الخدمة",
                    "category": "الفئة",
                    "basePrice": "السعر",
                },
                "reports": {
                    "title": "تقارير المستشفى",
                    "subtitle": "رؤى مالية لوحدات التنويم، العمليات، والحضانة",
                    "cashier": "ملخص الخزينة",
                    "allDoctors": "جميع الأطباء",
                    "admissionDate": "تاريخ الدخول",
                    "insurance": {
                        "title": "تقادم إيرادات التأمين والشركات",
                        "description": "تتبع المستحقات المعلقة من شركات التأمين الخارجية.",
                        "company": "الجهة"
                    },
                    "occupancy": {
                        "title": "الإشغال والموارد",
                        "description": "إشغال الأسرة ومتوسط مدة الإقامة لكل عنبر.",
                        "rate": "معدل الإشغال"
                    },
                    "startDate": "تاريخ البدء",
                    "endDate": "تاريخ الانتهاء",
                    "generate": "إنشاء التقرير",
                    "noData": "لا توجد بيانات للفترة المحددة",
                    "actions": {
                        "export": "تصدير التقرير"
                    },
                    "summary": {
                        "grandTotal": "إجمالي الأرباح",
                        "totalPatients": "إجمالي الإجراءات"
                    },
                    "detailed": {
                        "description": "إنشاء وطباعة كشوفات الحساب المالية الشهرية للجراحين.",
                        "date": "التاريخ",
                        "patient": "المريض",
                        "services": "الوصف"
                    },
                    "doctorRevenue": {
                        "description": "أرباح العيادات الداخلية والعمليات الجراحية"
                    },
                    "tabs": {
                        "cashFlow": "الحركة النقدية",
                        "debt": "مديونية النزلاء",
                        "profit": "ربحية الباقات",
                        "insurance": "التأمين",
                        "occupancy": "الإشغال",
                        "doctorRevenue": "إيرادات الأطباء"
                    },
                    "cashFlow": {
                        "title": "ملخص الحركة النقدية",
                        "subtitle": "تتبع دقيق للمدفوعات لكل وردية خزينة",
                        "description": "إجمالي الودائع والمدفوعات المستلمة.",
                        "totalCash": "إجمالي النقد",
                        "totalCard": "إجمالي البطاقات",
                        "totalReceived": "إجمالي المستلم",
                        "admissionsServed": "حالات تم خدمتها",
                        "table": {
                            "date": "التاريخ",
                            "time": "الوقت",
                            "admissionNum": "رقم الدخول",
                            "type": "النوع",
                            "method": "طريقة الدفع",
                            "amount": "المبلغ",
                            "cashier": "المحصل",
                            "patient": "المريض",
                            "purpose": "الغرض",
                            "collectedBy": "المحصل"
                        }
                    },
                    "debt": {
                        "title": "مراقب مديونية النزلاء",
                        "description": "تتبع مباشر للمرضى النشطين وأرصدتهم المعلقة.",
                        "table": {
                            "status": "الحالة",
                            "patient": "المريض",
                            "location": "الموقع",
                            "admitted": "تاريخ الدخول",
                            "totalBilled": "إجمالي الفاتورة",
                            "totalPaid": "المدفوع",
                            "balance": "المستحق",
                            "alert": "التنبيه",
                            "surgeries": "العمليات الجراحية",
                            "surgeryEarnings": "أرباح الجراحات",
                            "clinicServices": "خدمات العيادة",
                            "clinicEarnings": "أرباح العيادة",
                            "totalEarnings": "إجمالي الأرباح المجمعة"
                        }
                    },
                    "profit": {
                        "title": "ربحية باقات العمليات",
                        "description": "مقارنة أسعار الباقات الأساسية مقابل إجمالي الإيرادات لكل حالة.",
                        "table": {
                            "name": "اسم الباقة",
                            "cases": "إجمالي الحالات",
                            "basePrice": "السعر الأساسي",
                            "actualRev": "الإيراد الفعلي/حالة",
                            "extraBilled": "إجمالي الإضافي المحمل"
                        }
                    },
                    "printable": {
                        "statement": {
                            "title": "كشف حساب مالي للمريض",
                            "accommodation": "الإقامة ورسوم الغرفة",
                            "services": "الخدمات الطبية والإجراءات",
                            "procedures": "العمليات والإجراءات الطبية",
                            "pharmacy": "الصيدلية والمستلزمات الطبية",
                            "others": "أخرى",
                            "totalBilled": "إجمالي القيمة المطلوبة",
                            "totalPaid": "إجمالي المبلغ المدفوع",
                            "balance": "الرصيد المتبقي المستحق",
                            "netAmount": "صافي القيمة",
                            "patientInfo": "بيانات المريض",
                            "admissionInfo": "بيانات الدخول"
                        },
                        "audit": {
                            "title": "تقرير مراجعة المستلزمات الطبية",
                            "item": "اسم الصنف",
                            "quantity": "الكمية",
                            "price": "سعر الوحدة",
                            "total": "الإجمالي"
                        },
                        "surgeonReceipt": {
                            "title": "إيصال تسوية مستحقات الجراح",
                            "basePrice": "سعر باقة العملية الأساسي",
                            "hospitalShare": "نسبة إدارة المستشفى (10%)",
                            "netSurgeon": "صافي مستحقات الطبيب",
                            "role": "الصفة المهنية",
                            "surgeryDetails": "تفاصيل العملية",
                            "paid": "مدفوع",
                            "unpaid": "غير مدفوع",
                            "receipt": "طباعة إيصال"
                        },
                        "common": {
                            "printedBy": "طُبع بواسطة",
                            "datePrinted": "تاريخ الطباعة",
                            "authSignature": "توقيع واعتماد الإدارة",
                            "medicalSignature": "توقيع المدير الطبي",
                            "professionalRole": "طبيب معالج"
                        }
                    }
                }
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
                "search": "بحث...",
                "noResults": "لم يتم العثور على نتائج",
                "cancel": "إلغاء",
                "save": "حفظ",
                "actions": "إجراءات",
                "edit": "تعديل",
                "deactivate": "تعطيل",
                "print": "طباعة",
                "view": "عرض",
                "close": "إغلاق",
                "days": "أيام",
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
                    "selectClinic": "اختر عيادة",
                    "selectDoctor": "اختر طبيب"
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
                    "success": "تم حفظ إعدادات الإيرادات بنجاح",
                    "bulkMode": "حسب العيادة والخدمة",
                    "perDoctorMode": "لكل طبيب",
                    "selectClinic": "اختر العيادة",
                    "chooseClinic": "اختر عيادة...",
                    "selectService": "اختر الخدمة",
                    "configureRevenue": "تكوين الإيراد",
                    "applyToAll": "تطبيق على جميع الأطباء",
                    "affectedDoctors": "الأطباء المتأثرون",
                    "noServicesInClinic": "لا توجد خدمات مخصصة لهذه العيادة.",
                    "bulkSuccess": "تم تطبيق إعدادات الإيرادات بنجاح"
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
                    "surgeryType": "نوع العملية",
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
