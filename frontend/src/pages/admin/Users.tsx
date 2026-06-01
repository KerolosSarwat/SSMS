import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import userService from '@/services/userService';
import type { User } from '@/services/userService';
import { useAuth } from '@/contexts/AuthContext';
import { Plus, Pencil, Trash2, UsersIcon, Shield } from 'lucide-react';
import PermissionManager from '@/components/admin/PermissionManager';

export default function UsersPage() {
    const [users, setUsers] = useState<User[]>([]);
    const [showForm, setShowForm] = useState(false);
    const [editingUser, setEditingUser] = useState<User | null>(null);
    const { user: currentUser } = useAuth();
    const [isLoading, setIsLoading] = useState(true);

    const [formData, setFormData] = useState({
        username: '',
        password: '',
        role: 'RECEPTIONIST'
    });
    const [permissionUser, setPermissionUser] = useState<User | null>(null);

    const isManageable = currentUser?.role === 'ADMINISTRATOR' || currentUser?.role === 'MANAGER';

    const loadUsers = async () => {
        try {
            setIsLoading(true);
            const data = await userService.getAllUsers();
            setUsers(data);
        } catch (error) {
            console.error('Failed to load users:', error);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        loadUsers();
    }, []);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            if (editingUser) {
                const data: any = { username: formData.username, role: formData.role };
                if (formData.password) data.password = formData.password;
                await userService.updateUser(editingUser.id, data);
            } else {
                await userService.createUser({
                    username: formData.username,
                    password: formData.password,
                    role: formData.role
                });
            }
            setShowForm(false);
            setEditingUser(null);
            setFormData({ username: '', password: '', role: 'RECEPTIONIST' });
            loadUsers();
        } catch (error: any) {
            alert(error.response?.data?.error || 'Error saving user');
        }
    };

    const handleEdit = (user: User) => {
        setEditingUser(user);
        setFormData({ username: user.username, password: '', role: user.role });
        setShowForm(true);
    };

    const handleDelete = async (user: User) => {
        if (!confirm('Are you sure you want to delete this user?')) return;
        try {
            await userService.deleteUser(user.id);
            loadUsers();
        } catch (error: any) {
            alert(error.response?.data?.error || 'Error deleting user');
        }
    };

    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900 mb-2">Users Configuration</h1>
                    <p className="text-slate-600">Manage system users, roles, and permissions.</p>
                </div>
                {isManageable && (
                    <Button onClick={() => {
                        setEditingUser(null);
                        setFormData({ username: '', password: '', role: 'RECEPTIONIST' });
                        setShowForm(true);
                    }} className="bg-blue-600 hover:bg-blue-700">
                        <Plus className="h-4 w-4 mr-2" />
                        Add User
                    </Button>
                )}
            </div>

            {showForm && isManageable && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
                    <div className="bg-white p-6 rounded-lg w-full max-w-md">
                        <h2 className="text-xl font-bold mb-4">
                            {editingUser ? 'Edit User' : 'Add New User'}
                        </h2>
                        <form onSubmit={handleSubmit}>
                            <div className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Username</label>
                                    <input
                                        type="text"
                                        required
                                        value={formData.username}
                                        onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                                        className="w-full px-3 py-2 border rounded-md"
                                        placeholder="Username"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">
                                        Password {editingUser && '(Leave blank to keep same)'}
                                    </label>
                                    <input
                                        type="password"
                                        required={!editingUser}
                                        value={formData.password}
                                        onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                        className="w-full px-3 py-2 border rounded-md"
                                        placeholder="Password"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Role</label>
                                    <select
                                        required
                                        value={formData.role}
                                        onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                                        className="w-full px-3 py-2 border rounded-md"
                                    >
                                        <option value="RECEPTIONIST">Receptionist</option>
                                        <option value="ACCOUNTANT">Accountant</option>
                                        <option value="ADMINISTRATOR">Administrator</option>
                                        <option value="REVIEWER">Reviewer</option>
                                        <option value="MANAGER">Manager</option>
                                    </select>
                                </div>
                            </div>
                            <div className="flex justify-end gap-2 mt-6">
                                <Button type="button" variant="outline" onClick={() => setShowForm(false)}>Cancel</Button>
                                <Button type="submit" className="bg-blue-600 hover:bg-blue-700">Save</Button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {users.map((u) => (
                    <div key={u.id} className="bg-white p-4 rounded-lg shadow border border-slate-200">
                        <div className="flex justify-between items-start mb-2">
                            <div className="flex items-center gap-3">
                                <div className="h-10 w-10 bg-indigo-100 rounded-full flex items-center justify-center">
                                    <UsersIcon className="h-5 w-5 text-indigo-600" />
                                </div>
                                <div>
                                    <h3 className="font-semibold text-slate-900">{u.username}</h3>
                                    <p className="text-sm text-slate-500">{u.role}</p>
                                </div>
                            </div>
                            {isManageable && (
                                <div className="flex gap-2">
                                    <Button 
                                        variant="ghost" 
                                        size="sm" 
                                        onClick={() => setPermissionUser(u)}
                                        title="Manage Permissions"
                                    >
                                        <Shield className="h-4 w-4 text-slate-400 hover:text-green-600" />
                                    </Button>
                                    <Button variant="ghost" size="sm" onClick={() => handleEdit(u)}>
                                        <Pencil className="h-4 w-4 text-slate-400 hover:text-blue-600" />
                                    </Button>
                                    <Button variant="ghost" size="sm" onClick={() => handleDelete(u)}>
                                        <Trash2 className="h-4 w-4 text-slate-400 hover:text-red-600" />
                                    </Button>
                                </div>
                            )}
                        </div>
                        <div className="text-sm text-slate-500 mt-2 bg-slate-50 p-2 rounded">
                            Created: {new Date(u.createdAt).toLocaleDateString()}
                        </div>
                    </div>
                ))}
            </div>

            {/* Permission Modal */}
            {permissionUser && (
                <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-[60] backdrop-blur-sm p-4">
                    <PermissionManager 
                        userId={permissionUser.id} 
                        username={permissionUser.username} 
                        onClose={() => setPermissionUser(null)} 
                    />
                </div>
            )}
            {users.length === 0 && !isLoading && (
                <div className="text-center py-10 text-slate-500">
                    No users found.
                </div>
            )}
        </div>
    );
}
