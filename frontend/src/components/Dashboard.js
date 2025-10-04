import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import { Plus, Users, TrendingUp, PieChart, Eye, ArrowRight } from 'lucide-react';
import { toast } from 'sonner';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const Dashboard = () => {
  const [stats, setStats] = useState({
    members_count: 0,
    total_investments: 0,
    total_portfolio_value: 0,
    investment_type_breakdown: [],
    member_breakdown: {}
  });
  const [loading, setLoading] = useState(true);

  const fetchStats = async () => {
    try {
      const response = await axios.get(`${API}/dashboard/stats`);
      setStats(response.data);
    } catch (error) {
      console.error('Failed to fetch dashboard stats:', error);
      toast.error('Failed to load dashboard stats');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="fade-in" data-testid="dashboard">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-4xl sm:text-5xl font-bold text-gray-900 mb-4">Investment Dashboard</h1>
        <p className="text-lg text-gray-600">Track and manage your family's investment portfolio</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="stat-card p-6" data-testid="total-members-stat">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Family Members</p>
              <p className="text-3xl font-bold text-gray-900">{stats.members_count}</p>
            </div>
            <div className="p-3 bg-blue-100 rounded-full">
              <Users className="w-6 h-6 text-blue-600" />
            </div>
          </div>
        </div>

        <div className="stat-card p-6" data-testid="total-investments-stat">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Investments</p>
              <p className="text-3xl font-bold text-gray-900">{stats.total_investments}</p>
            </div>
            <div className="p-3 bg-green-100 rounded-full">
              <TrendingUp className="w-6 h-6 text-green-600" />
            </div>
          </div>
        </div>

        <div className="stat-card p-6 md:col-span-2" data-testid="portfolio-value-stat">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Portfolio Value</p>
              <p className="text-3xl font-bold text-gray-900">{formatCurrency(stats.total_portfolio_value)}</p>
            </div>
            <div className="p-3 bg-purple-100 rounded-full">
              <PieChart className="w-6 h-6 text-purple-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="glass-card p-6 mb-8">
        <h2 className="text-2xl font-semibold text-gray-900 mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <Link
            to="/add-investment"
            className="group flex items-center justify-between p-4 rounded-xl bg-gradient-to-r from-blue-50 to-blue-100 border border-blue-200 hover:from-blue-100 hover:to-blue-200 transition-all duration-300"
            data-testid="quick-add-investment"
          >
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-blue-600 rounded-lg">
                <Plus className="w-5 h-5 text-white" />
              </div>
              <div>
                <p className="font-semibold text-blue-900">Add Investment</p>
                <p className="text-sm text-blue-700">Record new investments</p>
              </div>
            </div>
            <ArrowRight className="w-5 h-5 text-blue-600 group-hover:translate-x-1 transition-transform" />
          </Link>

          <Link
            to="/investments"
            className="group flex items-center justify-between p-4 rounded-xl bg-gradient-to-r from-green-50 to-green-100 border border-green-200 hover:from-green-100 hover:to-green-200 transition-all duration-300"
            data-testid="quick-view-investments"
          >
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-green-600 rounded-lg">
                <Eye className="w-5 h-5 text-white" />
              </div>
              <div>
                <p className="font-semibold text-green-900">View Investments</p>
                <p className="text-sm text-green-700">Browse all records</p>
              </div>
            </div>
            <ArrowRight className="w-5 h-5 text-green-600 group-hover:translate-x-1 transition-transform" />
          </Link>

          <Link
            to="/family-members"
            className="group flex items-center justify-between p-4 rounded-xl bg-gradient-to-r from-purple-50 to-purple-100 border border-purple-200 hover:from-purple-100 hover:to-purple-200 transition-all duration-300"
            data-testid="quick-manage-family"
          >
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-purple-600 rounded-lg">
                <Users className="w-5 h-5 text-white" />
              </div>
              <div>
                <p className="font-semibold text-purple-900">Manage Family</p>
                <p className="text-sm text-purple-700">Add family members</p>
              </div>
            </div>
            <ArrowRight className="w-5 h-5 text-purple-600 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>
      </div>

      {/* Investment Type Breakdown */}
      {stats.investment_type_breakdown.length > 0 && (
        <div className="glass-card p-6 mb-8">
          <h2 className="text-2xl font-semibold text-gray-900 mb-4">Investment Type Breakdown</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {stats.investment_type_breakdown.map((item, index) => (
              <div key={index} className="investment-card p-4" data-testid={`investment-type-${item._id}`}>
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-semibold text-gray-900 capitalize">{item._id}</h3>
                  <span className="investment-type-badge">{item.count}</span>
                </div>
                <p className="text-2xl font-bold text-blue-600">{formatCurrency(item.total_amount)}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Family Member Breakdown */}
      {Object.keys(stats.member_breakdown).length > 0 && (
        <div className="glass-card p-6">
          <h2 className="text-2xl font-semibold text-gray-900 mb-4">Family Member Portfolio</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {Object.entries(stats.member_breakdown).map(([memberId, data]) => (
              <div key={memberId} className="investment-card p-4" data-testid={`member-portfolio-${memberId}`}>
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-semibold text-gray-900">{data.name}</h3>
                  <span className="investment-type-badge">{data.count} investments</span>
                </div>
                <p className="text-2xl font-bold text-green-600">{formatCurrency(data.total_amount)}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Empty State */}
      {stats.total_investments === 0 && (
        <div className="glass-card p-12 text-center">
          <div className="w-24 h-24 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <TrendingUp className="w-12 h-12 text-blue-600" />
          </div>
          <h3 className="text-xl font-semibold text-gray-900 mb-2">No Investments Yet</h3>
          <p className="text-gray-600 mb-6">Start building your family's investment portfolio by adding your first investment.</p>
          <Link
            to="/add-investment"
            className="inline-flex items-center px-6 py-3 bg-blue-600 text-white font-semibold rounded-xl hover:bg-blue-700 transition-colors duration-200"
            data-testid="empty-state-add-investment"
          >
            <Plus className="w-5 h-5 mr-2" />
            Add Your First Investment
          </Link>
        </div>
      )}
    </div>
  );
};

export default Dashboard;