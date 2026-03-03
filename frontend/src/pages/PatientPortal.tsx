import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Search, MapPin, Calendar as CalendarIcon } from 'lucide-react';

export default function PatientPortal() {
    const [searchQuery, setSearchQuery] = useState('');

    return (
        <div className="min-h-screen bg-slate-50">
            <header className="bg-white border-b px-8 py-4 flex items-center justify-between">
                <h1 className="text-xl font-bold text-blue-600">SSHospital Portal</h1>
                <Button variant="outline">Patient Login</Button>
            </header>

            <main className="max-w-6xl mx-auto p-8">
                <section className="mb-12 text-center">
                    <h2 className="text-3xl font-bold text-slate-900 mb-4">Find a Doctor</h2>
                    <div className="flex max-w-2xl mx-auto gap-2">
                        <div className="relative flex-1">
                            <Search className="absolute left-3 top-3 h-5 w-5 text-slate-400" />
                            <Input
                                className="pl-10 h-11"
                                placeholder="Search by name, specialty, or clinic..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                            />
                        </div>
                        <Button className="h-11 px-8">Search</Button>
                    </div>
                </section>

                <div className="grid md:grid-cols-3 gap-6">
                    {/* Mock Results */}
                    {[1, 2, 3].map((i) => (
                        <Card key={i} className="hover:shadow-lg transition-shadow cursor-pointer">
                            <CardHeader className="flex flex-row items-center gap-4">
                                <div className="h-12 w-12 rounded-full bg-slate-200 flex items-center justify-center text-lg font-bold">
                                    Dr
                                </div>
                                <div>
                                    <CardTitle className="text-lg">Dr. Sarah Johnson</CardTitle>
                                    <p className="text-sm text-slate-500">Cardiologist</p>
                                </div>
                            </CardHeader>
                            <CardContent>
                                <div className="flex items-center gap-2 text-sm text-slate-600 mb-2">
                                    <MapPin className="h-4 w-4" />
                                    <span>Main Heart Clinic</span>
                                </div>
                                <div className="flex items-center gap-2 text-sm text-green-600 font-medium mb-4">
                                    <CalendarIcon className="h-4 w-4" />
                                    <span>Available Today, 2:00 PM</span>
                                </div>
                                <Button className="w-full" variant="secondary">Book Now</Button>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            </main>
        </div>
    );
}
