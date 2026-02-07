import React, { useState, useEffect } from 'react';
import { Head, useForm } from '@inertiajs/react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import PrimaryButton from '@/Components/PrimaryButton';
import TextInput from '@/Components/TextInput';
import InputLabel from '@/Components/InputLabel';
import InputError from '@/Components/InputError';
import SelectInput from '@/Components/SelectInput';
import TextArea from '@/Components/TextArea';

export default function CustomerRegistration() {
    const { data, setData, post, processing, errors, reset } = useForm({
        first_name: '',
        middle_name: '',
        last_name: '',
        mother_name: '',
        gender: 'male',
        date_of_birth: '',
        phone: '',
        email: '',
        id_type: 'national_id',
        id_number: '',
        address: '',
        occupation: '',
        emergency_contact_name: '',
        emergency_contact_phone: '',
    });

    const [success, setSuccess] = useState('');
    const [error, setError] = useState('');
    const [idTypes, setIdTypes] = useState([]);

    useEffect(() => {
        fetch('/api/id-types')
            .then(res => res.json())
            .then(data => {
                if (data.success) {
                    setIdTypes(data.data);
                }
            })
            .catch(err => console.error('Failed to fetch ID types:', err));
    }, []);

    const handleSubmit = (e) => {
        e.preventDefault();
        setSuccess('');
        setError('');

        post('/api/customers/register', {
            onSuccess: (response) => {
                setSuccess('Customer registered successfully! Awaiting approval.');
                reset();
            },
            onError: (errors) => {
                if (errors.message) {
                    setError(errors.message);
                }
            }
        });
    };

    return (
        <AuthenticatedLayout>
            <Head title="Register Customer" />

            <div className="py-12">
                <div className="max-w-7xl mx-auto sm:px-6 lg:px-8">
                    <div className="bg-white overflow-hidden shadow-sm sm:rounded-lg">
                        <div className="p-6 bg-white border-b border-gray-200">
                            <h2 className="text-2xl font-semibold text-gray-800 mb-6">
                                Register New Customer
                            </h2>

                            {success && (
                                <div className="mb-4 p-4 bg-green-100 border border-green-400 text-green-700 rounded">
                                    {success}
                                </div>
                            )}

                            {error && (
                                <div className="mb-4 p-4 bg-red-100 border border-red-400 text-red-700 rounded">
                                    {error}
                                </div>
                            )}

                            <form onSubmit={handleSubmit} className="space-y-6">
                                {/* Personal Information */}
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                    <div>
                                        <InputLabel htmlFor="first_name" value="First Name *" />
                                        <TextInput
                                            id="first_name"
                                            type="text"
                                            value={data.first_name}
                                            onChange={e => setData('first_name', e.target.value)}
                                            className="mt-1 block w-full"
                                            required
                                        />
                                        <InputError message={errors.first_name} className="mt-2" />
                                    </div>

                                    <div>
                                        <InputLabel htmlFor="middle_name" value="Middle Name" />
                                        <TextInput
                                            id="middle_name"
                                            type="text"
                                            value={data.middle_name}
                                            onChange={e => setData('middle_name', e.target.value)}
                                            className="mt-1 block w-full"
                                        />
                                        <InputError message={errors.middle_name} className="mt-2" />
                                    </div>

                                    <div>
                                        <InputLabel htmlFor="last_name" value="Last Name *" />
                                        <TextInput
                                            id="last_name"
                                            type="text"
                                            value={data.last_name}
                                            onChange={e => setData('last_name', e.target.value)}
                                            className="mt-1 block w-full"
                                            required
                                        />
                                        <InputError message={errors.last_name} className="mt-2" />
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div>
                                        <InputLabel htmlFor="mother_name" value="Mother's Name *" />
                                        <TextInput
                                            id="mother_name"
                                            type="text"
                                            value={data.mother_name}
                                            onChange={e => setData('mother_name', e.target.value)}
                                            className="mt-1 block w-full"
                                            required
                                        />
                                        <InputError message={errors.mother_name} className="mt-2" />
                                    </div>

                                    <div>
                                        <InputLabel htmlFor="gender" value="Gender *" />
                                        <SelectInput
                                            id="gender"
                                            value={data.gender}
                                            onChange={e => setData('gender', e.target.value)}
                                            className="mt-1 block w-full"
                                        >
                                            <option value="male">Male</option>
                                            <option value="female">Female</option>
                                        </SelectInput>
                                        <InputError message={errors.gender} className="mt-2" />
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div>
                                        <InputLabel htmlFor="date_of_birth" value="Date of Birth *" />
                                        <TextInput
                                            id="date_of_birth"
                                            type="date"
                                            value={data.date_of_birth}
                                            onChange={e => setData('date_of_birth', e.target.value)}
                                            className="mt-1 block w-full"
                                            required
                                            max={new Date().toISOString().split('T')[0]}
                                        />
                                        <InputError message={errors.date_of_birth} className="mt-2" />
                                    </div>

                                    <div>
                                        <InputLabel htmlFor="occupation" value="Occupation" />
                                        <TextInput
                                            id="occupation"
                                            type="text"
                                            value={data.occupation}
                                            onChange={e => setData('occupation', e.target.value)}
                                            className="mt-1 block w-full"
                                        />
                                        <InputError message={errors.occupation} className="mt-2" />
                                    </div>
                                </div>

                                {/* Contact Information */}
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div>
                                        <InputLabel htmlFor="phone" value="Phone Number *" />
                                        <TextInput
                                            id="phone"
                                            type="tel"
                                            value={data.phone}
                                            onChange={e => setData('phone', e.target.value)}
                                            className="mt-1 block w-full"
                                            required
                                        />
                                        <InputError message={errors.phone} className="mt-2" />
                                    </div>

                                    <div>
                                        <InputLabel htmlFor="email" value="Email Address" />
                                        <TextInput
                                            id="email"
                                            type="email"
                                            value={data.email}
                                            onChange={e => setData('email', e.target.value)}
                                            className="mt-1 block w-full"
                                        />
                                        <InputError message={errors.email} className="mt-2" />
                                    </div>
                                </div>

                                {/* Identification */}
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div>
                                        <InputLabel htmlFor="id_type" value="ID Type *" />
                                        <SelectInput
                                            id="id_type"
                                            value={data.id_type}
                                            onChange={e => setData('id_type', e.target.value)}
                                            className="mt-1 block w-full"
                                        >
                                            {idTypes.map(type => (
                                                <option key={type.value} value={type.value}>
                                                    {type.label}
                                                </option>
                                            ))}
                                        </SelectInput>
                                        <InputError message={errors.id_type} className="mt-2" />
                                    </div>

                                    <div>
                                        <InputLabel htmlFor="id_number" value="ID Number *" />
                                        <TextInput
                                            id="id_number"
                                            type="text"
                                            value={data.id_number}
                                            onChange={e => setData('id_number', e.target.value)}
                                            className="mt-1 block w-full"
                                            required
                                        />
                                        <InputError message={errors.id_number} className="mt-2" />
                                    </div>
                                </div>

                                {/* Address */}
                                <div>
                                    <InputLabel htmlFor="address" value="Full Address *" />
                                    <TextArea
                                        id="address"
                                        value={data.address}
                                        onChange={e => setData('address', e.target.value)}
                                        className="mt-1 block w-full"
                                        rows="3"
                                        required
                                    />
                                    <InputError message={errors.address} className="mt-2" />
                                </div>

                                {/* Emergency Contact */}
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div>
                                        <InputLabel htmlFor="emergency_contact_name" value="Emergency Contact Name" />
                                        <TextInput
                                            id="emergency_contact_name"
                                            type="text"
                                            value={data.emergency_contact_name}
                                            onChange={e => setData('emergency_contact_name', e.target.value)}
                                            className="mt-1 block w-full"
                                        />
                                        <InputError message={errors.emergency_contact_name} className="mt-2" />
                                    </div>

                                    <div>
                                        <InputLabel htmlFor="emergency_contact_phone" value="Emergency Contact Phone" />
                                        <TextInput
                                            id="emergency_contact_phone"
                                            type="tel"
                                            value={data.emergency_contact_phone}
                                            onChange={e => setData('emergency_contact_phone', e.target.value)}
                                            className="mt-1 block w-full"
                                        />
                                        <InputError message={errors.emergency_contact_phone} className="mt-2" />
                                    </div>
                                </div>

                                <div className="flex items-center justify-end mt-6">
                                    <PrimaryButton className="ml-4" disabled={processing}>
                                        {processing ? 'Registering...' : 'Register Customer'}
                                    </PrimaryButton>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}