import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Plus, Trash2, Users, TrendingUp, Edit, Upload, Phone, Mail, User, Calendar } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from './ui/alert-dialog';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const FamilyMembers = () => {
  const [familyMembers, setFamilyMembers] = useState([]);
  const [memberStats, setMemberStats] = useState({});
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [editingMember, setEditingMember] = useState(null);

  // Form state for new member
  const [formData, setFormData] = useState({
    name: '',
    birth_date: '',
    age: '',
    pan_number: '',
    phone_number: '',
    email: '',
    occupation: '',
    address: '',
    photo_url: '',
    custom_fields: {}
  });

  const fetchFamilyMembers = async () => {
    try {
      const response = await axios.get(`${API}/family-members`);
      setFamilyMembers(response.data);
    } catch (error) {
      console.error('Failed to fetch family members:', error);
      toast.error('Failed to load investors');
    }
  };

  const fetchMemberStats = async () => {
    try {
      const response = await axios.get(`${API}/dashboard/stats`);
      setMemberStats(response.data.member_breakdown);
    } catch (error) {
      console.error('Failed to fetch member stats:', error);
    }
  };

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      // Force fresh data by adding timestamp to prevent caching
      const timestamp = new Date().getTime();
      const response = await axios.get(`${API}/family-members?_t=${timestamp}`);
      setFamilyMembers(response.data);
      
      await fetchMemberStats();
      setLoading(false);
    };
    loadData();
  }, []);

  const resetForm = () => {
    setFormData({
      name: '',
      birth_date: '',
      age: '',
      pan_number: '',
      phone_number: '',
      email: '',
      occupation: '',
      address: '',
      photo_url: '',
      custom_fields: {}
    });
  };

  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleAddMember = async () => {
    if (!formData.name.trim()) {
      toast.error('Please enter the investor name');
      return;
    }

    try {
      const submitData = {
        name: formData.name,
        relationship: 'Self', // Hidden from user but required by backend
        birth_date: formData.birth_date || null,
        age: formData.age ? parseInt(formData.age) : null,
        pan_number: formData.pan_number || null,
        photo_url: formData.photo_url || null,
        address: formData.address || null,
        phone_number: formData.phone_number || null,
        email: formData.email || null,
        occupation: formData.occupation || null,
        additional_info: formData.custom_fields
      };

      console.log('Adding investor:', submitData);
      await axios.post(`${API}/family-members`, submitData);
      toast.success('Investor added successfully!');
      resetForm();
      setIsDialogOpen(false);
      fetchFamilyMembers();
      fetchMemberStats();
    } catch (error) {
      console.error('Failed to add investor:', error);
      toast.error('Failed to add investor. Please try again.');
    }
  };

  const handleEditMember = (member) => {
    setEditingMember({
      id: member.id,
      name: member.name || '',
      birth_date: member.birth_date || '',
      age: member.age ? member.age.toString() : '',
      pan_number: member.pan_number || '',
      photo_url: member.photo_url || '',
      address: member.address || '',
      phone_number: member.phone_number || '',
      email: member.email || '',
      occupation: member.occupation || '',
      custom_fields: member.additional_info || {}
    });
    setIsEditDialogOpen(true);
  };

  const handleUpdateMember = async () => {
    if (!editingMember.name.trim()) {
      toast.error('Please enter the investor name');
      return;
    }

    try {
      const submitData = {
        name: editingMember.name,
        relationship: 'Self',
        birth_date: editingMember.birth_date || null,
        age: editingMember.age ? parseInt(editingMember.age) : null,
        pan_number: editingMember.pan_number || null,
        photo_url: editingMember.photo_url || null,
        address: editingMember.address || null,
        phone_number: editingMember.phone_number || null,
        email: editingMember.email || null,
        occupation: editingMember.occupation || null,
        additional_info: editingMember.custom_fields
      };

      console.log('Updating investor:', submitData);
      await axios.put(`${API}/family-members/${editingMember.id}`, submitData);
      toast.success('Investor updated successfully!');
      setIsEditDialogOpen(false);
      setEditingMember(null);
      fetchFamilyMembers();
      fetchMemberStats();
    } catch (error) {
      console.error('Failed to update investor:', error);
      toast.error('Failed to update investor. Please try again.');
    }
  };

  const handleDeleteMember = async (memberId, memberName) => {
    try {
      console.log('Checking investments for investor ID:', memberId);
      
      // First check if investor has any investments
      const investmentsResponse = await axios.get(`${API}/investments?member_id=${memberId}`);
      
      if (investmentsResponse.data && investmentsResponse.data.length > 0) {
        toast.error(`Cannot delete ${memberName}. This investor is linked with ${investmentsResponse.data.length} investment(s). Please delete the investments first.`);
        return;
      }
      
      console.log('Deleting investor ID:', memberId);
      await axios.delete(`${API}/family-members/${memberId}`);
      
      // Immediately update the UI by removing from state
      setFamilyMembers(prevMembers => 
        prevMembers.filter(member => member.id !== memberId)
      );
      
      // Update stats by removing this member
      setMemberStats(prevStats => {
        const { [memberId]: removed, ...remainingStats } = prevStats;
        return remainingStats;
      });
      
      toast.success(`${memberName} deleted successfully`);
      
      // Also refresh from server to ensure consistency
      setTimeout(() => {
        fetchFamilyMembers();
        fetchMemberStats();
      }, 500);
      
    } catch (error) {
      console.error('Failed to delete investor:', error);
      if (error.response && error.response.status === 404) {
        // If not found, remove from UI anyway since it doesn't exist
        setFamilyMembers(prevMembers => 
          prevMembers.filter(member => member.id !== memberId)
        );
        toast.success(`${memberName} removed from display`);
      } else {
        toast.error(`Failed to delete ${memberName}. Please try again.`);
      }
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

  const getMemberStats = (memberId) => {
    return memberStats[memberId] || { count: 0, total_amount: 0 };
  };

  const calculateAge = (birthDate) => {
    if (!birthDate) return '';
    const today = new Date();
    const birth = new Date(birthDate);
    let age = today.getFullYear() - birth.getFullYear();
    const monthDiff = today.getMonth() - birth.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
      age--;
    }
    return age.toString();
  };

  const handleBirthDateChange = (value, isEdit = false) => {
    const age = calculateAge(value);
    if (isEdit) {
      setEditingMember(prev => ({
        ...prev,
        birth_date: value,
        age: age
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        birth_date: value,
        age: age
      }));
    }
  };

  const addCustomField = (isEdit = false) => {
    const fieldName = prompt("Enter field name (e.g., 'Aadhar Number', 'Voter ID'):");
    if (fieldName && fieldName.trim()) {
      const key = fieldName.trim();
      if (isEdit) {
        setEditingMember(prev => ({
          ...prev,
          custom_fields: {
            ...prev.custom_fields,
            [key]: ''
          }
        }));
      } else {
        setFormData(prev => ({
          ...prev,
          custom_fields: {
            ...prev.custom_fields,
            [key]: ''
          }
        }));
      }
    }
  };

  const removeCustomField = (key, isEdit = false) => {
    if (window.confirm(`Remove field "${key}"?`)) {
      if (isEdit) {
        setEditingMember(prev => {
          const { [key]: removed, ...rest } = prev.custom_fields;
          return {
            ...prev,
            custom_fields: rest
          };
        });
      } else {
        setFormData(prev => {
          const { [key]: removed, ...rest } = prev.custom_fields;
          return {
            ...prev,
            custom_fields: rest
          };
        });
      }
    }
  };

  const handleCustomFieldChange = (key, value, isEdit = false) => {
    if (isEdit) {
      setEditingMember(prev => ({
        ...prev,
        custom_fields: {
          ...prev.custom_fields,
          [key]: value
        }
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        custom_fields: {
          ...prev.custom_fields,
          [key]: value
        }
      }));
    }
  };

  const handlePhotoUpload = (event, isEdit = false) => {
    const file = event.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        toast.error('Photo size should be less than 5MB');
        return;
      }

      const reader = new FileReader();
      reader.onload = (e) => {
        const photoUrl = e.target.result;
        if (isEdit) {
          setEditingMember(prev => ({ ...prev, photo_url: photoUrl }));
        } else {
          setFormData(prev => ({ ...prev, photo_url: photoUrl }));
        }
        toast.success('Photo uploaded successfully');
      };
      reader.readAsDataURL(file);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading investors...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="fade-in" data-testid="family-members-page">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-4xl sm:text-5xl font-bold text-gray-900 mb-4">Name of Investors</h1>
          <p className="text-lg text-gray-600">Manage your investors and their investment portfolios</p>
        </div>
        <div className="flex items-center space-x-3">
          <Button
            variant="outline"
            onClick={() => {
              fetchFamilyMembers();
              fetchMemberStats();
              toast.success('Refreshed investors list');
            }}
            className="flex items-center space-x-2"
          >
            <TrendingUp className="w-4 h-4" />
            <span>Refresh</span>
          </Button>
          
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button className="flex items-center space-x-2" data-testid="add-member-btn">
                <Plus className="w-5 h-5" />
                <span>Add Investor</span>
              </Button>
            </DialogTrigger>
          <DialogContent className="sm:max-w-4xl">
            <DialogHeader>
              <DialogTitle>Add New Investor</DialogTitle>
              <DialogDescription>
                Add a new investor to track their investments.
              </DialogDescription>
            </DialogHeader>
            
            <div className="space-y-6 max-h-96 overflow-y-auto">
              {/* Name Field */}
              <div>
                <Label className="text-sm font-medium text-gray-700 mb-2 block">
                  Name of Investor *
                </Label>
                <Input
                  type="text"
                  value={formData.name}
                  onChange={(e) => handleInputChange('name', e.target.value)}
                  placeholder="Enter full name"
                  className="w-full p-3 border border-gray-300 rounded-lg"
                  data-testid="member-name-input"
                />
              </div>

              {/* Photo Upload */}
              <div>
                <Label className="text-sm font-medium text-gray-700 mb-2 block">
                  Photo
                </Label>
                <div className="flex items-center space-x-4">
                  {formData.photo_url && (
                    <div className="w-20 h-20 border rounded-lg overflow-hidden">
                      <img 
                        src={formData.photo_url} 
                        alt="Preview" 
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}
                  <div className="flex-1">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handlePhotoUpload(e, false)}
                      className="hidden"
                      id="photo-upload"
                    />
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => document.getElementById('photo-upload').click()}
                      className="flex items-center space-x-2"
                    >
                      <Upload className="w-4 h-4" />
                      <span>Upload Photo</span>
                    </Button>
                  </div>
                </div>
              </div>

              {/* Personal Details */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <Label className="text-sm font-medium text-gray-700 mb-2 block">
                    Birth Date
                  </Label>
                  <Input
                    type="date"
                    value={formData.birth_date}
                    onChange={(e) => handleBirthDateChange(e.target.value, false)}
                    className="w-full p-3 border border-gray-300 rounded-lg"
                  />
                </div>

                <div>
                  <Label className="text-sm font-medium text-gray-700 mb-2 block">
                    Age
                  </Label>
                  <Input
                    type="number"
                    min="0"
                    max="120"
                    value={formData.age}
                    onChange={(e) => handleInputChange('age', e.target.value)}
                    placeholder="Age in years"
                    className="w-full p-3 border border-gray-300 rounded-lg"
                  />
                </div>

                <div>
                  <Label className="text-sm font-medium text-gray-700 mb-2 block">
                    PAN Number
                  </Label>
                  <Input
                    type="text"
                    value={formData.pan_number}
                    onChange={(e) => handleInputChange('pan_number', e.target.value.toUpperCase())}
                    placeholder="ABCDE1234F"
                    className="w-full p-3 border border-gray-300 rounded-lg"
                    maxLength="10"
                  />
                </div>
              </div>

              {/* Contact Information */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label className="text-sm font-medium text-gray-700 mb-2 block">
                    Phone Number
                  </Label>
                  <Input
                    type="tel"
                    value={formData.phone_number}
                    onChange={(e) => handleInputChange('phone_number', e.target.value)}
                    placeholder="+91 9876543210"
                    className="w-full p-3 border border-gray-300 rounded-lg"
                  />
                </div>

                <div>
                  <Label className="text-sm font-medium text-gray-700 mb-2 block">
                    Email Address
                  </Label>
                  <Input
                    type="email"
                    value={formData.email}
                    onChange={(e) => handleInputChange('email', e.target.value)}
                    placeholder="email@example.com"
                    className="w-full p-3 border border-gray-300 rounded-lg"
                  />
                </div>
              </div>

              {/* Additional Information */}
              <div className="grid grid-cols-1 gap-4">
                <div>
                  <Label className="text-sm font-medium text-gray-700 mb-2 block">
                    Occupation
                  </Label>
                  <Input
                    type="text"
                    value={formData.occupation}
                    onChange={(e) => handleInputChange('occupation', e.target.value)}
                    placeholder="e.g., Software Engineer, Doctor, Student"
                    className="w-full p-3 border border-gray-300 rounded-lg"
                  />
                </div>

                <div>
                  <Label className="text-sm font-medium text-gray-700 mb-2 block">
                    Address
                  </Label>
                  <textarea
                    value={formData.address}
                    onChange={(e) => handleInputChange('address', e.target.value)}
                    placeholder="Enter complete address"
                    className="w-full p-3 border border-gray-300 rounded-lg resize-none"
                    rows="3"
                  />
                </div>
              </div>

              {/* Custom Fields */}
              <div>
                <div className="flex items-center justify-between mb-4">
                  <Label className="text-sm font-medium text-gray-700">Custom Fields</Label>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => addCustomField(false)}
                    className="flex items-center space-x-2"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Add Custom Field</span>
                  </Button>
                </div>

                {Object.entries(formData.custom_fields).map(([key, value]) => (
                  <div key={key} className="bg-gray-50 rounded-lg p-4 mb-4 border">
                    <div className="flex items-center justify-between mb-2">
                      <Label className="font-medium">{key}</Label>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => removeCustomField(key, false)}
                        className="text-red-600 hover:text-red-700 hover:bg-red-50"
                      >
                        Remove
                      </Button>
                    </div>
                    <Input
                      type="text"
                      placeholder="Enter value"
                      value={value}
                      onChange={(e) => handleCustomFieldChange(key, e.target.value, false)}
                      className="w-full p-3 border border-gray-300 rounded-lg"
                    />
                  </div>
                ))}

                {Object.keys(formData.custom_fields).length === 0 && (
                  <div className="text-center py-8 text-gray-500 border-2 border-dashed border-gray-300 rounded-lg">
                    <p className="mb-2">No custom fields added yet</p>
                    <p className="text-sm">Click "Add Custom Field" to add fields like Aadhar Number, Voter ID, etc.</p>
                  </div>
                )}
              </div>
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  resetForm();
                  setIsDialogOpen(false);
                }}
              >
                Cancel
              </Button>
              <Button onClick={handleAddMember} data-testid="save-member-btn">
                Add Investor
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
        </div>
      </div>

      {/* Edit Dialog - Similar structure but with editingMember state */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="sm:max-w-4xl">
          <DialogHeader>
            <DialogTitle>Edit Investor Details</DialogTitle>
            <DialogDescription>
              Update investor information and personal details.
            </DialogDescription>
          </DialogHeader>
          
          {editingMember && (
            <div className="space-y-6 max-h-96 overflow-y-auto">
              {/* Same form structure but using editingMember state */}
              <div>
                <Label className="text-sm font-medium text-gray-700 mb-2 block">
                  Name of Investor *
                </Label>
                <Input
                  type="text"
                  value={editingMember.name}
                  onChange={(e) => setEditingMember(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="Enter full name"
                  className="w-full p-3 border border-gray-300 rounded-lg"
                />
              </div>

              {/* Photo Upload for Edit */}
              <div>
                <Label className="text-sm font-medium text-gray-700 mb-2 block">
                  Photo
                </Label>
                <div className="flex items-center space-x-4">
                  {editingMember.photo_url && (
                    <div className="w-20 h-20 border rounded-lg overflow-hidden">
                      <img 
                        src={editingMember.photo_url} 
                        alt="Preview" 
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}
                  <div className="flex-1">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handlePhotoUpload(e, true)}
                      className="hidden"
                      id="photo-upload-edit"
                    />
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => document.getElementById('photo-upload-edit').click()}
                      className="flex items-center space-x-2"
                    >
                      <Upload className="w-4 h-4" />
                      <span>Upload Photo</span>
                    </Button>
                  </div>
                </div>
              </div>

              {/* Rest of edit form fields... */}
            </div>
          )}

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setIsEditDialogOpen(false);
                setEditingMember(null);
              }}
            >
              Cancel
            </Button>
            <Button onClick={handleUpdateMember}>
              Update Investor
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Investors List */}
      {familyMembers.length === 0 ? (
        <div className="glass-card p-12 text-center">
          <div className="w-24 h-24 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Users className="w-12 h-12 text-blue-600" />
          </div>
          <h3 className="text-xl font-semibold text-gray-900 mb-2">No Investors Added</h3>
          <p className="text-gray-600 mb-6">Add your investors to start tracking their individual investment portfolios.</p>
          <Button
            onClick={() => setIsDialogOpen(true)}
            className="flex items-center space-x-2"
            data-testid="empty-state-add-member"
          >
            <Plus className="w-5 h-5" />
            <span>Add Your First Investor</span>
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {familyMembers.map((member) => {
            const stats = getMemberStats(member.id);
            return (
              <div key={member.id} className="investment-card p-6" data-testid={`member-card-${member.id}`}>
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center space-x-3">
                    <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg flex items-center justify-center overflow-hidden">
                      {member.photo_url ? (
                        <img 
                          src={member.photo_url} 
                          alt={member.name}
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            e.target.style.display = 'none';
                            e.target.nextSibling.style.display = 'flex';
                          }}
                        />
                      ) : null}
                      <div className={`w-full h-full flex items-center justify-center ${member.photo_url ? 'hidden' : ''}`}>
                        <User className="w-8 h-8 text-white" />
                      </div>
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900">{member.name}</h3>
                      {member.age && (
                        <p className="text-xs text-gray-500 flex items-center mt-1">
                          <Calendar className="w-3 h-3 mr-1" />
                          {member.age} years old
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="flex space-x-1">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleEditMember(member)}
                      className="text-blue-600 hover:text-blue-700 hover:bg-blue-50"
                      data-testid={`edit-member-${member.id}`}
                    >
                      <Edit className="w-4 h-4" />
                    </Button>
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button
                          variant="outline"
                          size="sm"
                          className="text-red-600 hover:text-red-700 hover:bg-red-50"
                          data-testid={`delete-member-${member.id}`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Delete Investor</AlertDialogTitle>
                          <AlertDialogDescription>
                            Are you sure you want to delete {member.name}? This will also delete all their investments. This action cannot be undone.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                          <AlertDialogAction
                            onClick={() => handleDeleteMember(member.id, member.name)}
                            className="bg-red-600 hover:bg-red-700"
                            data-testid={`confirm-delete-member-${member.id}`}
                          >
                            Delete
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                </div>

                <div className="space-y-3">
                  {/* Contact Information */}
                  {(member.phone_number || member.email) && (
                    <div className="border-t pt-3">
                      {member.phone_number && (
                        <p className="text-sm text-gray-600 flex items-center">
                          <Phone className="w-3 h-3 mr-2" />
                          {member.phone_number}
                        </p>
                      )}
                      {member.email && (
                        <p className="text-sm text-gray-600 flex items-center mt-1">
                          <Mail className="w-3 h-3 mr-2" />
                          {member.email}
                        </p>
                      )}
                    </div>
                  )}

                  {/* Additional Details */}
                  {(member.pan_number || member.occupation) && (
                    <div className="border-t pt-3 space-y-1">
                      {member.pan_number && (
                        <p className="text-sm text-gray-600">
                          <span className="font-medium">PAN:</span> {member.pan_number}
                        </p>
                      )}
                      {member.occupation && (
                        <p className="text-sm text-gray-600">
                          <span className="font-medium">Occupation:</span> {member.occupation}
                        </p>
                      )}
                    </div>
                  )}

                  {/* Custom Fields */}
                  {Object.keys(member.additional_info || {}).length > 0 && (
                    <div className="border-t pt-3">
                      <p className="text-sm font-medium text-gray-700 mb-2">Additional Information:</p>
                      <div className="space-y-1">
                        {Object.entries(member.additional_info).map(([key, value]) => (
                          <p key={key} className="text-sm text-gray-600">
                            <span className="font-medium">{key}:</span> {value}
                          </p>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Investment Stats */}
                  <div className="border-t pt-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">Investments</span>
                      <span className="flex items-center space-x-1 text-blue-600 font-semibold">
                        <TrendingUp className="w-4 h-4" />
                        <span>{stats.count}</span>
                      </span>
                    </div>
                    
                    <div className="flex items-center justify-between mt-2">
                      <span className="text-sm text-gray-600">Total Value</span>
                      <span className="text-lg font-bold text-green-600">
                        {formatCurrency(stats.total_amount)}
                      </span>
                    </div>

                    <div className="pt-2">
                      <p className="text-xs text-gray-500">
                        Added on {new Date(member.created_date).toLocaleDateString('en-IN')}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Summary Stats */}
      {familyMembers.length > 0 && (
        <div className="glass-card p-6 mt-8">
          <h2 className="text-2xl font-semibold text-gray-900 mb-4">Portfolio Summary</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center">
              <p className="text-sm text-gray-600 mb-1">Total Investors</p>
              <p className="text-3xl font-bold text-blue-600">{familyMembers.length}</p>
            </div>
            <div className="text-center">
              <p className="text-sm text-gray-600 mb-1">Total Investments</p>
              <p className="text-3xl font-bold text-green-600">
                {Object.values(memberStats).reduce((sum, stats) => sum + stats.count, 0)}
              </p>
            </div>
            <div className="text-center">
              <p className="text-sm text-gray-600 mb-1">Total Portfolio Value</p>
              <p className="text-3xl font-bold text-purple-600">
                {formatCurrency(Object.values(memberStats).reduce((sum, stats) => sum + stats.total_amount, 0))}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default FamilyMembers;