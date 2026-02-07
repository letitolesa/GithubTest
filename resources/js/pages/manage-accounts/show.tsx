import React from 'react';
import { Head, Link } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import { 
    ArrowLeft, User, Mail, Phone, FileText, 
    Calendar, MapPin, Globe, Hash, CreditCard,
    DollarSign, Building, Shield, CheckCircle,
    Clock, FileImage, PenTool, BadgeCheck
} from 'lucide-react';

interface AccountDetails {
    id: number;
    account_number: string;
    account_type: string;
    account_type_details: {
        interest_rate: number;
        minimum_balance: number;
        withdrawal_limit: number;
    } | null;
    holder_name: string;
    holder_email: string;
    holder_phone: string;
    holder_id_number: string;
    holder_dob: string;
    holder_address: string;
    holder_city: string;
    holder_country: string;
    holder_postal_code: string;
    current_balance: string;
    available_balance: string;
    opened_date: string;
    created_at: string;
    status: string;
    holder_image: string | null;
    holder_signature: string | null;
    holder_id_image: string | null;
}

interface Props {
    account: AccountDetails;
}

export default function AccountDetailsPage({ account }: Props) {
    return (
        <AppLayout>
            <Head title={`Account ${account.account_number}`} />
            
            <div className="max-w-6xl mx-auto p-6">
                {/* Back Button and Header */}
                <div className="mb-6">
                    <Link 
                        href="/manage-accounts"
                        className="inline-flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-4"
                    >
                        <ArrowLeft className="w-4 h-4" />
                        Back to Pending Accounts
                    </Link>
                    
                    <div className="flex justify-between items-start">
                        <div>
                            <h1 className="text-2xl font-bold text-gray-900">
                                Account Details: {account.account_number}
                            </h1>
                            <div className="flex items-center gap-2 mt-2">
                                <span className={`px-3 py-1 text-xs font-semibold rounded-full ${
                                    account.status === 'pending' 
                                        ? 'bg-yellow-100 text-yellow-800'
                                        : account.status === 'active'
                                        ? 'bg-green-100 text-green-800'
                                        : 'bg-red-100 text-red-800'
                                }`}>
                                    {account.status.toUpperCase()}
                                </span>
                                <span className="text-sm text-gray-500">
                                    Created: {account.created_at}
                                </span>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Left Column: Account Info */}
                    <div className="lg:col-span-2 space-y-6">
                        {/* Account Information Card */}
                        <div className="bg-white rounded-xl border shadow-sm p-6">
                            <div className="flex items-center gap-2 mb-6 pb-4 border-b">
                                <CreditCard className="w-5 h-5 text-blue-600" />
                                <h2 className="text-lg font-bold text-gray-900">Account Information</h2>
                            </div>
                            
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <h3 className="text-sm font-medium text-gray-500 mb-4">Account Details</h3>
                                    <div className="space-y-4">
                                        <div className="flex items-center gap-3">
                                            <Hash className="w-4 h-4 text-gray-400" />
                                            <div>
                                                <p className="text-sm text-gray-500">Account Number</p>
                                                <p className="font-medium">{account.account_number}</p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <Building className="w-4 h-4 text-gray-400" />
                                            <div>
                                                <p className="text-sm text-gray-500">Account Type</p>
                                                <p className="font-medium">{account.account_type}</p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <Calendar className="w-4 h-4 text-gray-400" />
                                            <div>
                                                <p className="text-sm text-gray-500">Opened Date</p>
                                                <p className="font-medium">{account.opened_date}</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                
                                <div>
                                    <h3 className="text-sm font-medium text-gray-500 mb-4">Balance Information</h3>
                                    <div className="space-y-4">
                                        <div>
                                            <p className="text-sm text-gray-500">Current Balance</p>
                                            <p className="text-2xl font-bold text-gray-900">
                                                ETB {account.current_balance}
                                            </p>
                                        </div>
                                        <div>
                                            <p className="text-sm text-gray-500">Available Balance</p>
                                            <p className="text-xl font-bold text-green-600">
                                                ETB {account.available_balance}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Account Type Details */}
                            {account.account_type_details && (
                                <div className="mt-6 pt-6 border-t">
                                    <h3 className="text-sm font-medium text-gray-500 mb-4">Account Type Details</h3>
                                    <div className="grid grid-cols-3 gap-4">
                                        <div className="text-center p-3 bg-blue-50 rounded-lg">
                                            <p className="text-xs text-gray-500">Interest Rate</p>
                                            <p className="text-lg font-bold text-blue-600">
                                                {account.account_type_details.interest_rate}%
                                            </p>
                                        </div>
                                        <div className="text-center p-3 bg-green-50 rounded-lg">
                                            <p className="text-xs text-gray-500">Minimum Balance</p>
                                            <p className="text-lg font-bold text-green-600">
                                                ETB {account.account_type_details.minimum_balance.toLocaleString()}
                                            </p>
                                        </div>
                                        <div className="text-center p-3 bg-purple-50 rounded-lg">
                                            <p className="text-xs text-gray-500">Withdrawal Limit</p>
                                            <p className="text-lg font-bold text-purple-600">
                                                ETB {account.account_type_details.withdrawal_limit.toLocaleString()}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Account Holder Information Card */}
                        <div className="bg-white rounded-xl border shadow-sm p-6">
                            <div className="flex items-center gap-2 mb-6 pb-4 border-b">
                                <User className="w-5 h-5 text-blue-600" />
                                <h2 className="text-lg font-bold text-gray-900">Account Holder Information</h2>
                            </div>
                            
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-4">
                                    <div className="flex items-center gap-3">
                                        <User className="w-4 h-4 text-gray-400" />
                                        <div>
                                            <p className="text-sm text-gray-500">Full Name</p>
                                            <p className="font-medium">{account.holder_name}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <Hash className="w-4 h-4 text-gray-400" />
                                        <div>
                                            <p className="text-sm text-gray-500">ID Number</p>
                                            <p className="font-medium">{account.holder_id_number}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <Calendar className="w-4 h-4 text-gray-400" />
                                        <div>
                                            <p className="text-sm text-gray-500">Date of Birth</p>
                                            <p className="font-medium">{account.holder_dob}</p>
                                        </div>
                                    </div>
                                </div>
                                
                                <div className="space-y-4">
                                    <div className="flex items-center gap-3">
                                        <Mail className="w-4 h-4 text-gray-400" />
                                        <div>
                                            <p className="text-sm text-gray-500">Email</p>
                                            <p className="font-medium">{account.holder_email}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <Phone className="w-4 h-4 text-gray-400" />
                                        <div>
                                            <p className="text-sm text-gray-500">Phone Number</p>
                                            <p className="font-medium">{account.holder_phone}</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                            
                            {/* Address Information */}
                            <div className="mt-6 pt-6 border-t">
                                <div className="flex items-center gap-2 mb-4">
                                    <MapPin className="w-4 h-4 text-gray-400" />
                                    <h3 className="text-sm font-medium text-gray-500">Address Information</h3>
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <p className="text-sm text-gray-500">Street Address</p>
                                        <p className="font-medium">{account.holder_address}</p>
                                    </div>
                                    <div>
                                        <p className="text-sm text-gray-500">City</p>
                                        <p className="font-medium">{account.holder_city}</p>
                                    </div>
                                    <div>
                                        <p className="text-sm text-gray-500">Country</p>
                                        <p className="font-medium">{account.holder_country}</p>
                                    </div>
                                    <div>
                                        <p className="text-sm text-gray-500">Postal Code</p>
                                        <p className="font-medium">{account.holder_postal_code}</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Right Column: Documents & Actions */}
                    <div className="space-y-6">
                        {/* Documents Card */}
                        <div className="bg-white rounded-xl border shadow-sm p-6">
                            <div className="flex items-center gap-2 mb-6 pb-4 border-b">
                                <FileText className="w-5 h-5 text-blue-600" />
                                <h2 className="text-lg font-bold text-gray-900">Documents & Verification</h2>
                            </div>
                            
                            <div className="space-y-4">
                                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                                    <div className="flex items-center gap-3">
                                        <FileImage className="w-4 h-4 text-gray-400" />
                                        <div>
                                            <p className="font-medium">Profile Photo</p>
                                            <p className="text-xs text-gray-500">Customer photo</p>
                                        </div>
                                    </div>
                                    {account.holder_image ? (
                                        <a 
                                            href={`/storage/${account.holder_image}`} 
                                            target="_blank"
                                            className="text-blue-600 hover:text-blue-800 text-sm"
                                        >
                                            View
                                        </a>
                                    ) : (
                                        <span className="text-red-500 text-sm">Missing</span>
                                    )}
                                </div>
                                
                                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                                    <div className="flex items-center gap-3">
                                        <PenTool className="w-4 h-4 text-gray-400" />
                                        <div>
                                            <p className="font-medium">Signature</p>
                                            <p className="text-xs text-gray-500">Customer signature</p>
                                        </div>
                                    </div>
                                    {account.holder_signature ? (
                                        <a 
                                            href={`/storage/${account.holder_signature}`} 
                                            target="_blank"
                                            className="text-blue-600 hover:text-blue-800 text-sm"
                                        >
                                            View
                                        </a>
                                    ) : (
                                        <span className="text-red-500 text-sm">Missing</span>
                                    )}
                                </div>
                                
                                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                                    <div className="flex items-center gap-3">
                                        <BadgeCheck className="w-4 h-4 text-gray-400" />
                                        <div>
                                            <p className="font-medium">ID Document</p>
                                            <p className="text-xs text-gray-500">ID card/passport scan</p>
                                        </div>
                                    </div>
                                    {account.holder_id_image ? (
                                        <a 
                                            href={`/storage/${account.holder_id_image}`} 
                                            target="_blank"
                                            className="text-blue-600 hover:text-blue-800 text-sm"
                                        >
                                            View
                                        </a>
                                    ) : (
                                        <span className="text-red-500 text-sm">Missing</span>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Action Buttons Card */}
                        <div className="bg-white rounded-xl border shadow-sm p-6">
                            <h3 className="text-lg font-bold text-gray-900 mb-4">Account Actions</h3>
                            
                            <div className="space-y-3">
                                {account.status === 'pending' && (
                                    <>
                                        <button className="w-full flex items-center justify-center gap-2 py-3 bg-green-600 text-white rounded-lg font-semibold hover:bg-green-700 transition">
                                            <CheckCircle className="w-4 h-4" />
                                            Approve Account
                                        </button>
                                        <button className="w-full flex items-center justify-center gap-2 py-3 bg-red-600 text-white rounded-lg font-semibold hover:bg-red-700 transition">
                                            <XCircle className="w-4 h-4" />
                                            Reject Account
                                        </button>
                                    </>
                                )}
                                
                                <button className="w-full flex items-center justify-center gap-2 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition">
                                    <CreditCard className="w-4 h-4" />
                                    Generate Account Card
                                </button>
                                
                                <button className="w-full flex items-center justify-center gap-2 py-3 bg-purple-600 text-white rounded-lg font-semibold hover:bg-purple-700 transition">
                                    <FileText className="w-4 h-4" />
                                    Print Account Statement
                                </button>
                            </div>
                            
                            <div className="mt-6 pt-6 border-t">
                                <h4 className="text-sm font-medium text-gray-700 mb-3">Quick Links</h4>
                                <div className="space-y-2">
                                    <Link 
                                        href={`/account-transactions/${account.id}`}
                                        className="block text-sm text-blue-600 hover:text-blue-800 hover:bg-blue-50 p-2 rounded"
                                    >
                                        View Transactions
                                    </Link>
                                    <Link 
                                        href={`/edit-account/${account.id}`}
                                        className="block text-sm text-blue-600 hover:text-blue-800 hover:bg-blue-50 p-2 rounded"
                                    >
                                        Edit Account Details
                                    </Link>
                                    <Link 
                                        href={`/account-history/${account.id}`}
                                        className="block text-sm text-blue-600 hover:text-blue-800 hover:bg-blue-50 p-2 rounded"
                                    >
                                        Account History
                                    </Link>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}