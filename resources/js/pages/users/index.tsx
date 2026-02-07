import { useForm, router } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import { useState } from 'react';

export default function UserIndex({ users }: { users: any[] }) {
    const [editId, setEditId] = useState<number|null>(null);

    const { data, setData, post, put, processing, errors, reset } = useForm({
        name: '',
        email: '',
        password: '', // Only used for Create
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        if (editId) {
            put(`/users/${editId}`, {
                onSuccess: () => { setEditId(null); reset(); }
            });
        } else {
            post('/users', { onSuccess: () => reset() });
        }
    };

    const handleEdit = (user: any) => {
        setEditId(user.id);
        setData({ name: user.name, email: user.email, password: '' });
    };

    const handleDelete = (id: number) => {
        if (confirm('Are you sure you want to delete this user?')) {
            router.delete(`/users/${id}`);
        }
    };

    return (
        <AppLayout>
            <div className="p-6">
                <h1 className="text-2xl font-bold mb-4">User Management</h1>

                {/* Create/Edit Form */}
                <form onSubmit={submit} className="mb-8 space-y-4 max-w-md bg-white p-4 rounded shadow">
                    <h2 className="font-bold">{editId ? 'Edit User' : 'Add New User'}</h2>
                    <div>
                        <input 
                            type="text" value={data.name} placeholder="Name" className="border p-2 w-full"
                            onChange={e => setData('name', e.target.value)} 
                        />
                        {errors.name && <div className="text-red-500 text-sm">{errors.name}</div>}
                    </div>
                    <div>
                        <input 
                            type="email" value={data.email} placeholder="Email" className="border p-2 w-full"
                            onChange={e => setData('email', e.target.value)} 
                        />
                        {errors.email && <div className="text-red-500 text-sm">{errors.email}</div>}
                    </div>
                    {!editId && (
                        <div>
                            <input 
                                type="password" value={data.password} placeholder="Password" className="border p-2 w-full"
                                onChange={e => setData('password', e.target.value)} 
                            />
                            {errors.password && <div className="text-red-500 text-sm">{errors.password}</div>}
                        </div>
                    )}
                    <div className="flex gap-2">
                        <button type="submit" disabled={processing} className="bg-blue-500 text-white px-4 py-2 rounded">
                            {editId ? 'Update' : 'Create'}
                        </button>
                        {editId && (
                            <button type="button" onClick={() => { setEditId(null); reset(); }} className="bg-gray-500 text-white px-4 py-2 rounded">
                                Cancel
                            </button>
                        )}
                    </div>
                </form>

                {/* Users Table */}
                <table className="w-full border-collapse border bg-white">
                    <thead>
                        <tr className="bg-gray-100">
                            <th className="border p-2 text-left">Name</th>
                            <th className="border p-2 text-left">Email</th>
                            <th className="border p-2 text-left">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {users.map(user => (
                            <tr key={user.id}>
                                <td className="border p-2">{user.name}</td>
                                <td className="border p-2">{user.email}</td>
                                <td className="border p-2 space-x-4">
                                    <button onClick={() => handleEdit(user)} className="text-blue-600 hover:underline">Edit</button>
                                    <button onClick={() => handleDelete(user.id)} className="text-red-500 hover:underline">Delete</button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </AppLayout>
    );
}