import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import { Plus, Search, Filter, Trash2, Phone, Table, Grid } from 'lucide-react';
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
  const [viewMode, setViewMode] = useState('cards'); // 'cards' or 'table'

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

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-IN');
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
        <div className="flex items-center space-x-4">
          {/* View Mode Toggle */}
          <div className="flex items-center bg-gray-100 rounded-lg p-1">
            <Button
              variant={viewMode === 'cards' ? 'default' : 'ghost'}
              size="sm"
              onClick={() => setViewMode('cards')}
              className="flex items-center space-x-2"
              data-testid="cards-view-btn"
            >
              <Grid className="w-4 h-4" />
              <span className="hidden sm:inline">Cards</span>
            </Button>
            <Button
              variant={viewMode === 'table' ? 'default' : 'ghost'}
              size="sm"
              onClick={() => setViewMode('table')}
              className="flex items-center space-x-2"
              data-testid="table-view-btn"
            >
              <Table className="w-4 h-4" />
              <span className="hidden sm:inline">Table</span>
            </Button>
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
            <label className="block text-sm font-medium text-gray-700 mb-2">Filter by Investor</label>
            <select
              value={selectedMember}
              onChange={(e) => setSelectedMember(e.target.value)}
              className="w-full p-3 border border-gray-300 rounded-lg bg-white"
              data-testid="filter-member-select"
            >
              <option value="all">All investors</option>
              {familyMembers.map((member) => (
                <option key={member.id} value={member.id}>
                  {member.name} ({member.relationship})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Filter by Type</label>
            <select
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value)}
              className="w-full p-3 border border-gray-300 rounded-lg bg-white"
              data-testid="filter-type-select"
            >
              <option value="all">All types</option>
              {investmentTypes.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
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

      {/* Results */}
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
      ) : viewMode === 'table' ? (
        /* Table View */
        <div className="glass-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full" data-testid="investments-table">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Investment Details</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Investor</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Type</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Amount</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Purchase Date</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Maturity Date</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Interest Rate</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Contact</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredInvestments.map((investment) => (
                  <tr key={investment.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div>
                        <div className="text-sm font-medium text-gray-900">{investment.investment_name}</div>
                        <div className="text-sm text-gray-500">Issued by: {investment.issued_by}</div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {getMemberName(investment.member_id)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="investment-type-badge">{investment.investment_type}</span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-green-600">
                      {formatCurrency(investment.purchase_amount)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {formatDate(investment.purchase_date)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {formatDate(investment.maturity_date)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {investment.interest_rate ? `${investment.interest_rate}%` : 'N/A'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {investment.contact_number ? (
                        <div className="flex items-center space-x-1">
                          <Phone className="w-3 h-3 text-gray-400" />
                          <span>{investment.contact_number}</span>
                        </div>
                      ) : 'N/A'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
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
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* Card View */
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
                    {investment.purchase_date && (
                      <div>
                        <p className="text-sm text-gray-500">Date of Purchase</p>
                        <p className="font-semibold">{formatDate(investment.purchase_date)}</p>
                      </div>
                    )}
                    {investment.interest_rate && (
                      <div>
                        <p className="text-sm text-gray-500">Interest Rate</p>
                        <p className="font-semibold">{investment.interest_rate}%</p>
                      </div>
                    )}
                    {investment.maturity_date && (
                      <div>
                        <p className="text-sm text-gray-500">Date of Maturity</p>
                        <p className="font-semibold">{formatDate(investment.maturity_date)}</p>
                      </div>
                    )}
                    {investment.interest_date && (
                      <div>
                        <p className="text-sm text-gray-500">Date of Interest</p>
                        <p className="font-semibold">{formatDate(investment.interest_date)}</p>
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
                      <p className="text-sm font-medium text-gray-700 mb-2">Custom Fields:</p>
                      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                        {Object.entries(investment.additional_fields).map(([key, value]) => (
                          <div key={key}>
                            <p className="text-sm text-gray-500">{key}</p>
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