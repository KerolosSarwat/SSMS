import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
    BookOpen,
    Users,
    Calendar,
    CreditCard,
    FileBarChart,
    Settings,
    ChevronRight,
    Building2,
    DollarSign,
    HeartPulse
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function UserManual() {
    const { t, i18n } = useTranslation();
    const isRtl = i18n.language === 'ar';
    const [activeSection, setActiveSection] = useState('overview');

    const sections = [
        { id: 'overview', icon: BookOpen, title: t('manual.overview', { defaultValue: 'System Overview' }) },
        { id: 'roles', icon: Users, title: t('manual.roles', { defaultValue: 'Roles & Permissions' }) },
        { id: 'patients', icon: HeartPulse, title: t('manual.patients', { defaultValue: 'Patient Management' }) },
        { id: 'appointments', icon: Calendar, title: t('manual.appointments', { defaultValue: 'Appointments & Booking' }) },
        { id: 'billing', icon: CreditCard, title: t('manual.billing', { defaultValue: 'Billing & Installments' }) },
        { id: 'reports', icon: FileBarChart, title: t('manual.reports', { defaultValue: 'Reports & Analytics' }) },
        { id: 'financials', icon: DollarSign, title: t('manual.financials', { defaultValue: 'Financial Calculations & Salaries' }) },
        { id: 'deductions', icon: DollarSign, title: t('manual.deductions', { defaultValue: 'Discounts & Deductions' }) },
        { id: 'external', icon: Building2, title: t('manual.external', { defaultValue: 'External Parties' }) },
        { id: 'settings', icon: Settings, title: t('manual.settings', { defaultValue: 'System Settings' }) },
    ];

    const renderContent = () => {
        switch (activeSection) {
            case 'overview':
                return isRtl ? (
                    <div className="space-y-4 text-slate-700 leading-relaxed font-arabic">
                        <h3 className="text-2xl font-bold text-slate-900 mb-4">مرحباً بكم في نظام إدارة المستشفى</h3>
                        <p>
                            تم تصميم هذا النظام المتكامل لتبسيط العمليات اليومية في منشأتك الطبية. يوفر وحدات شاملة لحجز المواعيد، إدارة سجلات المرضى، التتبع المالي، والتقارير التفصيلية.
                        </p>
                        <p>
                            تصفح هذا الدليل باستخدام القائمة الجانبية لفهم كيفية عمل مكونات النظام وتفاعلها معاً.
                        </p>
                    </div>
                ) : (
                    <div className="space-y-4 text-slate-700 leading-relaxed">
                        <h3 className="text-2xl font-bold text-slate-900 mb-4">Welcome to the Hospital Management System</h3>
                        <p>
                            This integrated system is designed to streamline day-to-day operations across your medical facility. It provides comprehensive modules for booking appointments, managing patient records, financial tracking, and detailed reporting.
                        </p>
                        <p>
                            Navigate through this manual using the menu on the left (or right, if using Arabic) to understand how different components of the system interact and the business logic powering them.
                        </p>
                    </div>
                );
            case 'roles':
                return isRtl ? (
                    <div className="space-y-6 text-slate-700 leading-relaxed font-arabic">
                        <h3 className="text-2xl font-bold text-slate-900 mb-4">الأدوار والصلاحيات</h3>
                        <p>يفرض النظام تحكماً صارماً في الوصول لضمان أمان البيانات وسلامة العمليات (RBAC).</p>
                        <div className="grid gap-4 md:grid-cols-2">
                            <Card className="shadow-sm">
                                <CardHeader className="pb-2">
                                    <CardTitle className="text-blue-700 text-lg">المدير العام (Administrator)</CardTitle>
                                </CardHeader>
                                <CardContent>تحكم كامل بالنظام. يمكنه تعديل الإعدادات، المستخدمين، والوصول للتقارير المالية.</CardContent>
                            </Card>
                            <Card className="shadow-sm">
                                <CardHeader className="pb-2">
                                    <CardTitle className="text-green-700 text-lg">المدير (Manager)</CardTitle>
                                </CardHeader>
                                <CardContent>إشراف على العمليات التشغيلية والتقارير المالية. صلاحيات محدودة في الإعدادات.</CardContent>
                            </Card>
                            <Card className="shadow-sm">
                                <CardHeader className="pb-2">
                                    <CardTitle className="text-orange-700 text-lg">المحاسب (Accountant)</CardTitle>
                                </CardHeader>
                                <CardContent>إدارة الشؤون المالية. وصول كامل للفواتير، الإيصالات، والتقارير المالية.</CardContent>
                            </Card>
                            <Card className="shadow-sm">
                                <CardHeader className="pb-2">
                                    <CardTitle className="text-purple-700 text-lg">الاستقبال (Receptionist)</CardTitle>
                                </CardHeader>
                                <CardContent>العمليات اليومية. حجز المواعيد وتسجيل المرضى وإصدار الفواتير الأولية.</CardContent>
                            </Card>
                            <Card className="shadow-sm">
                                <CardHeader className="pb-2">
                                    <CardTitle className="text-teal-700 text-lg">الطبيب (Doctor)</CardTitle>
                                </CardHeader>
                                <CardContent>تركيز سريري. يعرض المواعيد الشخصية فقط ولا يصل للتقارير المالية.</CardContent>
                            </Card>
                            <Card className="shadow-sm">
                                <CardHeader className="pb-2">
                                    <CardTitle className="text-slate-700 text-lg">المُراجع (Reviewer)</CardTitle>
                                </CardHeader>
                                <CardContent>دور تدقيقي لمراجعة الفواتير والتقارير بدقة (قراءة فقط).</CardContent>
                            </Card>
                        </div>
                    </div>
                ) : (
                    <div className="space-y-6 text-slate-700 leading-relaxed">
                        <h3 className="text-2xl font-bold text-slate-900 mb-4">Roles & Permissions</h3>
                        <p>The system enforces strict Role-Based Access Control (RBAC) to ensure data security and operational integrity.</p>
                        <div className="grid gap-4 md:grid-cols-2">
                            <Card className="shadow-sm">
                                <CardHeader className="pb-2">
                                    <CardTitle className="text-blue-700 text-lg">Administrator</CardTitle>
                                </CardHeader>
                                <CardContent>Full system control. Can access and modify all settings, user profiles, financial reports, and system configurations.</CardContent>
                            </Card>
                            <Card className="shadow-sm">
                                <CardHeader className="pb-2">
                                    <CardTitle className="text-green-700 text-lg">Manager</CardTitle>
                                </CardHeader>
                                <CardContent>Oversees operations. Full access to billing, reporting, and appointment schedules. Limited access to system settings.</CardContent>
                            </Card>
                            <Card className="shadow-sm">
                                <CardHeader className="pb-2">
                                    <CardTitle className="text-orange-700 text-lg">Accountant</CardTitle>
                                </CardHeader>
                                <CardContent>Handles finances. Full access to billing, invoices, payment receipts, and financial reports. No access to user management.</CardContent>
                            </Card>
                            <Card className="shadow-sm">
                                <CardHeader className="pb-2">
                                    <CardTitle className="text-purple-700 text-lg">Receptionist</CardTitle>
                                </CardHeader>
                                <CardContent>Front-desk operations. Can book appointments, register patients, and create initial invoices. Cannot view broad financial reports or modify existing users.</CardContent>
                            </Card>
                            <Card className="shadow-sm">
                                <CardHeader className="pb-2">
                                    <CardTitle className="text-teal-700 text-lg">Doctor</CardTitle>
                                </CardHeader>
                                <CardContent>Clinical focus. Views their personal upcoming schedule and appointments. Cannot access billing or hospital-wide reports.</CardContent>
                            </Card>
                            <Card className="shadow-sm">
                                <CardHeader className="pb-2">
                                    <CardTitle className="text-slate-700 text-lg">Reviewer</CardTitle>
                                </CardHeader>
                                <CardContent>Auditing role. View-only access to reports, billing data, and schedules to ensure compliance and accuracy.</CardContent>
                            </Card>
                        </div>
                    </div>
                );
            case 'patients':
                return isRtl ? (
                    <div className="space-y-4 text-slate-700 leading-relaxed font-arabic">
                        <h3 className="text-2xl font-bold text-slate-900 mb-4">إدارة المرضى</h3>
                        <p>المرضى هم أساس النظام. يرتبط كل موعد وفاتورة بملف المريض حصراً.</p>
                        <ul className="list-disc list-inside space-y-2 ml-4">
                            <li><strong>رقم السجل الطبي (mRN):</strong> مُعرف فريد يُستخدم عبر كافة المستندات لتحديد المريض بدقة.</li>
                            <li><strong>الجهات الخارجية:</strong> يمكن ربط المريض بجهة خارجية (مثل شركة تأمين)، لتصدر الفواتير الخاصة به مجمعة لصالح هذه الجهة في تقارير النظام المخصصة.</li>
                            <li><strong>إثبات الهوية:</strong> نحتفظ ببيانات الهوية الوطنية أو جواز السفر لضمان الموثوقية وعدم تكرار الملفات.</li>
                        </ul>
                    </div>
                ) : (
                    <div className="space-y-4 text-slate-700 leading-relaxed">
                        <h3 className="text-2xl font-bold text-slate-900 mb-4">Patient Management</h3>
                        <p>
                            Patients are the core entity of the system. Every appointment and invoice is tied to a patient profile.
                        </p>
                        <ul className="list-disc list-inside space-y-2 ml-4">
                            <li><strong>mRN (Medical Record Number):</strong> A unique identifier generated or assigned to every patient used across all documentation.</li>
                            <li><strong>External Party Links:</strong> Patients can be linked to an External Party (e.g., an insurance company or corporate partner). If linked, their appointments will appear under the External Party reports for group billing.</li>
                            <li><strong>Identification:</strong> We store robust demographical data including National ID, Passport Number, and contact details to ensure accurate identification across visits.</li>
                        </ul>
                    </div>
                );
            case 'appointments':
                return isRtl ? (
                    <div className="space-y-4 text-slate-700 leading-relaxed font-arabic">
                        <h3 className="text-2xl font-bold text-slate-900 mb-4">المواعيد والحجوزات</h3>
                        <p>تتتبع المواعيد زيارة المريض من المكالمة الأولى وحتى لحظة المغادرة وتعتمد دورة حياها على الحالات التالية:</p>
                        <div className="bg-slate-50 p-4 rounded-md border border-slate-200">
                            <h4 className="font-semibold text-slate-800 mb-2">حالات الموعد:</h4>
                            <ol className="list-decimal list-inside space-y-1 ml-2 text-sm">
                                <li><strong>مجدول (SCHEDULED)</strong> - حجز مستقبلي لم يتم الدفع أو الوصول بعد.</li>
                                <li><strong>مؤكد (CONFIRMED)</strong> - سجل المريض دخوله أو سدد المبالغ. يظهر للطبيب كحالة نشطة ومستعدة.</li>
                                <li><strong>مكتمل (COMPLETED)</strong> - تم الكشف وانتهت الخدمة الطبية بالكامل وأغلق الطبيب الملف.</li>
                                <li><strong>ملغي (CANCELLED)</strong> - تم الإلغاء، ولا يُحتسب بتاتاً ضمن كشوف الإيرادات أو رواتب الطبيب.</li>
                            </ol>
                        </div>
                        <p className="text-sm mt-4 bg-blue-50 text-blue-800 p-3 rounded border border-blue-200">
                            <strong>ملاحظة:</strong> تعديل الموعد (إضافة خدمات أو خصومات) يُحدّث قيمة الفاتورة تلقائياً لتطابق الخدمات. فقط الاستقبال والمديرون يملكون حق إضافة مواعيد.
                        </p>
                    </div>
                ) : (
                    <div className="space-y-4 text-slate-700 leading-relaxed">
                        <h3 className="text-2xl font-bold text-slate-900 mb-4">Appointments & Booking</h3>
                        <p>
                            The appointment lifecycle tracks a patient's visit from the initial phone call to the final checkout.
                        </p>
                        <div className="bg-slate-50 p-4 rounded-md border border-slate-200">
                            <h4 className="font-semibold text-slate-800 mb-2">Status Lifecycle:</h4>
                            <ol className="list-decimal list-inside space-y-1 ml-2 text-sm">
                                <li><strong>SCHEDULED</strong> - Future booking. Not yet paid or checked in.</li>
                                <li><strong>CONFIRMED</strong> - The patient has arrived and/or paid their required fees. The doctor expects them.</li>
                                <li><strong>COMPLETED</strong> - The medical service has been fully rendered. Doctor has marked the visit closed.</li>
                                <li><strong>CANCELLED</strong> - The visit was aborted. Cancelled appointments do not count towards revenue or doctor salaries.</li>
                            </ol>
                        </div>
                        <p className="text-sm mt-4 bg-blue-50 text-blue-800 p-3 rounded border border-blue-200">
                            <strong>Note:</strong> Editing an appointment (e.g., adding more services) updates its associated invoice automatically. Only Receptionists and Admins can book new appointments.
                        </p>
                    </div>
                );
            case 'billing':
                return isRtl ? (
                    <div className="space-y-4 text-slate-700 leading-relaxed font-arabic">
                        <h3 className="text-2xl font-bold text-slate-900 mb-4">الفواتير والتقسيط (المدفوعات الجزئية)</h3>
                        <p>تتم إدارة الشؤون المالية حصراً عبر عنصرين: <strong>الفواتير</strong> و <strong>إيصالات الدفع</strong>.</p>
                        <ul className="list-disc list-inside space-y-2 ml-4">
                            <li><strong>الفواتير:</strong> بمجرد الحجز، تنشأ الفاتورة. يمثل إجمالي الفاتورة المجموع الكلي لجميع الخدمات.</li>
                            <li><strong>إيصالات الدفع:</strong> بمجرد استلام مبالغ نقدية أو بنكية، يُنشئ النظام إيصالاً يوثق المبلغ المستلم.</li>
                            <li><strong>الدفع الجزئي (الأقساط):</strong> لا يلزم دفع كامل الفاتورة فوراً. المبالغ تُدفع تدريجياً وتقلل من قيمة "المتبقي". تبقى حالة الفاتورة جزئية (PARTIAL) حتى يتم السداد لتبلغ حالة مدفوعة (PAID).</li>
                            <li><strong>تتبع الخزينة:</strong> يسجل النظام الحساب الذي قام بتحصيل الإيصال، مما يسهل تسوية وتسليم النقدية بين ورديات الاستقبال ومحاسبتهم بدقة.</li>
                        </ul>
                    </div>
                ) : (
                    <div className="space-y-4 text-slate-700 leading-relaxed">
                        <h3 className="text-2xl font-bold text-slate-900 mb-4">Billing & Installments</h3>
                        <p>
                            Finances are tracked via <strong>Invoices</strong> and <strong>Payment Receipts</strong>.
                        </p>
                        <ul className="list-disc list-inside space-y-2 ml-4">
                            <li><strong>Invoices:</strong> Automatically generated when an appointment is booked. Its total is the sum of all clinical services tied to the appointment.</li>
                            <li><strong>Payment Receipts:</strong> When a patient hands over cash or pays via card, a Receipt is generated.</li>
                            <li><strong>Partial Payments (Installments):</strong> A patient does not need to pay the full invoice at once. Any payment creates a receipt and reduces the "Remaining Amount" on the invoice. Status changes to <code>PARTIAL</code> until it reaches <code>PAID</code>.</li>
                            <li><strong>Financial Tracking:</strong> The system logs *who* collected the payment (the Receptionist) so you can audit cash drawers at the end of the shift.</li>
                        </ul>
                    </div>
                );
            case 'reports':
                return isRtl ? (
                    <div className="space-y-4 text-slate-700 leading-relaxed font-arabic">
                        <h3 className="text-2xl font-bold text-slate-900 mb-4">التقارير والتحليلات</h3>
                        <p>دُمجت كافّة التقارير في شاشة عرض واحدة تعتمد على علامات التبويب لسهولة الوصول والمقارنة.</p>
                        <div className="grid grid-cols-1 gap-4">
                            <div className="p-4 border border-slate-200 rounded-lg">
                                <h4 className="font-semibold text-slate-800">الملخص (Summary)</h4>
                                <p className="text-sm text-slate-600 mt-1">نظرة سريعة ومركزة على الإيرادات المحققة مقسمة حسب العيادات، لمراقبة السير العملياتي اليومي.</p>
                            </div>
                            <div className="p-4 border border-slate-200 rounded-lg">
                                <h4 className="font-semibold text-slate-800">التفصيلي (Detailed)</h4>
                                <p className="text-sm text-slate-600 mt-1">سجل مكثّف لكل حركة موعد مع خدماتها المفصلة للعيادة المختارة ضمن إطار زمني دقيق للمراجعات العميقة.</p>
                            </div>
                            <div className="p-4 border border-slate-200 rounded-lg">
                                <h4 className="font-semibold text-slate-800">تقرير موظف الاستقبال</h4>
                                <p className="text-sm text-slate-600 mt-1">أساسي لعمليات التسليم بين الورديات. يوضح حجوزات الموظف تحديداً وحصر كل المبالغ والإيصالات التي جمعها.</p>
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="space-y-4 text-slate-700 leading-relaxed">
                        <h3 className="text-2xl font-bold text-slate-900 mb-4">Reports & Analytics</h3>
                        <p>All reports are consolidated into a single interface with multiple tabs.</p>
                        <div className="grid grid-cols-1 gap-4">
                            <div className="p-4 border border-slate-200 rounded-lg">
                                <h4 className="font-semibold text-slate-800">Summary</h4>
                                <p className="text-sm text-slate-600 mt-1">High-level overview of revenue generation broken down by Clinic. Useful for executives tracking daily throughput.</p>
                            </div>
                            <div className="p-4 border border-slate-200 rounded-lg">
                                <h4 className="font-semibold text-slate-800">Detailed</h4>
                                <p className="text-sm text-slate-600 mt-1">Granular log of every single appointment within a selected timeframe for a specific Clinic, tracking exactly what was billed.</p>
                            </div>
                            <div className="p-4 border border-slate-200 rounded-lg">
                                <h4 className="font-semibold text-slate-800">Receptionist Report</h4>
                                <p className="text-sm text-slate-600 mt-1">Used during shift change. Tracks exactly how many bookings a specific receptionist made, and exactly how much money (via receipts) they collected.</p>
                            </div>
                        </div>
                    </div>
                );
            case 'financials':
                return isRtl ? (
                    <div className="space-y-6 text-slate-700 leading-relaxed font-arabic">
                        <h3 className="text-2xl font-bold text-slate-900 mb-4">الحسابات المالية ورواتب الأطباء</h3>
                        <p className="text-lg text-slate-800 mb-2">كيف يُحتسب راتب الطبيب؟</p>
                        <p>رواتب الأطباء ديناميكية تماماً وتُولد في الوقت الفعلي عبر <strong>"إعدادات إيرادات الأطباء"</strong> بحسب كل خدمة. وتعتمد على حالة العيادة كالتالي:</p>

                        <div className="space-y-4">
                            <div className="bg-white border-l-4 border-blue-500 p-4 shadow-sm">
                                <h5 className="font-bold text-slate-900">العيادات العامة</h5>
                                <p className="text-sm mt-1">يُنصّب لكل طبيب إما <strong>مبلغ مالي ثابت Fixed</strong> لقاء إجرائه خدمة معينة، أو <strong>نسبة مئوية Percentage</strong> من قيمتها وتُحتسب متى ما كان الموعد مؤكداً أو مكتملاً.</p>
                            </div>

                            <div className="bg-white border-l-4 border-red-500 p-4 shadow-sm">
                                <h5 className="font-bold text-slate-900">عيادات الطوارئ (Emergency)</h5>
                                <p className="text-sm mt-1"><strong>القاعدة:</strong> يُحتسب الراتب أو العمولات على البنود <strong>الطبية (Medical)</strong> فقط.</p>
                                <p className="text-sm mt-1 text-slate-600">هذا يعني أنه إذا تمت إضافة "مستلزمات" (كإبر أو ضمادات) لفاتورة المريض، فلن يُحسب للطبيب أية نسبة على قيمة المستلزمات (Supplies). تحسب النسبة فقط لرسوم الكشف أو التداخل الطبي.</p>
                            </div>

                            <div className="bg-white border-l-4 border-teal-500 p-4 shadow-sm">
                                <h5 className="font-bold text-slate-900">عيادات طب الأسنان (Dental)</h5>
                                <p className="text-sm mt-1"><strong>القاعدة:</strong> تُحتسب العمولات بـ <strong>النسبة المـدفــــوعة</strong> وليس بإجمالي الفاتورة.</p>
                                <p className="text-sm mt-1 text-slate-600">لأن علاجات تجميل الأسنان مرتفعة الكلفة وتُسدد بالتقسيط المريح، تُربط عمولات أطبائها بما يُحصّل فعلياً، فإذا دفع المريض النصف، أُودع في حساب راتب الطبيب نصف العمولة المستحقة، والباقي عند دفع المريض للباقي.</p>
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="space-y-6 text-slate-700 leading-relaxed">
                        <h3 className="text-2xl font-bold text-slate-900 mb-4">Financial & Salary Calculations</h3>
                        <p className="text-lg text-slate-800 mb-2">How Doctor Salaries are Calculated</p>
                        <p>Doctor compensations are dynamically generated in real-time based on the <strong>Doctor Revenue Settings</strong> established by Administrators.</p>

                        <div className="space-y-4">
                            <div className="bg-white border-l-4 border-blue-500 p-4 shadow-sm">
                                <h5 className="font-bold text-slate-900">Standard Clinics</h5>
                                <p className="text-sm mt-1">Doctors earn either a FIXED amount per service rendered, or a PERCENTAGE of the total service fee. This triggers when the appointment is Confirmed or Completed.</p>
                            </div>

                            <div className="bg-white border-l-4 border-red-500 p-4 shadow-sm">
                                <h5 className="font-bold text-slate-900">Emergency Clinics (طوارئ)</h5>
                                <p className="text-sm mt-1"><strong>Rule:</strong> Salaries are calculated strictly on MEDICAL services.</p>
                                <p className="text-sm mt-1 text-slate-600">If a patient visit includes both a doctor's examination (Medical) and bandages/syringes (Supplies), the doctor's commission ONLY applies to the examination fee. Supplies never contribute to doctor salary here.</p>
                            </div>

                            <div className="bg-white border-l-4 border-teal-500 p-4 shadow-sm">
                                <h5 className="font-bold text-slate-900">Dental Clinics (أسنان)</h5>
                                <p className="text-sm mt-1"><strong>Rule:</strong> Salaries are proportional to the PAID amount.</p>
                                <p className="text-sm mt-1 text-slate-600">Because dental work is often expensive and paid in installments, doctors are paid proportionally. If a $1000 procedure only has $500 paid towards it, the doctor receives exactly 50% of their standard commission. They receive the rest when the patient pays the remainder.</p>
                            </div>
                        </div>
                    </div>
                );
            case 'deductions':
                return isRtl ? (
                    <div className="space-y-4 text-slate-700 leading-relaxed font-arabic">
                        <h3 className="text-2xl font-bold text-slate-900 mb-4">الخصومات والاستقطاعات</h3>
                        <p>يتم التعامل مع الخصومات المالية في النظام عبر مسارين:</p>
                        <ul className="list-disc list-inside space-y-2 ml-4">
                            <li><strong>خصم الجهات الخارجية:</strong> عند ربط مريض بجهة خارجية، يتم تطبيق "نسبة الخصم" (Discount Rate) المحددة في ملف الجهة تلقائياً على كل خدمة. يتحمل المريض الفرق أو يتم ترحيله كمديونية على الجهة.</li>
                            <li><strong>استقطاعات حصة المركز:</strong> يتم استقطاع حصة المستشفى من قيمة الخدمات قبل إيداع المتبقي في حساب إيرادات الطبيب. يتم ذلك آلياً بناءً على إعدادات الإيرادات (مبلغ ثابت أو نسبة).</li>
                            <li><strong>الخصومات اليدوية:</strong> يمكن لموظف الاستقبال (بصلاحيات محددة) تطبيق خصم يدوي عند إنشاء الفاتورة، مما يقلل من صافي قيمة الفاتورة الكلي.</li>
                        </ul>
                    </div>
                ) : (
                    <div className="space-y-4 text-slate-700 leading-relaxed">
                        <h3 className="text-2xl font-bold text-slate-900 mb-4">Discounts & Deductions</h3>
                        <p>Financial deductions in the system are handled through two main paths:</p>
                        <ul className="list-disc list-inside space-y-2 ml-4">
                            <li><strong>External Party Discounts:</strong> When a patient is linked to a corporate or insurance partner, the "Discount Rate" set on that partner's profile is automatically applied to all services.</li>
                            <li><strong>Hospital Share Deductions:</strong> The hospital's share is "deducted" from the service fee before calculating the doctor's commission. This is handled automatically by the Revenue settings.</li>
                            <li><strong>Manual Discounts:</strong> Authorized users can apply manual discounts during the booking process, which reduces the final Invoice total.</li>
                        </ul>
                    </div>
                );
            case 'external':
                return isRtl ? (
                    <div className="space-y-4 text-slate-700 leading-relaxed font-arabic">
                        <h3 className="text-2xl font-bold text-slate-900 mb-4">الجهات الخارجية (الشركات والتأمين)</h3>
                        <p>لتتبع ومحاسبة الشركاء والجهات الضامنة كشركات التأمين الصحي أو الشركات الخاصة.</p>
                        <ul className="list-disc list-inside space-y-2 ml-4">
                            <li><strong>الإنشاء:</strong> يُنشئ النظام ملفات تعريف خاصة بالشركاء، مثل "تأمين التعاونية".</li>
                            <li><strong>ارتباط المرضى:</strong> يربط المريض بالجهة لتكفله جزئياً أو كلياً.</li>
                            <li><strong>الفوترة:</strong> لا يسدد المريض المبالغ الكاملة إنما يتم نقل تكاليفه ومبالغه المتبقية ليُصبح التزاماً مالياً على الجهة الضامنة.</li>
                            <li><strong>التسوية:</strong> يعمل "تقرير الجهة الخارجية" كنظام مُطَالَبَات يُلخص جميع الديون المتبقية المتأخرة المستحقة على الجهة لتتم التسوية.</li>
                        </ul>
                    </div>
                ) : (
                    <div className="space-y-4 text-slate-700 leading-relaxed">
                        <h3 className="text-2xl font-bold text-slate-900 mb-4">External Parties</h3>
                        <p>
                            Used to track billing ledgers for corporate partners, health insurance companies, or third-party sponsors.
                        </p>
                        <ul className="list-disc list-inside space-y-2 ml-4">
                            <li><strong>Setup:</strong> Admin creates an External Party identity in the "External Parties" settings.</li>
                            <li><strong>Linking:</strong> A patient is assigned to this party.</li>
                            <li><strong>Billing:</strong> The patient does not need to pay out of pocket (or only pays a co-pay). The remainder sits on the invoice.</li>
                            <li><strong>Settlement:</strong> The "External Party Report" aggregates all unpaid or partially paid invoices for their linked patients, calculating the exact bulk sum the corporation owes the hospital.</li>
                        </ul>
                    </div>
                );
            case 'settings':
                return isRtl ? (
                    <div className="space-y-4 text-slate-700 leading-relaxed font-arabic">
                        <h3 className="text-2xl font-bold text-slate-900 mb-4">إعدادات النظام العامة</h3>
                        <p>تتم إدارتها عبر مدير النظام لتهيئة القواعد وتأسيس البنية التحتية الصلبة.</p>
                        <ul className="list-disc list-inside space-y-2 ml-4">
                            <li><strong>إدارة العيادات:</strong> تأسيس الأقسام (تنبيه: يجب استخدام مصطلحات دقيقة مثل 'Emergency' أو 'طوارئ' و 'Dental' أو 'أسنان' بالاسم لتشغيل قواعدها المحاسبية العميقة التلقائية).</li>
                            <li><strong>أنواع الخدمات:</strong> تصنيفها طبية كانت (Medical) أم مستلزمات وعتاد (Supply) لتعيين الأسعار والتحكم بعمولات الطوارئ كما ذُكر سلفاً.</li>
                            <li><strong>إعدادات عمولة الأطباء:</strong> حجر الزاوية للمنظومة المالية للطبيب؛ حيث تُحدد النسب والمبالغ الثابتة للطبيب تجاه كل خدمة.</li>
                            <li><strong>بيانات المشفى:</strong> إدخال شعار المستشفى المطبوع وتسميتها التجارية للظهور في واجهة التطبيق وكافة التقارير.</li>
                        </ul>
                    </div>
                ) : (
                    <div className="space-y-4 text-slate-700 leading-relaxed">
                        <h3 className="text-2xl font-bold text-slate-900 mb-4">System Settings</h3>
                        <p>
                            Found under the Administrator panel, settings configure global rules.
                        </p>
                        <ul className="list-disc list-inside space-y-2 ml-4">
                            <li><strong>Clinic Management:</strong> Add or remove physical hospital departments. Must use specific keywords (like "Emergency" or "Dental") to trigger special financial rules!</li>
                            <li><strong>Service Management:</strong> Define Medical vs Supply services, and set base pricing.</li>
                            <li><strong>Doctor Settings:</strong> Map doctors to clinics and set their bespoke commission overrides per service.</li>
                            <li><strong>Hospital Info:</strong> Upload header logs and configure the hospital name used on printed documents.</li>
                        </ul>
                    </div>
                );
            default:
                return null;
        }
    };

    return (
        <div className="max-w-6xl mx-auto">
            <div className="mb-6">
                <h1 className="text-3xl font-bold text-slate-900">{t('manual.title', { defaultValue: 'System User Manual' })}</h1>
                <p className="text-slate-600 mt-2">{t('manual.subtitle', { defaultValue: 'Learn how to use the hospital management system effectively.' })}</p>
            </div>

            <div className="flex flex-col md:flex-row gap-8">
                {/* Navigation Sidebar */}
                <div className="w-full md:w-64 shrink-0">
                    <Card className="sticky top-6">
                        <nav className="p-2 space-y-1">
                            {sections.map((section) => {
                                const Icon = section.icon;
                                const isActive = activeSection === section.id;
                                return (
                                    <button
                                        key={section.id}
                                        onClick={() => setActiveSection(section.id)}
                                        className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-colors ${isActive
                                            ? 'bg-blue-50 text-blue-700'
                                            : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                                            }`}
                                    >
                                        <Icon className={`h-5 w-5 ${isActive ? 'text-blue-600' : 'text-slate-400'}`} />
                                        <span className="flex-1 text-start">{section.title}</span>
                                        {isActive && (
                                            <ChevronRight className={`h-4 w-4 text-blue-600 ${isRtl ? 'rotate-180' : ''}`} />
                                        )}
                                    </button>
                                );
                            })}
                        </nav>
                    </Card>
                </div>

                {/* Content Area */}
                <div className="flex-1">
                    <Card className="min-h-[500px] shadow-sm">
                        <CardContent className="p-8">
                            {renderContent()}
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
}
