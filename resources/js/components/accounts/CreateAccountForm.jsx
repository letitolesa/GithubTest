import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useForm } from '@inertiajs/react';

const CreateAccountForm = () => {
    const [accountTypes, setAccountTypes] = useState([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [searchResults, setSearchResults] = useState([]);
    const [selectedHolder, setSelectedHolder] = useState(null);
    const [loading, setLoading] = useState(false);
    const [searchLoading, setSearchLoading] = useState(false);
    const [accountExists, setAccountExists] = useState(null);
    const [successMessage, setSuccessMessage] = useState('');
    const [errorMessage, setErrorMessage] = useState('');

    const { data, setData, post, processing, errors, reset } = useForm({
        account_holder_id: '',
        account_type_id: '',
        nickname: '',
        initial_deposit: '',
        opened_date: new Date().toISOString().split('T')[0],
    });

    // Load account types on component mount
    useEffect(() => {
        fetchAccountTypes();
    }, []);

    const fetchAccountTypes = async () => {
        try {
            const response = await axios.get('/api/accounts/account-types');
            if (response.data.success) {
                setAccountTypes(response.data.account_types);
            }
        } catch (error) {
            console.error('Error fetching account types:', error);
        }
    };

    // Search account holders
    const searchHolders = async () => {
        if (searchQuery.length < 2) {
            setSearchResults([]);
            return;
        }

        setSearchLoading(true);
        try {
            const response = await axios.get('/api/accounts/search-holders', {
                params: { search: searchQuery }
            });
            
            if (response.data.success) {
                setSearchResults(response.data.account_holders);
            }
        } catch (error) {
            console.error('Error searching account holders:', error);
        } finally {
            setSearchLoading(false);
        }
    };

    // Select account holder
    const selectHolder = async (holder) => {
        setSelectedHolder(holder);
        setSearchQuery(`${holder.full_name} (${holder.id_number})`);
        setSearchResults([]);
        setData('account_holder_id', holder.id);
        
        // Fetch holder details
        try {
            const response = await axios.get(`/api/accounts/holder/${holder.id}`);
            if (response.data.success) {
                setSelectedHolder(response.data.account_holder);
            }
        } catch (error) {
            console.error('Error fetching holder details:', error);
        }
    };

    // Check for existing account type when account type or holder changes
    useEffect(() => {
        if (data.account_holder_id && data.account_type_id) {
            checkExistingAccount();
        } else {
            setAccountExists(null);
        }
    }, [data.account_holder_id, data.account_type_id]);

    const checkExistingAccount = async () => {
        try {
            const response = await axios.post('/api/accounts/check-existing', {
                account_holder_id: data.account_holder_id,
                account_type_id: data.account_type_id
            });
            
            if (response.data.success) {
                setAccountExists(response.data);
            }
        } catch (error) {
            console.error('Error checking existing account:', error);
        }
    };

    // Handle form submission
    const handleSubmit = async (e) => {
        e.preventDefault();
        
        if (!selectedHolder) {
            setErrorMessage('Please select an account holder');
            return;
        }

        if (accountExists?.exists) {
            setErrorMessage('Account holder already has this account type');
            return;
        }

        setLoading(true);
        setErrorMessage('');
        setSuccessMessage('');

        try {
            const response = await axios.post('/api/accounts/create', data);
            
            if (response.data.success) {
                setSuccessMessage(response.data.message);
                // Reset form
                reset();
                setSelectedHolder(null);
                setSearchQuery('');
                setAccountExists(null);
                
                // Show success details
                setTimeout(() => {
                    alert(`Account Created Successfully!\n\nAccount Number: ${response.data.account.account_number}\nAccount Type: ${response.data.account.account_type}\nInitial Balance: $${response.data.account.current_balance}`);
                }, 100);
            } else {
                setErrorMessage(response.data.message);
            }
        } catch (error) {
            if (error.response?.data?.message) {
                setErrorMessage(error.response.data.message);
            } else {
                setErrorMessage('An error occurred while creating the account');
            }
        } finally {
            setLoading(false);
        }
    };

    // Format currency
    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD'
        }).format(amount);
    };

    // Get selected account type details
    const selectedAccountType = accountTypes.find(type => type.id == data.account_type_id);

    return (
        <div className="max-w-4xl mx-auto p-6 bg-white rounded-lg shadow-md">
            <h1 className="text-2xl font-bold mb-6 text-gray-800">Create New Account</h1>
            
            {/* Success Message */}
            {successMessage && (
                <div className="mb-4 p-4 bg-green-100 text-green-700 rounded-md">
                    {successMessage}
                </div>
            )}

            {/* Error Message */}
            {errorMessage && (
                <div className="mb-4 p-4 bg-red-100 text-red-700 rounded-md">
                    {errorMessage}
                </div>
            )}

            {/* Account Holder Search */}
            <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                    Search Account Holder *
                </label>
                <div className="relative">
                    <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => {
                            setSearchQuery(e.target.value);
                            if (e.target.value.length >= 2) {
                                searchHolders();
                            } else {
                                setSearchResults([]);
                            }
                        }}
                        placeholder="Search by name, ID number, or email..."
                        className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />
                    
                    {searchLoading && (
                        <div className="absolute right-3 top-3">
                            <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-blue-500"></div>
                        </div>
                    )}

                    {/* Search Results Dropdown */}
                    {searchResults.length > 0 && (
                        <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-md shadow-lg max-h-60 overflow-y-auto">
                            {searchResults.map((holder) => (
                                <div
                                    key={holder.id}
                                    onClick={() => selectHolder(holder)}
                                    className="px-4 py-3 hover:bg-blue-50 cursor-pointer border-b border-gray-100 last:border-b-0"
                                >
                                    <div className="font-medium text-gray-900">{holder.full_name}</div>
                                    <div className="text-sm text-gray-600">
                                        ID: {holder.id_number} | Email: {holder.email} | Phone: {holder.phone_number}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Selected Account Holder Info */}
                {selectedHolder && (
                    <div className="mt-4 p-4 bg-blue-50 rounded-md">
                        <h3 className="font-bold text-lg text-gray-800 mb-2">Selected Account Holder</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <p className="text-sm text-gray-600">Full Name</p>
                                <p className="font-medium">{selectedHolder.full_name}</p>
                            </div>
                            <div>
                                <p className="text-sm text-gray-600">ID Number</p>
                                <p className="font-medium">{selectedHolder.id_number}</p>
                            </div>
                            <div>
                                <p className="text-sm text-gray-600">Email</p>
                                <p className="font-medium">{selectedHolder.email}</p>
                            </div>
                            <div>
                                <p className="text-sm text-gray-600">Phone</p>
                                <p className="font-medium">{selectedHolder.phone_number}</p>
                            </div>
                        </div>

                        {/* Existing Accounts */}
                        {selectedHolder.accounts && selectedHolder.accounts.length > 0 && (
                            <div className="mt-4">
                                <h4 className="font-bold text-md text-gray-700 mb-2">Existing Accounts:</h4>
                                <div className="space-y-2">
                                    {selectedHolder.accounts.map((account) => (
                                        <div key={account.id} className="flex justify-between items-center p-2 bg-white rounded border">
                                            <div>
                                                <span className="font-medium">{account.account_number}</span>
                                                <span className="ml-2 text-sm text-gray-600">({account.account_type?.type_name})</span>
                                            </div>
                                            <span className="font-bold">{formatCurrency(account.current_balance)}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </div>

            {/* Account Type Selection */}
            <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                    Account Type *
                </label>
                <select
                    value={data.account_type_id}
                    onChange={(e) => setData('account_type_id', e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    required
                >
                    <option value="">Select Account Type</option>
                    {accountTypes.map((type) => (
                        <option key={type.id} value={type.id}>
                            {type.type_name} (Min: {formatCurrency(type.minimum_balance)}, Interest: {type.interest_rate}%)
                        </option>
                    ))}
                </select>
                {errors.account_type_id && (
                    <p className="mt-1 text-sm text-red-600">{errors.account_type_id}</p>
                )}

                {/* Account Type Details */}
                {selectedAccountType && (
                    <div className="mt-4 p-4 bg-gray-50 rounded-md">
                        <h4 className="font-bold text-md text-gray-700 mb-2">Account Type Details:</h4>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <p className="text-sm text-gray-600">Minimum Balance</p>
                                <p className="font-bold text-blue-600">{formatCurrency(selectedAccountType.minimum_balance)}</p>
                            </div>
                            <div>
                                <p className="text-sm text-gray-600">Interest Rate</p>
                                <p className="font-bold text-green-600">{selectedAccountType.interest_rate}%</p>
                            </div>
                        </div>
                    </div>
                )}
            </div>

            {/* Account Exists Warning */}
            {accountExists?.exists && (
                <div className="mb-4 p-4 bg-yellow-100 text-yellow-800 rounded-md">
                    <div className="flex items-center">
                        <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                        </svg>
                        <span className="font-bold">Warning!</span>
                    </div>
                    <p className="mt-1">
                        This account holder already has a {accountTypes.find(t => t.id == data.account_type_id)?.type_name} account.
                    </p>
                    {accountExists.account && (
                        <p className="mt-1 text-sm">
                            Existing Account: {accountExists.account.account_number} 
                            {accountExists.account.nickname && ` (${accountExists.account.nickname})`}
                        </p>
                    )}
                </div>
            )}

            {/* Account Details Form */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                {/* Nickname */}
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                        Account Nickname (Optional)
                    </label>
                    <input
                        type="text"
                        value={data.nickname}
                        onChange={(e) => setData('nickname', e.target.value)}
                        placeholder="e.g., Savings Account, Business Account"
                        className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />
                    <p className="mt-1 text-sm text-gray-500">A friendly name for this account</p>
                </div>

                {/* Initial Deposit */}
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                        Initial Deposit *
                    </label>
                    <div className="relative">
                        <span className="absolute left-3 top-2 text-gray-500">$</span>
                        <input
                            type="number"
                            value={data.initial_deposit}
                            onChange={(e) => setData('initial_deposit', e.target.value)}
                            min="0"
                            step="0.01"
                            placeholder="0.00"
                            className="w-full pl-8 px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                            required
                        />
                    </div>
                    {selectedAccountType && (
                        <p className="mt-1 text-sm text-gray-500">
                            Minimum required: {formatCurrency(selectedAccountType.minimum_balance)}
                        </p>
                    )}
                    {errors.initial_deposit && (
                        <p className="mt-1 text-sm text-red-600">{errors.initial_deposit}</p>
                    )}
                </div>

                {/* Opened Date */}
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                        Account Opening Date *
                    </label>
                    <input
                        type="date"
                        value={data.opened_date}
                        onChange={(e) => setData('opened_date', e.target.value)}
                        className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        required
                    />
                </div>

                {/* Account Preview (if all data is filled) */}
                {selectedHolder && selectedAccountType && data.initial_deposit && (
                    <div className="md:col-span-2 p-4 bg-green-50 rounded-md">
                        <h4 className="font-bold text-md text-gray-700 mb-2">Account Preview:</h4>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <p className="text-sm text-gray-600">Holder</p>
                                <p className="font-medium">{selectedHolder.full_name}</p>
                            </div>
                            <div>
                                <p className="text-sm text-gray-600">Account Type</p>
                                <p className="font-medium">{selectedAccountType.type_name}</p>
                            </div>
                            <div>
                                <p className="text-sm text-gray-600">Initial Balance</p>
                                <p className="font-bold text-green-600">{formatCurrency(data.initial_deposit)}</p>
                            </div>
                            <div>
                                <p className="text-sm text-gray-600">Opening Date</p>
                                <p className="font-medium">{data.opened_date}</p>
                            </div>
                        </div>
                    </div>
                )}
            </div>

            {/* Submit Button */}
            <div className="flex justify-end space-x-4">
                <button
                    type="button"
                    onClick={() => {
                        reset();
                        setSelectedHolder(null);
                        setSearchQuery('');
                        setAccountExists(null);
                        setErrorMessage('');
                        setSuccessMessage('');
                    }}
                    className="px-6 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-gray-500"
                    disabled={loading}
                >
                    Clear Form
                </button>
                <button
                    type="submit"
                    onClick={handleSubmit}
                    disabled={loading || processing || !selectedHolder || !data.account_type_id || !data.initial_deposit}
                    className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    {loading ? (
                        <div className="flex items-center">
                            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                            Creating Account...
                        </div>
                    ) : (
                        'Create Account'
                    )}
                </button>
            </div>
        </div>
    );
};

export default CreateAccountForm;