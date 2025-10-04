import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { Save, ArrowLeft, Plus } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const AddInvestment = () => {
  const navigate = useNavigate();
  const [familyMembers, setFamilyMembers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    member_id: '',
    investment_name: '',
    issued_by: '',
    investment_type: '',
    purchase_amount: '',
    purchase_date: '',
    interest_rate: '',
    maturity_date: '',
    month_of_interest: '',
    contact_number: '',
    other_details: '',
    additional_fields: {}
  });

  const months = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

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

  const fetchFamilyMembers = async () => {
    try {
      const response = await axios.get(`${API}/family-members`);
      console.log('Family members loaded:', response.data);
      setFamilyMembers(response.data);
    } catch (error) {
      console.error('Failed to fetch family members:', error);
      toast.error('Failed to load family members');
    }
  };

  useEffect(() => {
    fetchFamilyMembers();
  }, []);

  const handleInputChange = (field, value) => {
    console.log(`📝 Field changed: ${field} = "${value}"`);
    setFormData(prev => {
      const newData = {
        ...prev,
        [field]: value
      };
      console.log('📊 Updated form data:', newData);
      return newData;
    });
  };

  const handleAdditionalFieldChange = (key, value) => {
    setFormData(prev => ({
      ...prev,
      additional_fields: {
        ...prev.additional_fields,
        [key]: value
      }
    }));
  };

  const addAdditionalField = () => {
    const fieldName = prompt("Enter field name (e.g., 'Folio Number', 'Policy Number'):");
    if (fieldName && fieldName.trim()) {
      const key = fieldName.trim();
      setFormData(prev => ({
        ...prev,
        additional_fields: {
          ...prev.additional_fields,
          [key]: ''
        }
      }));
    }
  };

  const removeAdditionalField = (key) => {
    if (window.confirm(`Remove field "${key}"?`)) {
      setFormData(prev => {
        const { [key]: removed, ...rest } = prev.additional_fields;
        return {
          ...prev,
          additional_fields: rest
        };
      });
    }
  };

  const updateFieldName = (oldKey, newKey) => {
    if (newKey && newKey.trim() && newKey !== oldKey) {
      const value = formData.additional_fields[oldKey];
      setFormData(prev => {
        const newFields = { ...prev.additional_fields };
        delete newFields[oldKey];
        newFields[newKey.trim()] = value;
        return {
          ...prev,
          additional_fields: newFields
        };
      });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    console.log('🚀 SUBMIT TRIGGERED');
    console.log('📝 Form data on submit:', formData);
    
    // Check each required field individually
    const requiredFields = {
      member_id: formData.member_id,
      investment_name: formData.investment_name,
      issued_by: formData.issued_by,
      investment_type: formData.investment_type,
      purchase_amount: formData.purchase_amount
    };
    
    console.log('🔍 Required fields check:', requiredFields);
    
    const missingFields = Object.entries(requiredFields)
      .filter(([key, value]) => !value)
      .map(([key]) => key);
    
    if (missingFields.length > 0) {
      console.log('❌ Validation failed - missing fields:', missingFields);
      toast.error(`Please fill in: ${missingFields.join(', ')}`);
      return;
    }

    console.log('✅ Validation passed');
    setLoading(true);
    
    try {
      const submitData = {
        ...formData,
        purchase_amount: parseFloat(formData.purchase_amount),
        interest_rate: formData.interest_rate ? parseFloat(formData.interest_rate) : null,
      };

      console.log('📤 Submitting data to API:', submitData);
      const response = await axios.post(`${API}/investments`, submitData);
      console.log('✅ API Response:', response.data);
      toast.success('Investment added successfully!');
      navigate('/investments');
    } catch (error) {
      console.error('❌ API Error:', error);
      console.log('📄 Error response:', error.response?.data);
      console.log('🔢 Error status:', error.response?.status);
      toast.error(`Failed to add investment: ${error.response?.data?.detail || error.message}`);
    } finally {
      setLoading(false);
      console.log('🏁 Submit process completed');
    }
  };

  return (
    <div className="fade-in" data-testid="add-investment-page">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-4xl sm:text-5xl font-bold text-gray-900 mb-4">Add New Investment</h1>
          <p className="text-lg text-gray-600">Record a new investment for your family portfolio</p>
        </div>
        <Button
          variant="outline"
          onClick={() => navigate('/')}
          className="flex items-center space-x-2"
          data-testid="back-to-dashboard-btn"
        >
          <ArrowLeft className="w-4 h-4" />
          <span className="hidden sm:inline">Back to Dashboard</span>
        </Button>
      </div>

      <div className="glass-card p-8">
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Family Member Selection */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <Label htmlFor="member_id" className="text-sm font-medium text-gray-700 mb-2 block">
                Family Member *
              </Label>
              <select
                id="member_id"
                value={formData.member_id}
                onChange={(e) => handleInputChange('member_id', e.target.value)}
                className="form-input w-full p-3 border border-gray-300 rounded-lg"
                required
                data-testid="member-select"
              >
                <option value="">Select family member</option>
                {familyMembers.map((member) => (
                  <option key={member.id} value={member.id}>
                    {member.name} ({member.relationship})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <Label htmlFor="investment_type" className="text-sm font-medium text-gray-700 mb-2 block">
                Investment Type *
              </Label>
              <select
                id="investment_type"
                value={formData.investment_type}
                onChange={(e) => handleInputChange('investment_type', e.target.value)}
                className="form-input w-full p-3 border border-gray-300 rounded-lg"
                required
                data-testid="investment-type-select"
              >
                <option value="">Select investment type</option>
                {investmentTypes.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Basic Investment Details */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <Label htmlFor="investment_name" className="text-sm font-medium text-gray-700 mb-2 block">
                Investment Name *
              </Label>
              <Input
                id="investment_name"
                type="text"
                value={formData.investment_name}
                onChange={(e) => handleInputChange('investment_name', e.target.value)}
                placeholder="e.g., HDFC Top 100 Fund"
                className="form-input"
                required
                data-testid="investment-name-input"
              />
            </div>

            <div>
              <Label htmlFor="issued_by" className="text-sm font-medium text-gray-700 mb-2 block">
                Issued By *
              </Label>
              <Input
                id="issued_by"
                type="text"
                value={formData.issued_by}
                onChange={(e) => handleInputChange('issued_by', e.target.value)}
                placeholder="e.g., HDFC Mutual Fund"
                className="form-input"
                required
                data-testid="issued-by-input"
              />
            </div>
          </div>

          {/* Financial Details */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <Label htmlFor="purchase_amount" className="text-sm font-medium text-gray-700 mb-2 block">
                Purchase Amount (₹) *
              </Label>
              <Input
                id="purchase_amount"
                type="number"
                step="0.01"
                min="0"
                value={formData.purchase_amount}
                onChange={(e) => handleInputChange('purchase_amount', e.target.value)}
                placeholder="50000"
                className="form-input"
                required
                data-testid="purchase-amount-input"
              />
            </div>

            <div>
              <Label htmlFor="interest_rate" className="text-sm font-medium text-gray-700 mb-2 block">
                Interest Rate (%)
              </Label>
              <Input
                id="interest_rate"
                type="number"
                step="0.01"
                min="0"
                value={formData.interest_rate}
                onChange={(e) => handleInputChange('interest_rate', e.target.value)}
                placeholder="12.5"
                className="form-input"
                data-testid="interest-rate-input"
              />
            </div>
          </div>

          {/* Date and Interest Details */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <Label htmlFor="purchase_date" className="text-sm font-medium text-gray-700 mb-2 block">
                Date of Purchase
              </Label>
              <Input
                id="purchase_date"
                type="date"
                value={formData.purchase_date}
                onChange={(e) => handleInputChange('purchase_date', e.target.value)}
                className="form-input"
                data-testid="purchase-date-input"
              />
            </div>

            <div>
              <Label htmlFor="maturity_date" className="text-sm font-medium text-gray-700 mb-2 block">
                Date of Maturity
              </Label>
              <Input
                id="maturity_date"
                type="date"
                value={formData.maturity_date}
                onChange={(e) => handleInputChange('maturity_date', e.target.value)}
                className="form-input"
                data-testid="maturity-date-input"
              />
            </div>

            <div>
              <Label htmlFor="month_of_interest" className="text-sm font-medium text-gray-700 mb-2 block">
                Month of Interest
              </Label>
              <select
                id="month_of_interest"
                value={formData.month_of_interest}
                onChange={(e) => handleInputChange('month_of_interest', e.target.value)}
                className="form-input w-full p-3 border border-gray-300 rounded-lg"
                data-testid="month-of-interest-select"
              >
                <option value="">Select month</option>
                {months.map((month) => (
                  <option key={month} value={month}>
                    {month}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Contact Details */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <Label htmlFor="contact_number" className="text-sm font-medium text-gray-700 mb-2 block">
                Contact Number
              </Label>
              <Input
                id="contact_number"
                type="tel"
                value={formData.contact_number}
                onChange={(e) => handleInputChange('contact_number', e.target.value)}
                placeholder="+91 9876543210"
                className="form-input"
                data-testid="contact-number-input"
              />
            </div>

            <div>
              <Label htmlFor="other_details" className="text-sm font-medium text-gray-700 mb-2 block">
                Other Details
              </Label>
              <Input
                id="other_details"
                type="text"
                value={formData.other_details}
                onChange={(e) => handleInputChange('other_details', e.target.value)}
                placeholder="Any additional information, notes, or details"
                className="form-input"
                data-testid="other-details-input"
              />
            </div>
          </div>

          {/* Additional Fields */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <Label className="text-sm font-medium text-gray-700">Custom Fields</Label>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={addAdditionalField}
                className="flex items-center space-x-2"
                data-testid="add-additional-field-btn"
              >
                <Plus className="w-4 h-4" />
                <span>Add Custom Field</span>
              </Button>
            </div>

            {Object.entries(formData.additional_fields).map(([key, value]) => (
              <div key={key} className="bg-gray-50 rounded-lg p-4 mb-4 border">
                <div className="flex items-center justify-between mb-2">
                  <Input
                    type="text"
                    value={key}
                    onChange={(e) => updateFieldName(key, e.target.value)}
                    onBlur={(e) => updateFieldName(key, e.target.value)}
                    className="form-input font-medium max-w-xs"
                    placeholder="Field name"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => removeAdditionalField(key)}
                    className="text-red-600 hover:text-red-700 hover:bg-red-50"
                  >
                    Remove
                  </Button>
                </div>
                <Input
                  type="text"
                  placeholder="Enter value"
                  value={value}
                  onChange={(e) => handleAdditionalFieldChange(key, e.target.value)}
                  className="form-input"
                />
              </div>
            ))}

            {Object.keys(formData.additional_fields).length === 0 && (
              <div className="text-center py-8 text-gray-500 border-2 border-dashed border-gray-300 rounded-lg">
                <p className="mb-2">No custom fields added yet</p>
                <p className="text-sm">Click "Add Custom Field" to add fields like Folio Number, Policy Number, etc.</p>
              </div>
            )}
          </div>

          {/* Submit Button */}
          <div className="flex justify-end space-x-4 pt-6">
            <Button
              type="button"
              variant="outline"
              onClick={() => navigate('/investments')}
              data-testid="cancel-btn"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={loading}
              className="flex items-center space-x-2"
              data-testid="save-investment-btn"
            >
              {loading ? (
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
              ) : (
                <Save className="w-4 h-4" />
              )}
              <span>{loading ? 'Saving...' : 'Save Investment'}</span>
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddInvestment;