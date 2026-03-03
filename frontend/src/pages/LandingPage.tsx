import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Stethoscope, Calendar, ShieldCheck, User } from 'lucide-react';

export default function LandingPage() {
    return (
        <div className="min-h-screen bg-white">
            {/* Navigation */}
            <nav className="flex items-center justify-between px-8 py-4 border-b">
                <div className="flex items-center gap-2">
                    <Stethoscope className="h-8 w-8 text-blue-600" />
                    <span className="text-xl font-bold text-slate-900">SSHospital</span>
                </div>
                <div className="flex items-center gap-4">
                    <Link to="/portal">
                        <Button variant="ghost">Patient Portal</Button>
                    </Link>
                    <Link to="/login">
                        <Button>Staff Login</Button>
                    </Link>
                </div>
            </nav>

            {/* Hero Section */}
            <section className="py-20 px-8 flex flex-col items-center text-center bg-blue-50/50">
                <h1 className="text-5xl font-extrabold text-slate-900 mb-6 max-w-3xl">
                    Advanced Healthcare Management for the Future
                </h1>
                <p className="text-xl text-slate-600 mb-8 max-w-2xl">
                    Experience seamless appointment booking, real-time doctor availability, and comprehensive care management.
                </p>
                <div className="flex gap-4">
                    <Link to="/portal">
                        <Button size="lg" className="bg-blue-600 hover:bg-blue-700 h-12 px-8 text-lg">
                            Book Appointment
                        </Button>
                    </Link>
                    <Button size="lg" variant="outline" className="h-12 px-8 text-lg">
                        View Services
                    </Button>
                </div>
            </section>

            {/* Features Grid */}
            <section className="py-20 px-8 max-w-7xl mx-auto">
                <div className="grid md:grid-cols-3 gap-8">
                    <div className="p-6 bg-white rounded-xl shadow-sm border hover:shadow-md transition-all">
                        <div className="h-12 w-12 bg-blue-100 rounded-lg flex items-center justify-center mb-4">
                            <Calendar className="h-6 w-6 text-blue-600" />
                        </div>
                        <h3 className="text-xl font-bold mb-2">Easy Scheduling</h3>
                        <p className="text-slate-600">
                            Find your preferred doctor and book a time slot that works for you in less than a minute.
                        </p>
                    </div>
                    <div className="p-6 bg-white rounded-xl shadow-sm border hover:shadow-md transition-all">
                        <div className="h-12 w-12 bg-green-100 rounded-lg flex items-center justify-center mb-4">
                            <User className="h-6 w-6 text-green-600" />
                        </div>
                        <h3 className="text-xl font-bold mb-2">Top Specialists</h3>
                        <p className="text-slate-600">
                            Access a registry of world-class doctors and specialists across various medical departments.
                        </p>
                    </div>
                    <div className="p-6 bg-white rounded-xl shadow-sm border hover:shadow-md transition-all">
                        <div className="h-12 w-12 bg-purple-100 rounded-lg flex items-center justify-center mb-4">
                            <ShieldCheck className="h-6 w-6 text-purple-600" />
                        </div>
                        <h3 className="text-xl font-bold mb-2">Secure Portal</h3>
                        <p className="text-slate-600">
                            Your medical records and personal information are protected with enterprise-grade security.
                        </p>
                    </div>
                </div>
            </section>
        </div>
    );
}
