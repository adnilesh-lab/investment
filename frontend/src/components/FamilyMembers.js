import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Plus, Trash2, Users, TrendingUp } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from './ui/alert-dialog';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const FamilyMembers = () => {
  const [familyMembers, setFamilyMembers] = useState([]);
  const [memberStats, setMemberStats] = useState({});
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [newMember, setNewMember] = useState({
    name: '',
    relationship: ''
  });

  const relationships = [
    'Self',
    'Spouse',
    'Father',
    'Mother',
    'Son',
    'Daughter',
    'Brother',
    'Sister',
    'Other'
  ];

  const fetchFamilyMembers = async () => {
    try {
      const response = await axios.get(`${API}/family-members`);
      setFamilyMembers(response.data);
    } catch (error) {
      console.error('Failed to fetch family members:', error);
      toast.error('Failed to load family members');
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
      await Promise.all([
        fetchFamilyMembers(),
        fetchMemberStats()
      ]);
      setLoading(false);
    };
    loadData();
  }, []);

  const handleAddMember = async (e) => {
    e.preventDefault();
    
    if (!newMember.name || !newMember.relationship) {
      toast.error('Please fill in all fields');
      return;
    }

    try {
      await axios.post(`${API}/family-members`, newMember);
      toast.success('Family member added successfully!');
      setNewMember({ name: '', relationship: '' });
      setIsDialogOpen(false);
      fetchFamilyMembers();
      fetchMemberStats();
    } catch (error) {
      console.error('Failed to add family member:', error);
      toast.error('Failed to add family member. Please try again.');
    }
  };

  const handleDeleteMember = async (memberId) => {
    try {
      await axios.delete(`${API}/family-members/${memberId}`);
      toast.success('Family member deleted successfully');
      fetchFamilyMembers();
      fetchMemberStats();
    } catch (error) {
      console.error('Failed to delete family member:', error);
      toast.error('Failed to delete family member');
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

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading family members...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="fade-in" data-testid="family-members-page">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-4xl sm:text-5xl font-bold text-gray-900 mb-4">Family Members</h1>
          <p className="text-lg text-gray-600">Manage your family members and their investment portfolios</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button className="flex items-center space-x-2" data-testid="add-member-btn">
              <Plus className="w-5 h-5" />
              <span>Add Member</span>
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Add Family Member</DialogTitle>
              <DialogDescription>
                Add a new family member to track their investments.
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleAddMember} className="space-y-4">
              <div>
                <Label htmlFor="member_name" className="text-sm font-medium text-gray-700 mb-2 block">
                  Name
                </Label>
                <Input
                  id="member_name"
                  type="text"
                  value={newMember.name}
                  onChange={(e) => setNewMember(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="Enter member name"
                  className="form-input"
                  required
                  data-testid="member-name-input"
                />
              </div>
              <div>
                <Label htmlFor="member_relationship" className="text-sm font-medium text-gray-700 mb-2 block">
                  Relationship
                </Label>
                <Select 
                  value={newMember.relationship} 
                  onValueChange={(value) => setNewMember(prev => ({ ...prev, relationship: value }))}
                  required
                >
                  <SelectTrigger className="form-input" data-testid="relationship-select">
                    <SelectValue placeholder="Select relationship" />
                  </SelectTrigger>
                  <SelectContent>
                    {relationships.map((relationship) => (
                      <SelectItem key={relationship} value={relationship}>
                        {relationship}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsDialogOpen(false)}
                >
                  Cancel
                </Button>
                <Button type="submit" data-testid="save-member-btn">
                  Add Member
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Family Members List */}
      {familyMembers.length === 0 ? (
        <div className="glass-card p-12 text-center">
          <div className="w-24 h-24 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Users className="w-12 h-12 text-blue-600" />
          </div>
          <h3 className="text-xl font-semibold text-gray-900 mb-2">No Family Members</h3>
          <p className="text-gray-600 mb-6">Add your family members to start tracking their individual investment portfolios.</p>
          <Button
            onClick={() => setIsDialogOpen(true)}
            className="flex items-center space-x-2"
            data-testid="empty-state-add-member"
          >
            <Plus className="w-5 h-5" />
            <span>Add Your First Family Member</span>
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
                    <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center">
                      <Users className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900">{member.name}</h3>
                      <p className="text-sm text-gray-600">{member.relationship}</p>
                    </div>
                  </div>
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
                        <AlertDialogTitle>Delete Family Member</AlertDialogTitle>
                        <AlertDialogDescription>
                          Are you sure you want to delete {member.name}? This will also delete all their investments. This action cannot be undone.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction
                          onClick={() => handleDeleteMember(member.id)}
                          className="bg-red-600 hover:bg-red-700"
                          data-testid={`confirm-delete-member-${member.id}`}
                        >
                          Delete
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>

                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Investments</span>
                    <span className="flex items-center space-x-1 text-blue-600 font-semibold">
                      <TrendingUp className="w-4 h-4" />
                      <span>{stats.count}</span>
                    </span>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Total Value</span>
                    <span className="text-lg font-bold text-green-600">
                      {formatCurrency(stats.total_amount)}
                    </span>
                  </div>

                  <div className="pt-2 border-t">
                    <p className="text-xs text-gray-500">
                      Added on {new Date(member.created_date).toLocaleDateString('en-IN')}
                    </p>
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
          <h2 className="text-2xl font-semibold text-gray-900 mb-4">Family Portfolio Summary</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center">
              <p className="text-sm text-gray-600 mb-1">Total Members</p>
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