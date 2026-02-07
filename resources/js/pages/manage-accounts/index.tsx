import React, { useState, useEffect } from 'react';
import { Head, useForm, usePage } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import { 
    Clock, User, Mail, Phone, FileText, 
    CheckCircle, Eye, X,
    Calendar, DollarSign, Shield,
    FileImage, PenTool, BadgeCheck, ExternalLink,
    AlertTriangle, Info, Check, AlertCircle
} from 'lucide-react';

interface PendingAccount {
    id: number;
    account_number: string;
    account_type: string;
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
    holder_image: string | null;
    holder_signature: string | null;
    holder_id_image: string | null;
    status: string;
}

interface Props {
    pendingAccounts: PendingAccount[];
    totalPending: number;
    success?: string;
    error?: string;
}

interface PageProps {
    props: Props;
    success?: string;
    error?: string;
}

export default function ManageAccountsIndex({ pendingAccounts, totalPending, success: propSuccess, error: propError }: Props) {
    const { post, processing } = useForm();
    const [selectedAccount, setSelectedAccount] = useState<PendingAccount | null>(null);
    const [showDetailsModal, setShowDetailsModal] = useState(false);
    const [showConfirmModal, setShowConfirmModal] = useState(false);
    const [accountToAction, setAccountToAction] = useState<PendingAccount | null>(null);
    const [activeTab, setActiveTab] = useState<'details' | 'documents'>('details');
    
    // Get flash messages from Inertia
    const { props: pageProps } = usePage<PageProps>();
    const [showSuccessMessage, setShowSuccessMessage] = useState(false);
    const [successMessage, setSuccessMessage] = useState('');
    const [showErrorMessage, setShowErrorMessage] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');

    // Handle flash messages from server
    useEffect(() => {
        if (pageProps.success) {
            setSuccessMessage(pageProps.success);
            setShowSuccessMessage(true);
            // Auto-hide after 5 seconds
            const timer = setTimeout(() => {
                setShowSuccessMessage(false);
            }, 5000);
            return () => clearTimeout(timer);
        }
        
        if (pageProps.error) {
            setErrorMessage(pageProps.error);
            setShowErrorMessage(true);
            const timer = setTimeout(() => {
                setShowErrorMessage(false);
            }, 5000);
            return () => clearTimeout(timer);
        }
    }, [pageProps.success, pageProps.error]);

    const openDetailsModal = (account: PendingAccount) => {
        setSelectedAccount(account);
        setShowDetailsModal(true);
        setActiveTab('details');
    };

    const closeDetailsModal = () => {
        setShowDetailsModal(false);
        setTimeout(() => {
            setSelectedAccount(null);
        }, 300);
    };

    const openConfirmModal = (account: PendingAccount) => {
        setAccountToAction(account);
        setShowConfirmModal(true);
    };

    const closeConfirmModal = () => {
        setShowConfirmModal(false);
        setTimeout(() => {
            setAccountToAction(null);
        }, 300);
    };

    const handleOpenConfirmFromDetails = (account: PendingAccount) => {
        closeDetailsModal();
        setTimeout(() => {
            openConfirmModal(account);
        }, 300);
    };

    const handleConfirmAction = () => {
        if (!accountToAction) return;

        const endpoint = `/manage-accounts/${accountToAction.id}/approve`;

        post(endpoint, {
            preserveScroll: true,
            onSuccess: () => {
                closeConfirmModal();
            },
            onError: () => {
                setErrorMessage('An error occurred. Please try again.');
                setShowErrorMessage(true);
                closeConfirmModal();
            }
        });
    };

    const formatCurrency = (amount: string) => {
        return `ETB ${amount}`;
    };

    const hasAllDocuments = (account: PendingAccount) => {
        return account.holder_image && account.holder_signature && account.holder_id_image;
    };

    return (
        <AppLayout>
            <Head title="Pending Account Approvals" />
            
            <div className="max-w-7xl mx-auto p-6">
                {/* Success Message */}
                {showSuccessMessage && (
                    <div className="mb-6 animate-in slide-in-from-top duration-300">
                        <div className="flex items-center gap-3 p-4 bg-green-50 border border-green-200 rounded-xl">
                            <div className="flex-shrink-0">
                                <Check className="w-5 h-5 text-green-600" />
                            </div>
                            <div className="flex-1">
                                <p className="text-sm font-medium text-green-800">{successMessage}</p>
                            </div>
                            <button
                                onClick={() => setShowSuccessMessage(false)}
                                className="text-green-600 hover:text-green-800"
                            >
                                <X className="w-4 h-4" />
                            </button>
                        </div>
                    </div>
                )}

                {/* Error Message */}
                {showErrorMessage && (
                    <div className="mb-6 animate-in slide-in-from-top duration-300">
                        <div className="flex items-center gap-3 p-4 bg-red-50 border border-red-200 rounded-xl">
                            <div className="flex-shrink-0">
                                <AlertCircle className="w-5 h-5 text-red-600" />
                            </div>
                            <div className="flex-1">
                                <p className="text-sm font-medium text-red-800">{errorMessage}</p>
                            </div>
                            <button
                                onClick={() => setShowErrorMessage(false)}
                                className="text-red-600 hover:text-red-800"
                            >
                                <X className="w-4 h-4" />
                            </button>
                        </div>
                    </div>
                )}

                {/* Header */}
                <div className="mb-8">
                    <h1 className="text-2xl font-bold text-gray-900">Pending Account Approvals</h1>
                    <div className="flex items-center gap-4 mt-2">
                        <p className="text-gray-600">
                            Review and approve newly created accounts
                        </p>
                        {totalPending > 0 && (
                            <span className="px-3 py-1 text-sm font-semibold rounded-full bg-yellow-100 text-yellow-800">
                                {totalPending} pending
                            </span>
                        )}
                    </div>
                </div>

                {/* Pending Accounts Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {pendingAccounts.map((account) => (
                        <div key={account.id} className="bg-white rounded-xl border shadow-sm overflow-hidden hover:shadow-md transition-shadow">
                            {/* Account Header */}
                            <div className="p-6 border-b bg-gradient-to-r from-yellow-50 to-white">
                                <div className="flex justify-between items-start">
                                    <div>
                                        <div className="flex items-center gap-2 mb-2">
                                            <Clock className="w-4 h-4 text-yellow-500" />
                                            <span className="text-sm font-semibold text-yellow-600">
                                                PENDING APPROVAL
                                            </span>
                                        </div>
                                        <h3 className="text-lg font-bold text-gray-900">{account.account_number}</h3>
                                        <p className="text-sm text-gray-500">{account.account_type} Account</p>
                                    </div>
                                    <div className="text-right">
                                        <div className={`px-3 py-1 text-xs font-semibold rounded-full mb-2 ${
                                            hasAllDocuments(account) 
                                                ? 'bg-green-100 text-green-800'
                                                : 'bg-red-100 text-red-800'
                                        }`}>
                                            {hasAllDocuments(account) ? 'Docs Complete' : 'Docs Missing'}
                                        </div>
                                        <div className="text-xs text-gray-500">
                                            Created: {account.created_at}
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Account Holder Info */}
                            <div className="p-6">
                                <div className="space-y-4">
                                    {/* Personal Info */}
                                    <div className="flex items-start gap-3">
                                        <User className="w-5 h-5 text-gray-400 mt-0.5" />
                                        <div>
                                            <p className="font-medium text-gray-900">{account.holder_name}</p>
                                            <p className="text-sm text-gray-500">
                                                ID: {account.holder_id_number}
                                            </p>
                                            <div className="flex items-center gap-2 mt-1">
                                                <Calendar className="w-3 h-3 text-gray-400" />
                                                <span className="text-xs text-gray-500">
                                                    DOB: {account.holder_dob}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                    
                                    {/* Contact Info */}
                                    <div className="space-y-2">
                                        <div className="flex items-center gap-3">
                                            <Mail className="w-4 h-4 text-gray-400" />
                                            <p className="text-sm text-gray-600">{account.holder_email}</p>
                                        </div>
                                        
                                        <div className="flex items-center gap-3">
                                            <Phone className="w-4 h-4 text-gray-400" />
                                            <p className="text-sm text-gray-600">{account.holder_phone}</p>
                                        </div>
                                    </div>

                                    {/* Document Status */}
                                    <div className="pt-4 border-t">
                                        <div className="flex items-center gap-2 mb-3">
                                            <FileText className="w-4 h-4 text-gray-400" />
                                            <p className="text-sm font-medium text-gray-700">Document Status</p>
                                        </div>
                                        <div className="flex flex-wrap gap-2">
                                            {account.holder_image ? (
                                                <span className="inline-flex items-center gap-1 px-2 py-1 text-xs bg-green-100 text-green-800 rounded-full">
                                                    <FileImage className="w-3 h-3" />
                                                    Photo
                                                </span>
                                            ) : (
                                                <span className="inline-flex items-center gap-1 px-2 py-1 text-xs bg-red-100 text-red-800 rounded-full">
                                                    <FileImage className="w-3 h-3" />
                                                    No Photo
                                                </span>
                                            )}
                                            
                                            {account.holder_signature ? (
                                                <span className="inline-flex items-center gap-1 px-2 py-1 text-xs bg-green-100 text-green-800 rounded-full">
                                                    <PenTool className="w-3 h-3" />
                                                    Signature
                                                </span>
                                            ) : (
                                                <span className="inline-flex items-center gap-1 px-2 py-1 text-xs bg-red-100 text-red-800 rounded-full">
                                                    <PenTool className="w-3 h-3" />
                                                    No Signature
                                                </span>
                                            )}
                                            
                                            {account.holder_id_image ? (
                                                <span className="inline-flex items-center gap-1 px-2 py-1 text-xs bg-green-100 text-green-800 rounded-full">
                                                    <BadgeCheck className="w-3 h-3" />
                                                    ID
                                                </span>
                                            ) : (
                                                <span className="inline-flex items-center gap-1 px-2 py-1 text-xs bg-red-100 text-red-800 rounded-full">
                                                    <BadgeCheck className="w-3 h-3" />
                                                    No ID
                                                </span>
                                            )}
                                        </div>
                                    </div>

                                    {/* Balances */}
                                    <div className="pt-4 border-t">
                                        <div className="flex items-center gap-2 mb-2">
                                            <DollarSign className="w-4 h-4 text-gray-400" />
                                            <p className="text-sm font-medium text-gray-700">Account Balances</p>
                                        </div>
                                        <div className="grid grid-cols-2 gap-4">
                                            <div>
                                                <p className="text-xs text-gray-500">Current Balance</p>
                                                <p className="text-lg font-bold text-gray-900">
                                                    {formatCurrency(account.current_balance)}
                                                </p>
                                            </div>
                                            <div>
                                                <p className="text-xs text-gray-500">Available</p>
                                                <p className="text-lg font-bold text-green-600">
                                                    {formatCurrency(account.available_balance)}
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Action Buttons - Now 2 columns only */}
                            <div className="px-6 py-4 bg-gray-50 border-t grid grid-cols-2 gap-3">
                                <button 
                                    onClick={() => openDetailsModal(account)}
                                    className="flex items-center justify-center gap-2 px-3 py-2 text-sm font-medium text-gray-700 bg-white border rounded-lg hover:bg-gray-50 transition-colors"
                                >
                                    <Eye className="w-4 h-4" />
                                    View Details
                                </button>
                                <button 
                                    onClick={() => openConfirmModal(account)}
                                    disabled={processing}
                                    className="flex items-center justify-center gap-2 px-3 py-2 text-sm font-medium text-white bg-green-600 rounded-lg hover:bg-green-700 disabled:opacity-50 transition-colors"
                                >
                                    <CheckCircle className="w-4 h-4" />
                                    {processing ? 'Processing...' : 'Approve Account'}
                                </button>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Empty State */}
                {pendingAccounts.length === 0 && (
                    <div className="text-center py-12 bg-white rounded-xl border shadow-sm">
                        <FileText className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                        <h3 className="text-lg font-medium text-gray-900 mb-2">No Pending Accounts</h3>
                        <p className="text-gray-500 max-w-md mx-auto">
                            All account applications have been reviewed. New applications will appear here for approval.
                        </p>
                    </div>
                )}

                {/* Details Modal */}
                {showDetailsModal && selectedAccount && (
                    <div className="fixed inset-0 z-50 overflow-y-auto">
                        <div 
                            className="fixed inset-0 bg-black/60 backdrop-blur-sm animate-in fade-in duration-300"
                            onClick={closeDetailsModal}
                        />
                        
                        <div className="flex min-h-full items-center justify-center p-4">
                            <div className="relative bg-white rounded-xl shadow-xl w-full max-w-2xl animate-in slide-in-from-bottom-2 duration-300">
                                {/* Modal Header */}
                                <div className="px-6 py-4 border-b">
                                    <div className="flex justify-between items-center">
                                        <div>
                                            <h2 className="text-lg font-bold text-gray-900">
                                                {selectedAccount.account_number}
                                            </h2>
                                            <p className="text-sm text-gray-500">{selectedAccount.account_type} Account</p>
                                        </div>
                                        <button
                                            onClick={closeDetailsModal}
                                            className="p-1 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                                        >
                                            <X className="w-5 h-5" />
                                        </button>
                                    </div>
                                    
                                    {/* Tabs */}
                                    <div className="flex border-b -mb-4 mt-4">
                                        <button
                                            onClick={() => setActiveTab('details')}
                                            className={`flex-1 py-2 text-sm font-medium border-b-2 transition-colors ${
                                                activeTab === 'details'
                                                    ? 'border-blue-500 text-blue-600'
                                                    : 'border-transparent text-gray-500 hover:text-gray-700'
                                            }`}
                                        >
                                            Account Details
                                        </button>
                                        <button
                                            onClick={() => setActiveTab('documents')}
                                            className={`flex-1 py-2 text-sm font-medium border-b-2 transition-colors ${
                                                activeTab === 'documents'
                                                    ? 'border-blue-500 text-blue-600'
                                                    : 'border-transparent text-gray-500 hover:text-gray-700'
                                            }`}
                                        >
                                            Documents
                                            {!hasAllDocuments(selectedAccount) && (
                                                <span className="ml-2 px-1.5 py-0.5 text-xs bg-red-100 text-red-800 rounded-full">
                                                    !
                                                </span>
                                            )}
                                        </button>
                                    </div>
                                </div>

                                {/* Modal Body */}
                                <div className="p-6">
                                    {/* Details Tab */}
                                    {activeTab === 'details' && (
                                        <div className="space-y-6">
                                            {/* Account Holder Info */}
                                            <div>
                                                <h3 className="text-sm font-medium text-gray-700 mb-3">Account Holder</h3>
                                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                    <div>
                                                        <p className="text-sm text-gray-500">Full Name</p>
                                                        <p className="font-bold text-gray-900">{selectedAccount.holder_name}</p>
                                                    </div>
                                                    <div>
                                                        <p className="text-sm text-gray-500">ID Number</p>
                                                        <p className="font-bold text-gray-900">{selectedAccount.holder_id_number}</p>
                                                    </div>
                                                    <div>
                                                        <p className="text-sm text-gray-500">Date of Birth</p>
                                                        <p className="font-medium text-gray-900">{selectedAccount.holder_dob}</p>
                                                    </div>
                                                    <div>
                                                        <p className="text-sm text-gray-500">Phone</p>
                                                        <p className="font-medium text-gray-900">{selectedAccount.holder_phone}</p>
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Contact Info */}
                                            <div>
                                                <h3 className="text-sm font-medium text-gray-700 mb-3">Contact Information</h3>
                                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                    <div>
                                                        <p className="text-sm text-gray-500">Email Address</p>
                                                        <p className="font-medium text-gray-900">{selectedAccount.holder_email}</p>
                                                    </div>
                                                    <div>
                                                        <p className="text-sm text-gray-500">Address</p>
                                                        <p className="font-medium text-gray-900">{selectedAccount.holder_address}</p>
                                                    </div>
                                                    <div>
                                                        <p className="text-sm text-gray-500">City</p>
                                                        <p className="font-medium text-gray-900">{selectedAccount.holder_city}</p>
                                                    </div>
                                                    <div>
                                                        <p className="text-sm text-gray-500">Country</p>
                                                        <p className="font-medium text-gray-900">{selectedAccount.holder_country}</p>
                                                    </div>
                                                    <div>
                                                        <p className="text-sm text-gray-500">Postal Code</p>
                                                        <p className="font-medium text-gray-900">{selectedAccount.holder_postal_code}</p>
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Account Info */}
                                            <div>
                                                <h3 className="text-sm font-medium text-gray-700 mb-3">Account Information</h3>
                                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                    <div>
                                                        <p className="text-sm text-gray-500">Current Balance</p>
                                                        <p className="text-xl font-bold text-gray-900">
                                                            {formatCurrency(selectedAccount.current_balance)}
                                                        </p>
                                                    </div>
                                                    <div>
                                                        <p className="text-sm text-gray-500">Available Balance</p>
                                                        <p className="text-xl font-bold text-green-600">
                                                            {formatCurrency(selectedAccount.available_balance)}
                                                        </p>
                                                    </div>
                                                    <div>
                                                        <p className="text-sm text-gray-500">Opened Date</p>
                                                        <p className="font-medium text-gray-900">{selectedAccount.opened_date}</p>
                                                    </div>
                                                    <div>
                                                        <p className="text-sm text-gray-500">Created Date</p>
                                                        <p className="font-medium text-gray-900">{selectedAccount.created_at}</p>
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Status */}
                                            <div className="pt-4 border-t">
                                                <div className="flex items-center gap-3">
                                                    <Shield className="w-5 h-5 text-gray-400" />
                                                    <div>
                                                        <p className="text-sm font-medium text-gray-700">Account Status</p>
                                                        <span className={`px-3 py-1 text-xs font-semibold rounded-full mt-1 inline-block ${
                                                            selectedAccount.status === 'pending' 
                                                                ? 'bg-yellow-100 text-yellow-800'
                                                                : selectedAccount.status === 'active'
                                                                ? 'bg-green-100 text-green-800'
                                                                : 'bg-red-100 text-red-800'
                                                        }`}>
                                                            {selectedAccount.status.toUpperCase()}
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    )}

                                    {/* Documents Tab */}
                                    {activeTab === 'documents' && (
                                        <div className="space-y-6">
                                            {/* Document Verification Status */}
                                            <div className="bg-gray-50 rounded-lg p-4">
                                                <div className="flex items-center justify-between mb-4">
                                                    <h3 className="text-sm font-medium text-gray-700">Document Verification</h3>
                                                    <span className={`px-3 py-1 text-xs font-semibold rounded-full ${
                                                        hasAllDocuments(selectedAccount)
                                                            ? 'bg-green-100 text-green-800'
                                                            : 'bg-red-100 text-red-800'
                                                    }`}>
                                                        {hasAllDocuments(selectedAccount) ? 'All Documents Uploaded' : 'Missing Documents'}
                                                    </span>
                                                </div>
                                                <p className="text-sm text-gray-600">
                                                    Review all uploaded documents before approving the account.
                                                </p>
                                            </div>

                                            {/* Documents List */}
                                            <div className="space-y-4">
                                                {/* Profile Photo */}
                                                <div className={`border rounded-lg p-4 ${selectedAccount.holder_image ? 'border-green-200 bg-green-50' : 'border-red-200 bg-red-50'}`}>
                                                    <div className="flex items-center justify-between">
                                                        <div className="flex items-center gap-3">
                                                            <FileImage className={`w-5 h-5 ${selectedAccount.holder_image ? 'text-green-600' : 'text-red-600'}`} />
                                                            <div>
                                                                <p className="font-medium text-gray-900">Profile Photo</p>
                                                                <p className="text-sm text-gray-500">Customer's photograph</p>
                                                            </div>
                                                        </div>
                                                        {selectedAccount.holder_image ? (
                                                            <a 
                                                                href={`/storage/${selectedAccount.holder_image}`}
                                                                target="_blank"
                                                                className="flex items-center gap-1 px-3 py-1 text-sm text-blue-600 bg-white border border-blue-200 rounded-lg hover:bg-blue-50"
                                                            >
                                                                <ExternalLink className="w-3 h-3" />
                                                                View
                                                            </a>
                                                        ) : (
                                                            <span className="px-3 py-1 text-sm text-red-600 bg-white border border-red-200 rounded-lg">
                                                                Missing
                                                            </span>
                                                        )}
                                                    </div>
                                                </div>

                                                {/* Signature */}
                                                <div className={`border rounded-lg p-4 ${selectedAccount.holder_signature ? 'border-green-200 bg-green-50' : 'border-red-200 bg-red-50'}`}>
                                                    <div className="flex items-center justify-between">
                                                        <div className="flex items-center gap-3">
                                                            <PenTool className={`w-5 h-5 ${selectedAccount.holder_signature ? 'text-green-600' : 'text-red-600'}`} />
                                                            <div>
                                                                <p className="font-medium text-gray-900">Signature</p>
                                                                <p className="text-sm text-gray-500">Customer's signature</p>
                                                            </div>
                                                        </div>
                                                        {selectedAccount.holder_signature ? (
                                                            <a 
                                                                href={`/storage/${selectedAccount.holder_signature}`}
                                                                target="_blank"
                                                                className="flex items-center gap-1 px-3 py-1 text-sm text-blue-600 bg-white border border-blue-200 rounded-lg hover:bg-blue-50"
                                                            >
                                                                <ExternalLink className="w-3 h-3" />
                                                                View
                                                            </a>
                                                        ) : (
                                                            <span className="px-3 py-1 text-sm text-red-600 bg-white border border-red-200 rounded-lg">
                                                                Missing
                                                            </span>
                                                        )}
                                                    </div>
                                                </div>

                                                {/* ID Document */}
                                                <div className={`border rounded-lg p-4 ${selectedAccount.holder_id_image ? 'border-green-200 bg-green-50' : 'border-red-200 bg-red-50'}`}>
                                                    <div className="flex items-center justify-between">
                                                        <div className="flex items-center gap-3">
                                                            <BadgeCheck className={`w-5 h-5 ${selectedAccount.holder_id_image ? 'text-green-600' : 'text-red-600'}`} />
                                                            <div>
                                                                <p className="font-medium text-gray-900">ID Document</p>
                                                                <p className="text-sm text-gray-500">Government-issued ID card or passport</p>
                                                            </div>
                                                        </div>
                                                        {selectedAccount.holder_id_image ? (
                                                            <a 
                                                                href={`/storage/${selectedAccount.holder_id_image}`}
                                                                target="_blank"
                                                                className="flex items-center gap-1 px-3 py-1 text-sm text-blue-600 bg-white border border-blue-200 rounded-lg hover:bg-blue-50"
                                                            >
                                                                <ExternalLink className="w-3 h-3" />
                                                                View
                                                            </a>
                                                        ) : (
                                                            <span className="px-3 py-1 text-sm text-red-600 bg-white border border-red-200 rounded-lg">
                                                                Missing
                                                            </span>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    )}
                                </div>

                                {/* Modal Footer - Now only Approve and Close buttons */}
                                <div className="px-6 py-4 border-t bg-gray-50">
                                    <div className="flex gap-3">
                                        <button
                                            onClick={() => handleOpenConfirmFromDetails(selectedAccount)}
                                            disabled={processing}
                                            className="flex-1 flex items-center justify-center gap-2 px-4 py-3 text-sm font-medium text-white bg-green-600 rounded-lg hover:bg-green-700 disabled:opacity-50 transition-colors"
                                        >
                                            <CheckCircle className="w-4 h-4" />
                                            {processing ? 'Processing...' : 'Approve Account'}
                                        </button>
                                        <button
                                            onClick={closeDetailsModal}
                                            className="flex-1 flex items-center justify-center gap-2 px-4 py-3 text-sm font-medium text-gray-700 bg-white border rounded-lg hover:bg-gray-50 transition-colors"
                                        >
                                            <X className="w-4 h-4" />
                                            Close
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* Confirmation Modal */}
                {showConfirmModal && accountToAction && (
                    <div className="fixed inset-0 z-[60] overflow-y-auto">
                        <div 
                            className="fixed inset-0 bg-black/60 backdrop-blur-sm animate-in fade-in duration-300"
                            onClick={closeConfirmModal}
                        />
                        
                        <div className="flex min-h-full items-center justify-center p-4">
                            <div className="relative bg-white rounded-xl shadow-xl w-full max-w-md animate-in slide-in-from-bottom-2 duration-300">
                                {/* Modal Body */}
                                <div className="p-6 text-center">
                                    <div className="flex justify-center mb-4">
                                        <CheckCircle className="w-12 h-12 text-green-500" />
                                    </div>
                                    
                                    <h2 className="text-xl font-bold text-gray-900 mb-2">
                                        Approve Account
                                    </h2>
                                    
                                    <div className="mb-6">
                                        <p className="text-gray-600 mb-4">
                                            Are you sure you want to approve this account? The account will be activated immediately.
                                        </p>
                                        
                                        <div className="bg-gray-50 rounded-lg p-4 text-left">
                                            <div className="flex items-center gap-2 mb-2">
                                                <Info className="w-4 h-4 text-blue-500" />
                                                <p className="text-sm font-medium text-gray-700">Account Details:</p>
                                            </div>
                                            <div className="text-sm text-gray-600 space-y-1">
                                                <p><span className="font-medium">Account:</span> {accountToAction.account_number}</p>
                                                <p><span className="font-medium">Holder:</span> {accountToAction.holder_name}</p>
                                                <p><span className="font-medium">Balance:</span> {formatCurrency(accountToAction.current_balance)}</p>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex gap-3">
                                        <button
                                            onClick={closeConfirmModal}
                                            className="flex-1 px-4 py-3 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
                                        >
                                            Cancel
                                        </button>
                                        <button
                                            onClick={handleConfirmAction}
                                            disabled={processing}
                                            className="flex-1 flex items-center justify-center gap-2 px-4 py-3 text-sm font-medium text-white bg-green-600 rounded-lg hover:bg-green-700 disabled:opacity-50 transition-colors"
                                        >
                                            <CheckCircle className="w-4 h-4" />
                                            {processing ? 'Processing...' : 'Confirm Approval'}
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </AppLayout>
    );
}