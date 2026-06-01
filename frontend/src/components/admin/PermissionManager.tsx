import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import userService from '@/services/userService';
import { Shield, Save, X, Loader2, Check } from 'lucide-react';
import { toast } from 'sonner';

interface Permission {
    component: string;
    canView: boolean;
    canAdd: boolean;
    canEdit: boolean;
    canDelete: boolean;
}

interface PermissionManagerProps {
    userId: number;
    username: string;
    onClose: () => void;
}

export default function PermissionManager({ userId, username, onClose }: PermissionManagerProps) {
    const [permissions, setPermissions] = useState<Permission[]>([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        const fetchData = async () => {
            try {
                setLoading(true);
                const [allComponents, userPerms] = await Promise.all([
                    userService.getComponents(),
                    userService.getUserPermissions(userId)
                ]);

                // Merge all components with existing user permissions
                const mergedPerms = allComponents.map((comp: string) => {
                    const existing = userPerms.find((p: any) => p.component === comp);
                    return existing || {
                        component: comp,
                        canView: false,
                        canAdd: false,
                        canEdit: false,
                        canDelete: false
                    };
                });
                
                setPermissions(mergedPerms);
            } catch (error) {
                console.error('Failed to load permissions:', error);
                toast.error('Failed to load permissions');
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [userId]);

    const handleToggle = (component: string, field: keyof Omit<Permission, 'component'>) => {
        setPermissions(prev => prev.map(p => 
            p.component === component ? { ...p, [field]: !p[field] } : p
        ));
    };

    const handleSave = async () => {
        try {
            setSaving(true);
            await userService.updateUserPermissions(userId, permissions);
            toast.success('Permissions updated successfully');
            onClose();
        } catch (error) {
            console.error('Failed to save permissions:', error);
            toast.error('Failed to save permissions');
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center p-12 bg-white rounded-lg">
                <Loader2 className="h-8 w-8 animate-spin text-blue-600 mb-4" />
                <p className="text-slate-500 animate-pulse">Loading permissions...</p>
            </div>
        );
    }

    return (
        <div className="flex flex-col h-[80vh] max-h-[800px] w-full max-w-4xl bg-white rounded-xl shadow-2xl overflow-hidden">
            <div className="flex justify-between items-center p-6 border-b bg-slate-50">
                <div>
                    <h2 className="text-2xl font-bold flex items-center gap-3 text-slate-800">
                        <div className="p-2 bg-blue-100 rounded-lg">
                            <Shield className="h-6 w-6 text-blue-600" />
                        </div>
                        Permissions: <span className="text-blue-600">{username}</span>
                    </h2>
                    <p className="text-sm text-slate-500 mt-1">Fine-tune system access levels for this user.</p>
                </div>
                <Button variant="ghost" size="icon" onClick={onClose} className="rounded-full hover:bg-slate-200">
                    <X className="h-5 w-5" />
                </Button>
            </div>

            <div className="flex-1 overflow-auto bg-white">
                <table className="w-full border-collapse">
                    <thead className="sticky top-0 bg-white border-b shadow-sm z-10">
                        <tr>
                            <th className="text-left py-4 px-6 font-semibold text-slate-600 text-sm uppercase tracking-wider">Component</th>
                            <th className="text-center py-4 px-2 font-semibold text-slate-600 text-sm uppercase tracking-wider">View</th>
                            <th className="text-center py-4 px-2 font-semibold text-slate-600 text-sm uppercase tracking-wider">Add</th>
                            <th className="text-center py-4 px-2 font-semibold text-slate-600 text-sm uppercase tracking-wider">Edit</th>
                            <th className="text-center py-4 px-2 font-semibold text-slate-600 text-sm uppercase tracking-wider text-red-500">Delete</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {permissions.map((p) => (
                            <tr key={p.component} className="hover:bg-blue-50/30 transition-colors group">
                                <td className="py-4 px-6 text-sm font-semibold text-slate-700">
                                    {p.component.replace(/_/g, ' ')}
                                </td>
                                <td className="py-4 px-2 text-center">
                                    <PermissionCheckbox 
                                        checked={p.canView} 
                                        onChange={() => handleToggle(p.component, 'canView')} 
                                    />
                                </td>
                                <td className="py-4 px-2 text-center">
                                    <PermissionCheckbox 
                                        checked={p.canAdd} 
                                        onChange={() => handleToggle(p.component, 'canAdd')} 
                                    />
                                </td>
                                <td className="py-4 px-2 text-center">
                                    <PermissionCheckbox 
                                        checked={p.canEdit} 
                                        onChange={() => handleToggle(p.component, 'canEdit')} 
                                    />
                                </td>
                                <td className="py-4 px-2 text-center">
                                    <PermissionCheckbox 
                                        checked={p.canDelete} 
                                        activeColor="bg-red-500"
                                        onChange={() => handleToggle(p.component, 'canDelete')} 
                                    />
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            <div className="p-6 border-t flex justify-end gap-3 bg-slate-50">
                <Button variant="outline" onClick={onClose} disabled={saving} className="px-6">Cancel</Button>
                <Button onClick={handleSave} disabled={saving} className="bg-blue-600 hover:bg-blue-700 px-8 shadow-lg shadow-blue-200">
                    {saving ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Save className="h-4 w-4 mr-2" />}
                    Save Access Rules
                </Button>
            </div>
        </div>
    );
}

function PermissionCheckbox({ checked, onChange, activeColor = 'bg-blue-600' }: { checked: boolean, onChange: () => void, activeColor?: string }) {
    return (
        <button
            type="button"
            onClick={onChange}
            className={`h-7 w-7 rounded-lg flex items-center justify-center transition-all border-2 mx-auto ${
                checked 
                ? `${activeColor} border-transparent text-white shadow-md scale-110` 
                : 'bg-white border-slate-200 text-transparent hover:border-blue-400 group-hover:border-slate-300'
            }`}
        >
            <Check className="h-4 w-4" strokeWidth={4} />
        </button>
    );
}
