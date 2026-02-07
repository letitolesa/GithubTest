import React, { useState, useEffect } from 'react';
import { Head, useForm } from '@inertiajs/react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import PrimaryButton from '@/Components/PrimaryButton';
import TextInput from '@/Components/TextInput';
import InputLabel from '@/Components/InputLabel';
import InputError from '@/Components/InputError';
import SelectInput from '@/Components/SelectInput';
import Modal from '@/Components/Modal';

export default function CreateAccount() {
    const { data, setData, post, processing, errors, reset } = useForm({
        customer_id: '',
        account_type_id: '',
        initial_deposit: '',
    });

    const [customers, setCustomers] = useState([]);
    const [accountTypes, setAccountTypes] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedCustomer, setSelectedCustomer] = useState(null);
    const [showCustomerModal, setShowCustomerModal] = useState(false);
    const [success, setSuccess] = useState('');
    const [error, setError] = useState('');
    const [selectedAccountType, setSelectedAccountType] = useState(null);

    // Fetch customers
    useEffect(() => {
        const fetchCustomers = async () => {
            try {
                const response = await fetch('/api/customers?status=active&per_page=50');
                const data = await response.json();
                if (data.success) {
                    setCustomers(data.data.data);
                }
            } catch (err) {
                console.error('Failed to fetch customers:', err);
            }
        };

        fetchCustomers();
    }, []);

    // Fetch account types
    useEffect(() => {
        const fetchAccountTypes = async () => {
            try {
                const response = await fetch('/api/account-types');
                const data = await response.json();
                if (data.success) {
                    setAccountTypes(data.data);
                }
            } catch (err) {
                console.error('Failed to fetch account types:', err);
            }
        };

        fetchAccountTypes();
    }, []);

    // Handle account type selection
    useEffect(() => {
        if (data.account_type_id) {
            const type = accountTypes.find(t => t.id == data.account_type_id);
            setSelectedAccountType(type);
            if (type && type.minimum_balance > 0 && !data.initial_deposit) {
                setData('initial_deposit', type.minimum_balance);
            }
        }
    }, [data.account_type_id]);

    const filteredCustomers = customers.filter(customer =>
        customer.customer_code.toLowerCase().includes(searchTerm.toLowerCase()) ||
        customer.first_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        customer.last_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        customer.phone.includes(searchTerm)
    );

    const handleSelectCustomer = (customer) => {
        setData('customer_id', customer.id);
        setSelectedCustomer(customer);
        setShowCustomerModal(false);
        setSearchTerm('');
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        setSuccess('');
        setError('');

        post('/api/accounts/create', {
            onSuccess: (response) => {
                setSuccess('Account created successfully!');
                reset();
                setSelectedCustomer(null);
                setSelectedAccountType(null);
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
            <Head title="Create Account" />

            <div className="py-12">
                <div className="max-w-4xl mx-auto sm:px-6 lg:px-8">
                    <div className="bg-white overflow-hidden shadow-sm sm:rounded-lg">
                        <div className="p-6 bg-white border-b border-gray-200">
                            <h2 className="text-2xl font-semibold text-gray-800 mb-6">
                                Create New Account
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
                                {/* Customer Selection */}
                                <div>
                                    <InputLabel htmlFor="customer" value="Select Customer *" />
                                    {selectedCustomer ? (
                                        <div className="mt-2 p-4 bg-gray-50 rounded-md">
                                            <div className="flex justify-between items-center">
                                                <div>
                                                    <p className="font-medium">
                                                        {selectedCustomer.first_name} {selectedCustomer.middle_name} {selectedCustomer.last_name}
                                                    </p>
                                                    <p className="text-sm text-gray-600">
                                                        Code: {selectedCustomer.customer_code} | 
                                                        Phone: {selectedCustomer.phone} | 
                                                        ID: {selectedCustomer.id_number}
                                                    </p>
                                                </div>
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        setSelectedCustomer(null);
                                                        setData('customer_id', '');
                                                    }}
                                                    className="text-red-600 hover:text-red-800"
                                                >
                                                    Change
                                                </button>
                                            </div>
                                        </div>
                                    ) : (
                                        <>
                                            <button
                                                type="button"
                                                onClick={() => setShowCustomerModal(true)}
                                                className="mt-2 w-full px-4 py-3 bg-gray-100 border border-gray-300 rounded-md text-left hover:bg-gray-200"
                                            >
                                                Click to select a customer...
                                            </button>
                                            <InputError message={errors.customer_id} className="mt-2" />
                                        </>
                                    )}
                                </div>

                                {/* Account Type */}
                                <div>
                                    <InputLabel htmlFor="account_type_id" value="Account Type *" />
                                    <SelectInput
                                        id="account_type_id"
                                        value={data.account_type_id}
                                        onChange={e => setData('account_type_id', e.target.value)}
                                        className="mt-1 block w-full"
                                        required
                                    >
                                        <option value="">Select Account Type</option>
                                        {accountTypes.map(type => (
                                            <option key={type.id} value={type.id}>
                                                {type.name} ({type.category.toUpperCase()}) - 
                                                Min Balance: {type.minimum_balance} | 
                                                Interest: {type.interest_rate}%
                                            </option>
                                        ))}
                                    </SelectInput>
                                    {selectedAccountType && (
                                        <div className="mt-2 p-3 bg-blue-50 rounded-md">
                                            <p className="text-sm">
                                                <strong>Description:</strong> {selectedAccountType.description}
                                            </p>
                                            <p className="text-sm mt-1">
                                                <strong>Daily Withdrawal Limit:</strong> {selectedAccountType.daily_withdrawal_limit}
                                            </p>
                                            <p className="text-sm mt-1">
                                                <strong>Requires Approval:</strong> {selectedAccountType.requires_approval ? 'Yes' : 'No'}
                                            </p>
                                        </div>
                                    )}
                                    <InputError message={errors.account_type_id} className="mt-2" />
                                </div>

                                {/* Initial Deposit */}
                                <div>
                                    <InputLabel htmlFor="initial_deposit" value="Initial Deposit *" />
                                    <div className="mt-1 relative rounded-md shadow-sm">
                                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                            <span className="text-gray-500 sm:text-sm">$</span>
                                        </div>
                                        <TextInput
                                            id="initial_deposit"
                                            type="number"
                                            step="0.01"
                                            min={selectedAccountType?.minimum_balance || 0}
                                            value={data.initial_deposit}
                                            onChange={e => setData('initial_deposit', e.target.value)}
                                            className="pl-7 mt-1 block w-full"
                                            required
                                        />
                                    </div>
                                    {selectedAccountType && (
                                        <p className="mt-1 text-sm text-gray-500">
                                            Minimum deposit: {selectedAccountType.minimum_balance}
                                        </p>
                                    )}
                                    <InputError message={errors.initial_deposit} className="mt-2" />
                                </div>

                                <div className="flex items-center justify-end mt-6">
                                    <PrimaryButton className="ml-4" disabled={processing}>
                                        {processing ? 'Creating Account...' : 'Create Account'}
                                    </PrimaryButton>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            </div>

            {/* Customer Selection Modal */}
            <Modal show={showCustomerModal} onClose={() => setShowCustomerModal(false)}>
                <div className="p-6">
                    <h2 className="text-lg font-medium text-gray-900 mb-4">
                        Select Customer
                    </h2>

                    {/* Search Bar */}
                    <div className="mb-4">
                        <TextInput
                            type="text"
                            placeholder="Search by name, code, phone, or ID..."
                            value={searchTerm}
                            onChange={e => setSearchTerm(e.target.value)}
                            className="block w-full"
                        />
                    </div>

                    {/* Customer List */}
                    <div className="max-h-96 overflow-y-auto">
                        {filteredCustomers.length === 0 ? (
                            <p className="text-center text-gray-500 py-4">
                                {searchTerm ? 'No customers found' : 'No active customers available'}
                            </p>
                        ) : (
                            <div className="space-y-2">
                                {filteredCustomers.map(customer => (
                                    <div
                                        key={customer.id}
                                        onClick={() => handleSelectCustomer(customer)}
                                        className="p-3 border border-gray-200 rounded-md hover:bg-gray-50 cursor-pointer"
                                    >
                                        <div className="flex justify-between items-start">
                                            <div>
                                                <p className="font-medium">
                                                    {customer.first_name} {customer.middle_name} {customer.last_name}
                                                </p>
                                                <p className="text-sm text-gray-600">
                                                    Code: {customer.customer_code}
                                                </p>
                                            </div>
                                            <div className="text-right">
                                                <p className="text-sm">{customer.phone}</p>
                                                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                                                    Active
                                                </span>
                                            </div>
                                        </div>
                                        <div className="mt-2 text-sm text-gray-500">
                                            <p>ID: {customer.id_type.toUpperCase()} - {customer.id_number}</p>
                                            <p>Email: {customer.email || 'N/A'}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    <div className="mt-6 flex justify-end">
                        <button
                            type="button"
                            onClick={() => setShowCustomerModal(false)}
                            className="px-4 py-2 bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200"
                        >
                            Cancel
                        </button>
                    </div>
                </div>
            </Modal>
        </AuthenticatedLayout>
    );
}