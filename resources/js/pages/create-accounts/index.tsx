import { useForm, usePage } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import { useState, useEffect } from 'react';
import { CheckCircle, Camera, PenTool, FileText, User, MapPin, Landmark } from 'lucide-react';

export default function CreateAccount({ accountTypes }: { accountTypes: any[] }) {
    const { flash } = usePage().props as any;
    const [showModal, setShowModal] = useState(false);

    const { data, setData, post, processing, errors, reset } = useForm({
        full_name: '', id_number: '', email: '', phone_number: '', date_of_birth: '',
        address: '', city: '', country: 'Ethiopia', postal_code: '',
        image_path: null as File | null,
        signature_path: null as File | null,
        id_image_path: null as File | null,
        account_type_id: '', initial_deposit: '',
    });

    useEffect(() => {
        if (flash?.success) setShowModal(true);
    }, [flash]);

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        post('/create-accounts', {
            forceFormData: true, // Crucial for files
            onSuccess: () => reset(),
        });
    };

    return (
        <AppLayout>
            <div className="max-w-5xl mx-auto p-6 pb-20">
                <form onSubmit={submit} className="space-y-6">
                    {/* Header */}
                    <div className="flex items-center justify-between bg-white p-6 rounded-xl border shadow-sm">
                        <div>
                            <h1 className="text-2xl font-bold text-gray-900">Open New Account</h1>
                            <p className="text-sm text-gray-500">Register a new customer and generate their bank account.</p>
                        </div>
                        <button type="submit" disabled={processing} className="px-6 py-2 bg-indigo-600 text-white rounded-lg font-semibold hover:bg-indigo-700 disabled:opacity-50">
                            {processing ? 'Processing...' : 'Save Account'}
                        </button>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        {/* Column 1 & 2: Forms */}
                        <div className="lg:col-span-2 space-y-6">
                            {/* Personal Details */}
                            <div className="bg-white p-6 rounded-xl border shadow-sm">
                                <div className="flex items-center gap-2 mb-4 text-indigo-600 font-bold uppercase text-xs tracking-wider">
                                    <User size={16} /> Personal Details
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="md:col-span-2">
                                        <label className="block text-sm font-medium text-gray-700">Full Name</label>
                                        <input type="text" value={data.full_name} onChange={e => setData('full_name', e.target.value)} className="mt-1 w-full border rounded-lg p-2 focus:ring-2 focus:ring-indigo-500 outline-none" placeholder="John Doe" />
                                        {errors.full_name && <p className="text-red-500 text-xs mt-1">{errors.full_name}</p>}
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700">ID Number</label>
                                        <input type="text" value={data.id_number} onChange={e => setData('id_number', e.target.value)} className="mt-1 w-full border rounded-lg p-2 focus:ring-2 focus:ring-indigo-500 outline-none" />
                                        {errors.id_number && <p className="text-red-500 text-xs mt-1">{errors.id_number}</p>}
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700">Email</label>
                                        <input type="email" value={data.email} onChange={e => setData('email', e.target.value)} className="mt-1 w-full border rounded-lg p-2 focus:ring-2 focus:ring-indigo-500 outline-none" />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700">Phone</label>
                                        <input type="text" value={data.phone_number} onChange={e => setData('phone_number', e.target.value)} className="mt-1 w-full border rounded-lg p-2 focus:ring-2 focus:ring-indigo-500 outline-none" />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700">DOB</label>
                                        <input type="date" value={data.date_of_birth} onChange={e => setData('date_of_birth', e.target.value)} className="mt-1 w-full border rounded-lg p-2 focus:ring-2 focus:ring-indigo-500 outline-none" />
                                    </div>
                                </div>
                            </div>

                            {/* Address */}
                            <div className="bg-white p-6 rounded-xl border shadow-sm">
                                <div className="flex items-center gap-2 mb-4 text-indigo-600 font-bold uppercase text-xs tracking-wider">
                                    <MapPin size={16} /> Address Information
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="md:col-span-2">
                                        <label className="block text-sm font-medium text-gray-700">Street Address</label>
                                        <input type="text" value={data.address} onChange={e => setData('address', e.target.value)} className="mt-1 w-full border rounded-lg p-2 focus:ring-2 focus:ring-indigo-500 outline-none" />
                                    </div>
                                    <input type="text" placeholder="City" value={data.city} onChange={e => setData('city', e.target.value)} className="w-full border rounded-lg p-2 focus:ring-2 focus:ring-indigo-500 outline-none" />
                                    <input type="text" placeholder="Postal Code" value={data.postal_code} onChange={e => setData('postal_code', e.target.value)} className="w-full border rounded-lg p-2 focus:ring-2 focus:ring-indigo-500 outline-none" />
                                </div>
                            </div>
                        </div>

                        {/* Column 3: Files & Account */}
                        <div className="space-y-6">
                            <div className="bg-white p-6 rounded-xl border shadow-sm">
                                <div className="flex items-center gap-2 mb-4 text-indigo-600 font-bold uppercase text-xs tracking-wider">
                                    <Landmark size={16} /> Account Setup
                                </div>
                                <label className="block text-sm font-medium text-gray-700">Account Type</label>
                                <select value={data.account_type_id} onChange={e => setData('account_type_id', e.target.value)} className="mt-1 w-full border rounded-lg p-2 mb-4">
                                    <option value="">Choose Type</option>
                                    {accountTypes.map(t => <option key={t.id} value={t.id}>{t.type_name}</option>)}
                                </select>
                                <label className="block text-sm font-medium text-gray-700">Initial Deposit</label>
                                <input type="number" value={data.initial_deposit} onChange={e => setData('initial_deposit', e.target.value)} className="mt-1 w-full border rounded-lg p-2" />
                            </div>

                            <div className="bg-white p-6 rounded-xl border shadow-sm space-y-4">
                                <div className="text-indigo-600 font-bold uppercase text-xs tracking-wider">Documents</div>
                                
                                <label className="flex items-center gap-3 p-3 border-2 border-dashed rounded-lg cursor-pointer hover:bg-gray-50 transition">
                                    <Camera size={20} className="text-gray-400" />
                                    <div className="text-xs">
                                        <span className="block font-bold">Profile Photo</span>
                                        <span className="text-gray-500">{data.image_path ? 'Selected' : 'Click to upload'}</span>
                                    </div>
                                    <input type="file" className="hidden" onChange={e => setData('image_path', e.target.files ? e.target.files[0] : null)} />
                                </label>

                                <label className="flex items-center gap-3 p-3 border-2 border-dashed rounded-lg cursor-pointer hover:bg-gray-50 transition">
                                    <PenTool size={20} className="text-gray-400" />
                                    <div className="text-xs">
                                        <span className="block font-bold">Signature</span>
                                        <span className="text-gray-500">{data.signature_path ? 'Selected' : 'Click to upload'}</span>
                                    </div>
                                    <input type="file" className="hidden" onChange={e => setData('signature_path', e.target.files ? e.target.files[0] : null)} />
                                </label>

                                <label className="flex items-center gap-3 p-3 border-2 border-dashed rounded-lg cursor-pointer hover:bg-gray-50 transition">
                                    <FileText size={20} className="text-gray-400" />
                                    <div className="text-xs">
                                        <span className="block font-bold">ID Card Scan</span>
                                        <span className="text-gray-500">{data.id_image_path ? 'Selected' : 'Click to upload'}</span>
                                    </div>
                                    <input type="file" className="hidden" onChange={e => setData('id_image_path', e.target.files ? e.target.files[0] : null)} />
                                </label>
                            </div>
                        </div>
                    </div>
                </form>
            </div>

            {/* Modal */}
            {showModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-300">
                    <div className="bg-white rounded-2xl p-8 max-w-sm w-full text-center shadow-2xl">
                        <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
                        <h2 className="text-2xl font-bold text-gray-900">Success!</h2>
                        <p className="text-gray-500 mt-2">{flash.success}</p>
                        <button onClick={() => setShowModal(false)} className="mt-6 w-full py-3 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700 transition">
                            Continue
                        </button>
                    </div>
                </div>
            )}
        </AppLayout>
    );
}