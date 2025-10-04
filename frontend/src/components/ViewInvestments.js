import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import { Plus, Search, Filter, Trash2, Edit, ExternalLink, Phone } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from './ui/alert-dialog';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const ViewInvestments = () => {
  const [investments, setInvestments] = useState([]);
  const [familyMembers, setFamilyMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedMember, setSelectedMember] = useState('all');
  const [selectedType, setSelectedType] = useState('all');

  const investmentTypes = [
    'Mutual Funds',
    'Stocks',
    'Bonds',
    'Securities',
    'Fixed Deposits',
    'PPF',
    'Insurance Policies',
    'Real Estate',
    'Gold',
    'RBI Bonds',
    'Other Assets'
  ];

  const fetchInvestments = async (memberId = 'all', type = 'all') => {
    try {
      const params = new URLSearchParams();
      if (memberId && memberId !== 'all') params.append('member_id', memberId);
      if (type && type !== 'all') params.append('investment_type', type);
      
      const response = await axios.get(`${API}/investments?${params}`);
      setInvestments(response.data);
    } catch (error) {
      console.error('Failed to fetch investments:', error);
      toast.error('Failed to load investments');
    }
  };

  const fetchFamilyMembers = async () => {
    try {
      const response = await axios.get(`${API}/family-members`);
      setFamilyMembers(response.data);
    } catch (error) {
      console.error('Failed to fetch family members:', error);
      toast.error('Failed to load family members');
    }
  };

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      await Promise.all([
        fetchInvestments(),
        fetchFamilyMembers()
      ]);
      setLoading(false);
    };
    loadData();
  }, []);

  useEffect(() => {
    fetchInvestments(selectedMember, selectedType);
  }, [selectedMember, selectedType]);

  const handleDeleteInvestment = async (investmentId) => {
    try {
      await axios.delete(`${API}/investments/${investmentId}`);
      toast.success('Investment deleted successfully');
      fetchInvestments(selectedMember, selectedType);
    } catch (error) {
      console.error('Failed to delete investment:', error);
      toast.error('Failed to delete investment');
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const getMemberName = (memberId) => {
    const member = familyMembers.find(m => m.id === memberId);
    return member ? `${member.name} (${member.relationship})` : 'Unknown Member';
  };

  const filteredInvestments = investments.filter(investment =>
    investment.investment_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    investment.issued_by.toLowerCase().includes(searchTerm.toLowerCase()) ||
    investment.investment_type.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading investments...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="fade-in" data-testid="view-investments-page">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-4xl sm:text-5xl font-bold text-gray-900 mb-4">Investment Portfolio</h1>
          <p className="text-lg text-gray-600">View and manage all family investments</p>
        </div>
        <Link
          to="/add-investment"
          className="flex items-center space-x-2 px-6 py-3 bg-blue-600 text-white font-semibold rounded-xl hover:bg-blue-700 transition-colors duration-200"
          data-testid="add-new-investment-btn"
        >
          <Plus className="w-5 h-5" />
          <span>Add Investment</span>
        </Link>
      </div>

      {/* Filters */}
      <div className="glass-card p-6 mb-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Search Investments</label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <Input
                type="text"
                placeholder="Search by name, issuer..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 form-input"
                data-testid="search-investments-input"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Filter by Member</label>
            <Select value={selectedMember} onValueChange={setSelectedMember}>
              <SelectTrigger className="form-input" data-testid="filter-member-select">
                <SelectValue placeholder="All members" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All members</SelectItem>
                {familyMembers.map((member) => (
                  <SelectItem key={member.id} value={member.id}>
                    {member.name} ({member.relationship})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Filter by Type</label>
            <Select value={selectedType} onValueChange={setSelectedType}>
              <SelectTrigger className="form-input" data-testid="filter-type-select">
                <SelectValue placeholder="All types" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All types</SelectItem>
                {investmentTypes.map((type) => (
                  <SelectItem key={type} value={type}>
                    {type}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-end">
            <Button
              variant="outline"
              onClick={() => {
                setSearchTerm('');
                setSelectedMember('all');
                setSelectedType('all');
              }}
              className="w-full"
              data-testid="clear-filters-btn"
            >
              <Filter className="w-4 h-4 mr-2" />
              Clear Filters
            </Button>
          </div>
        </div>
      </div>

      {/* Investments List */}
      {filteredInvestments.length === 0 ? (
        <div className="glass-card p-12 text-center">
          <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Search className="w-12 h-12 text-gray-400" />
          </div>
          <h3 className="text-xl font-semibold text-gray-900 mb-2">
            {investments.length === 0 ? 'No Investments Found' : 'No Results Found'}
          </h3>
          <p className="text-gray-600 mb-6">
            {investments.length === 0 
              ? 'Start building your investment portfolio by adding your first investment.'
              : 'Try adjusting your search or filter criteria.'
            }
          </p>
          {investments.length === 0 && (
            <Link
              to="/add-investment"
              className="inline-flex items-center px-6 py-3 bg-blue-600 text-white font-semibold rounded-xl hover:bg-blue-700 transition-colors duration-200"
              data-testid="empty-state-add-investment"
            >
              <Plus className="w-5 h-5 mr-2" />
              Add Your First Investment
            </Link>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6">
          {filteredInvestments.map((investment) => (
            <div key={investment.id} className="investment-card p-6" data-testid={`investment-card-${investment.id}`}>
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h3 className="text-xl font-semibold text-gray-900 mb-1">{investment.investment_name}</h3>
                      <p className="text-gray-600">Issued by: {investment.issued_by}</p>
                      <p className="text-sm text-blue-600 font-medium">{getMemberName(investment.member_id)}</p>
                    </div>
                    <div className="text-right">
                      <span className="investment-type-badge">{investment.investment_type}</span>
                      <p className="text-2xl font-bold text-green-600 mt-2">{formatCurrency(investment.purchase_amount)}</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-4">
                    {investment.interest_rate && (
                      <div>
                        <p className="text-sm text-gray-500">Interest Rate</p>
                        <p className="font-semibold">{investment.interest_rate}%</p>
                      </div>
                    )}
                    {investment.interest_date && (
                      <div>
                        <p className="text-sm text-gray-500">Interest Date</p>
                        <p className="font-semibold">{new Date(investment.interest_date).toLocaleDateString()}</p>
                      </div>
                    )}
                    {investment.maturity_date && (
                      <div>
                        <p className="text-sm text-gray-500">Date of Maturity</p>
                        <p className="font-semibold">{new Date(investment.maturity_date).toLocaleDateString()}</p>
                      </div>
                    )}
                    {investment.month_of_interest && (
                      <div>
                        <p className="text-sm text-gray-500">Month of Interest</p>
                        <p className="font-semibold">{investment.month_of_interest}</p>
                      </div>
                    )}
                    {investment.contact_number && (
                      <div>
                        <p className="text-sm text-gray-500">Contact</p>
                        <div className="flex items-center space-x-1">
                          <Phone className="w-3 h-3 text-gray-400" />
                          <p className="font-semibold text-sm">{investment.contact_number}</p>
                        </div>
                      </div>
                    )}
                    {investment.other_details && (
                      <div>
                        <p className="text-sm text-gray-500">Other Details</p>
                        <p className="font-semibold text-sm">{investment.other_details}</p>
                      </div>
                    )}
                  </div>

                  {/* Additional Fields */}
                  {Object.keys(investment.additional_fields || {}).length > 0 && (
                    <div className="border-t pt-4">
                      <p className="text-sm font-medium text-gray-700 mb-2">Additional Information:</p>
                      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                        {Object.entries(investment.additional_fields).map(([key, value]) => (
                          <div key={key}>
                            <p className="text-sm text-gray-500">{key.replace('custom_field_', '').replace('_', ' ')}</p>
                            <p className="font-semibold text-sm">{value}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Actions */}
                <div className="flex items-center space-x-2 ml-4">
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button
                        variant="outline"
                        size="sm"
                        className="text-red-600 hover:text-red-700 hover:bg-red-50"
                        data-testid={`delete-investment-${investment.id}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Delete Investment</AlertDialogTitle>
                        <AlertDialogDescription>
                          Are you sure you want to delete "{investment.investment_name}"? This action cannot be undone.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction
                          onClick={() => handleDeleteInvestment(investment.id)}
                          className="bg-red-600 hover:bg-red-700"
                          data-testid={`confirm-delete-${investment.id}`}
                        >
                          Delete
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ViewInvestments;