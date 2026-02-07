import React, { useState, useEffect } from 'react';
import { useForm } from '@inertiajs/react';
import axios from 'axios';
import AppLayout from '@/Layouts/AppLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Loader2, Search, User, CreditCard, Calendar, DollarSign, CheckCircle, AlertCircle } from 'lucide-react';
import { formatCurrency } from '@/lib/utils';

const CreateAccountPage = () => {
    const [accountTypes, setAccountTypes] = useState([]);
    const [searchResults, setSearchResults] = useState([]);
    const [selectedHolder, setSelectedHolder] = useState(null);
    const [loading, setLoading] = useState(false);
    const [searching, setSearching] = useState(false);
    const [existingAccount, setExistingAccount] = useState(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [showResults, setShowResults] = useState(false);

    const { data, setData, post, processing, errors, reset } = useForm({
        account_holder_id: '',
        account_type_id: '',
        nickname: '',
        initial_deposit: '',
        opened_date: new Date().toISOString().split('T')[0],
    });

    // Load account types on mount
    useEffect(() => {
        fetchAccountTypes();
    }, []);

    const fetchAccountTypes = async () => {
        try {
            const response = await axios.get('/api/accounts/types');
            if (response.data.success) {
                setAccountTypes(response.data.data);
            }
        } catch (error) {
            console.error('Error fetching account types:', error);
        }
    };

    // Search account holders
    const handleSearch = async () => {
        if (searchQuery.length < 2) {
            setSearchResults([]);
            return;
        }

        setSearching(true);
        try {
            const response = await axios.get('/api/accounts/search-holders', {
                params: { search: searchQuery }
            });
            
            if (response.data.success) {
                setSearchResults(response.data.data);
                setShowResults(true);
            }
        } catch (error) {
            console.error('Error searching:', error);
        } finally {
            setSearching(false);
        }
    };

    // Select account holder
    const selectHolder = async (holder) => {
        setSelectedHolder(holder);
        setSearchQuery(`${holder.full_name} (${holder.id_number})`);
        setShowResults(false);
        setData('account_holder_id', holder.id);
        
        // Fetch full holder details
        try {
            const response = await axios.get(`/api/accounts/holder/${holder.id}`);
            if (response.data.success) {
                setSelectedHolder(response.data.data);
            }
        } catch (error) {
            console.error('Error fetching holder details:', error);
        }
    };

    // Check for existing account when account type is selected
    useEffect(() => {
        if (data.account_holder_id && data.account_type_id) {
            checkExistingAccount();
        } else {
            setExistingAccount(null);
        }
    }, [data.account_holder_id, data.account_type_id]);

    const checkExistingAccount = async () => {
        try {
            const response = await axios.post('/api/accounts/check-existing', {
                account_holder_id: data.account_holder_id,
                account_type_id: data.account_type_id
            });
            
            if (response.data.success) {
                setExistingAccount(response.data.data);
            }
        } catch (error) {
            console.error('Error checking existing account:', error);
        }
    };

    // Handle form submission
    const handleSubmit = (e) => {
        e.preventDefault();
        
        if (existingAccount?.exists) {
            alert('Account holder already has this account type. Please choose a different account type.');
            return;
        }

        post('/api/accounts/create', {
            onSuccess: (response) => {
                if (response.data.success) {
                    alert(`✅ Account Created Successfully!\n\nAccount Number: ${response.data.data.account.account_number}\nAccount Holder: ${response.data.data.account_holder.name}\nInitial Balance: ${formatCurrency(response.data.data.account.current_balance)}`);
                    
                    // Reset form
                    reset();
                    setSelectedHolder(null);
                    setSearchQuery('');
                    setExistingAccount(null);
                    setSearchResults([]);
                } else {
                    alert(`❌ Error: ${response.data.message}`);
                }
            },
            onError: (errors) => {
                if (errors.message) {
                    alert(`❌ Error: ${errors.message}`);
                } else {
                    alert('❌ An error occurred while creating the account');
                }
            }
        });
    };

    // Get selected account type
    const selectedAccountType = accountTypes.find(type => type.id == data.account_type_id);

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Create New Account</h1>
                    <p className="text-muted-foreground">
                        Create a new bank account for an existing customer
                    </p>
                </div>
            </div>

            {/* Main Form */}
            <div className="grid gap-6">
                {/* Account Holder Search Section */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <User className="h-5 w-5" />
                            Select Account Holder
                        </CardTitle>
                        <CardDescription>
                            Search for an existing customer to create an account for them
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="search">Search Customer</Label>
                            <div className="flex gap-2">
                                <Input
                                    id="search"
                                    placeholder="Search by name, ID number, email, or phone..."
                                    value={searchQuery}
                                    onChange={(e) => {
                                        setSearchQuery(e.target.value);
                                        if (e.target.value.length >= 2) {
                                            handleSearch();
                                        }
                                    }}
                                    onFocus={() => {
                                        if (searchResults.length > 0) {
                                            setShowResults(true);
                                        }
                                    }}
                                />
                                <Button 
                                    type="button" 
                                    variant="outline"
                                    onClick={handleSearch}
                                    disabled={searching || searchQuery.length < 2}
                                >
                                    {searching ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
                                </Button>
                            </div>
                        </div>

                        {/* Search Results */}
                        {showResults && searchResults.length > 0 && (
                            <div className="border rounded-lg divide-y max-h-60 overflow-y-auto">
                                {searchResults.map((holder) => (
                                    <div
                                        key={holder.id}
                                        className="p-3 hover:bg-muted cursor-pointer transition-colors"
                                        onClick={() => selectHolder(holder)}
                                    >
                                        <div className="font-medium">{holder.full_name}</div>
                                        <div className="text-sm text-muted-foreground">
                                            ID: {holder.id_number} • Email: {holder.email} • Phone: {holder.phone_number}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}

                        {/* Selected Holder Info */}
                        {selectedHolder && (
                            <div className="p-4 border rounded-lg bg-muted/50">
                                <div className="flex items-center justify-between mb-3">
                                    <h3 className="font-semibold">Selected Customer</h3>
                                    <Badge variant="outline">ID: {selectedHolder.id_number}</Badge>
                                </div>
                                
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                                    <div>
                                        <Label className="text-sm text-muted-foreground">Full Name</Label>
                                        <p className="font-medium">{selectedHolder.full_name}</p>
                                    </div>
                                    <div>
                                        <Label className="text-sm text-muted-foreground">Email</Label>
                                        <p className="font-medium">{selectedHolder.email}</p>
                                    </div>
                                    <div>
                                        <Label className="text-sm text-muted-foreground">Phone</Label>
                                        <p className="font-medium">{selectedHolder.phone_number}</p>
                                    </div>
                                    <div>
                                        <Label className="text-sm text-muted-foreground">Status</Label>
                                        <Badge variant={selectedHolder.is_active ? "default" : "destructive"}>
                                            {selectedHolder.is_active ? 'Active' : 'Inactive'}
                                        </Badge>
                                    </div>
                                </div>

                                {/* Existing Accounts */}
                                {selectedHolder.accounts && selectedHolder.accounts.length > 0 && (
                                    <div>
                                        <h4 className="font-medium mb-2">Existing Accounts</h4>
                                        <div className="space-y-2">
                                            {selectedHolder.accounts.map((account) => (
                                                <div key={account.id} className="flex items-center justify-between p-2 bg-background border rounded">
                                                    <div>
                                                        <span className="font-medium">{account.account_number}</span>
                                                        <span className="ml-2 text-sm text-muted-foreground">
                                                            ({account.account_type?.type_name})
                                                        </span>
                                                        {account.nickname && (
                                                            <span className="ml-2 text-sm">- {account.nickname}</span>
                                                        )}
                                                    </div>
                                                    <div className="flex items-center gap-2">
                                                        <Badge variant="outline">
                                                            {formatCurrency(account.current_balance)}
                                                        </Badge>
                                                        <Badge variant={account.status === 'active' ? "default" : "secondary"}>
                                                            {account.status}
                                                        </Badge>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}
                    </CardContent>
                </Card>

                {/* Account Details Section */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <CreditCard className="h-5 w-5" />
                            Account Details
                        </CardTitle>
                        <CardDescription>
                            Configure the new account settings
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        {/* Account Type */}
                        <div className="space-y-2">
                            <Label htmlFor="account_type_id">Account Type *</Label>
                            <Select
                                value={data.account_type_id}
                                onValueChange={(value) => setData('account_type_id', value)}
                                disabled={!selectedHolder}
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Select account type" />
                                </SelectTrigger>
                                <SelectContent>
                                    {accountTypes.map((type) => (
                                        <SelectItem key={type.id} value={type.id.toString()}>
                                            <div className="flex items-center justify-between w-full">
                                                <span>{type.type_name}</span>
                                                <span className="text-sm text-muted-foreground">
                                                    Min: {formatCurrency(type.minimum_balance)}
                                                </span>
                                            </div>
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            {errors.account_type_id && (
                                <p className="text-sm text-destructive">{errors.account_type_id}</p>
                            )}

                            {/* Account Type Details */}
                            {selectedAccountType && (
                                <div className="p-3 border rounded-lg bg-muted/30">
                                    <h4 className="font-medium mb-2">{selectedAccountType.type_name} Details</h4>
                                    <div className="grid grid-cols-2 gap-3 text-sm">
                                        <div>
                                            <span className="text-muted-foreground">Minimum Balance:</span>
                                            <p className="font-medium">{formatCurrency(selectedAccountType.minimum_balance)}</p>
                                        </div>
                                        <div>
                                            <span className="text-muted-foreground">Interest Rate:</span>
                                            <p className="font-medium">{selectedAccountType.interest_rate}%</p>
                                        </div>
                                        <div>
                                            <span className="text-muted-foreground">Withdrawal Limit:</span>
                                            <p className="font-medium">{formatCurrency(selectedAccountType.withdrawal_limit)}</p>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Duplicate Account Warning */}
                        {existingAccount?.exists && (
                            <Alert variant="destructive">
                                <AlertCircle className="h-4 w-4" />
                                <AlertDescription>
                                    This customer already has an active {accountTypes.find(t => t.id == data.account_type_id)?.type_name} account.
                                    {existingAccount.account && (
                                        <div className="mt-1">
                                            Account: {existingAccount.account.account_number} 
                                            ({formatCurrency(existingAccount.account.current_balance)})
                                        </div>
                                    )}
                                </AlertDescription>
                            </Alert>
                        )}

                        {/* Account Nickname */}
                        <div className="space-y-2">
                            <Label htmlFor="nickname">Account Nickname (Optional)</Label>
                            <Input
                                id="nickname"
                                placeholder="e.g., Personal Savings, Business Account"
                                value={data.nickname}
                                onChange={(e) => setData('nickname', e.target.value)}
                                disabled={!selectedHolder}
                            />
                            <p className="text-sm text-muted-foreground">
                                A friendly name to identify this account
                            </p>
                        </div>

                        {/* Initial Deposit */}
                        <div className="space-y-2">
                            <Label htmlFor="initial_deposit">
                                Initial Deposit *
                                {selectedAccountType && (
                                    <span className="ml-2 text-sm text-muted-foreground">
                                        (Minimum: {formatCurrency(selectedAccountType.minimum_balance)})
                                    </span>
                                )}
                            </Label>
                            <div className="relative">
                                <DollarSign className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                                <Input
                                    id="initial_deposit"
                                    type="number"
                                    min="0"
                                    step="0.01"
                                    placeholder="0.00"
                                    className="pl-10"
                                    value={data.initial_deposit}
                                    onChange={(e) => setData('initial_deposit', e.target.value)}
                                    disabled={!selectedHolder}
                                />
                            </div>
                            {errors.initial_deposit && (
                                <p className="text-sm text-destructive">{errors.initial_deposit}</p>
                            )}
                        </div>

                        {/* Opening Date */}
                        <div className="space-y-2">
                            <Label htmlFor="opened_date">
                                <Calendar className="inline h-4 w-4 mr-2" />
                                Account Opening Date *
                            </Label>
                            <Input
                                id="opened_date"
                                type="date"
                                value={data.opened_date}
                                onChange={(e) => setData('opened_date', e.target.value)}
                                disabled={!selectedHolder}
                            />
                            {errors.opened_date && (
                                <p className="text-sm text-destructive">{errors.opened_date}</p>
                            )}
                        </div>

                        {/* Account Summary */}
                        {selectedHolder && selectedAccountType && data.initial_deposit && !existingAccount?.exists && (
                            <Alert>
                                <CheckCircle className="h-4 w-4" />
                                <AlertDescription>
                                    <div className="font-medium mb-2">Ready to Create Account</div>
                                    <div className="grid grid-cols-2 gap-3 text-sm">
                                        <div>
                                            <span className="text-muted-foreground">Customer:</span>
                                            <p>{selectedHolder.full_name}</p>
                                        </div>
                                        <div>
                                            <span className="text-muted-foreground">Account Type:</span>
                                            <p>{selectedAccountType.type_name}</p>
                                        </div>
                                        <div>
                                            <span className="text-muted-foreground">Initial Deposit:</span>
                                            <p className="font-bold">{formatCurrency(data.initial_deposit)}</p>
                                        </div>
                                        <div>
                                            <span className="text-muted-foreground">Opening Date:</span>
                                            <p>{data.opened_date}</p>
                                        </div>
                                    </div>
                                </AlertDescription>
                            </Alert>
                        )}
                    </CardContent>
                </Card>

                {/* Form Actions */}
                <Card>
                    <CardContent className="pt-6">
                        <div className="flex justify-between">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => {
                                    reset();
                                    setSelectedHolder(null);
                                    setSearchQuery('');
                                    setExistingAccount(null);
                                    setSearchResults([]);
                                    setShowResults(false);
                                }}
                                disabled={processing}
                            >
                                Clear Form
                            </Button>
                            <Button
                                onClick={handleSubmit}
                                disabled={
                                    processing || 
                                    !selectedHolder || 
                                    !data.account_type_id || 
                                    !data.initial_deposit || 
                                    !data.opened_date ||
                                    existingAccount?.exists
                                }
                            >
                                {processing ? (
                                    <>
                                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                        Creating Account...
                                    </>
                                ) : (
                                    'Create Account'
                                )}
                            </Button>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
};

CreateAccountPage.layout = page => (
    <AppLayout 
        children={page} 
        title="Create New Account"
        breadcrumbs={[
            { label: 'Dashboard', href: '/' },
            { label: 'Create Account', href: '/create-accounts' }
        ]}
    />
);

export default CreateAccountPage;