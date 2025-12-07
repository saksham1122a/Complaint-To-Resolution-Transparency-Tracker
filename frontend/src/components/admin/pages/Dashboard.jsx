import React, { useState, useEffect } from 'react';

import { 
  FiMessageSquare, 
  FiPackage,
  FiRefreshCw,
  FiClock
} from 'react-icons/fi';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, ArcElement, Title, Tooltip, Legend } from 'chart.js';
import { Bar, Pie } from 'react-chartjs-2';
import API from '../../../api/api';
import './Dashboard.css';

// Register ChartJS components
ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend
);

const Dashboard = () => {
  // Background animation elements
  const BackgroundAnimation = () => (
    <div className="background-animation">
      <span></span>
      <span></span>
      <span></span>
      <span></span>
      <span></span>
    </div>
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [dashboardData, setDashboardData] = useState({
    lostItems: {
      total: 0,
      claimed: 0,
      unclaimed: 0,
      byBlock: {
        ET: 0,
        MT: 0,
        Pharmacy: 0,
        HM: 0
      }
    },
    messages: {
      total: 0,
      approved: 0,
      pending: 0,
      rejected: 0,
      complaints: 0
    }
  });

  // Fetch dashboard data
  const fetchDashboardData = async () => {
  try {
    setLoading(true);
    setError('');
      
      // Fetch lost items data
     const lostItemsRes = await API.get('/lost-items');  // Remove /api/v1 from here
    const lostItems = lostItemsRes.data.data || [];
      
      // Fetch messages/feedbacks data
     const messagesRes = await API.get('/feedback');  // Remove /api/v1 from here
    const messages = messagesRes.data.data || [];
    
      // Process lost items data
      const lostItemsStats = lostItems.reduce((acc, item) => {
        acc.total++;
        if (item.status === 'claimed') acc.claimed++;
        if (item.status === 'unclaimed') acc.unclaimed++;
        if (item.block && acc.byBlock[item.block] !== undefined) {
          acc.byBlock[item.block]++;
        }
        return acc;
      }, { 
        total: 0, 
        claimed: 0, 
        unclaimed: 0, 
        byBlock: { ET: 0, MT: 0, Pharmacy: 0, HM: 0 } 
      });

      // Process messages data - track statuses and complaints
      const messagesStats = messages.reduce((acc, message) => {
        acc.total++;
        
        // Update status counts
        if (message.status) {
          const status = message.status.toLowerCase();
          if (status === 'approved' || status === 'pending' || status === 'rejected') {
            acc[status]++;
          }
        }
        
        // Count complaints
        if (message.category === 'complaint') {
          acc.complaints++;
        }
        return acc;
      }, { 
        total: 0, 
        approved: 0, 
        pending: 0,
        rejected: 0,
        complaints: 0
      });

      setDashboardData({
        lostItems: lostItemsStats,
        messages: messagesStats
      });

    } catch (err) {
      console.error('Error fetching dashboard data:', err);
      setError('Failed to load dashboard data. Please try again later.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  // Chart data for Lost & Found (Pie Chart)
  const lostFoundChartData = {
    labels: ['Found/Claimed', 'Lost/Unclaimed'],
    datasets: [{
      data: [
        dashboardData.lostItems.claimed || 0, 
        dashboardData.lostItems.unclaimed || 0
      ],
      backgroundColor: [
        'rgba(16, 185, 129, 0.8)',  // Green for found/claimed
        'rgba(239, 68, 68, 0.8)'    // Red for lost/unclaimed
      ],
      borderColor: [
        'rgba(16, 185, 129, 1)',
        'rgba(239, 68, 68, 1)'
      ],
      borderWidth: 1,
    }]
  };

  // Chart data for Messages (Bar Chart - Focus on Statuses and Complaints)
  const messagesChartData = {
    labels: ['Total Messages', 'Approved', 'Pending', 'Rejected', 'Complaints'],
    datasets: [{
      label: 'Message Statistics',
      data: [
        dashboardData.messages.total,
        dashboardData.messages.approved,
        dashboardData.messages.pending,
        dashboardData.messages.rejected,
        dashboardData.messages.complaints
      ],
      backgroundColor: [
        'rgba(59, 130, 246, 0.8)',   // Blue for total
        'rgba(16, 185, 129, 0.8)',   // Green for approved
        'rgba(245, 158, 11, 0.8)',   // Yellow for pending
        'rgba(239, 68, 68, 0.8)',    // Red for rejected
        'rgba(156, 163, 175, 0.8)'   // Gray for complaints
      ],
      borderColor: [
        'rgba(59, 130, 246, 1)',
        'rgba(16, 185, 129, 1)',
        'rgba(245, 158, 11, 1)',
        'rgba(239, 68, 68, 1)',
        'rgba(156, 163, 175, 1)'
      ],
      borderWidth: 1
    }]
  };

  // Chart options
  const barChartOptions = {
    responsive: true,
    plugins: {
      legend: {
        display: false
      },
      title: {
        display: true,
        text: 'Message Statistics',
        font: {
          size: 16
        }
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        title: {
          display: true,
          text: 'Count'
        }
      }
    }
  };

  const pieChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'right',
        labels: {
          boxWidth: 12,
          padding: 15
        }
      },
      title: {
        display: true,
        text: 'Lost & Found Overview',
        font: {
          size: 16,
          weight: 'bold'
        },
        padding: {
          bottom: 20
        }
      },
      tooltip: {
        callbacks: {
          label: function(context) {
            const label = context.label || '';
            const value = context.raw || 0;
            const total = context.dataset.data.reduce((a, b) => a + b, 0);
            const percentage = Math.round((value / total) * 100) || 0;
            return `${label}: ${value} (${percentage}%)`;
          }
        }
      }
    },
    layout: {
      padding: 10
    },
    elements: {
      arc: {
        borderWidth: 1,
        borderColor: '#fff'
      }
    }
  };

  if (loading) {
    return (
      <div className="dashboard-container">
        <div className="loading-spinner">Loading...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="dashboard-container">
        <div className="error-message">
          {error}
          <button onClick={fetchDashboardData} className="retry-button">
            <FiRefreshCw /> Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard-container">
      <h1 className="dashboard-title">Dashboard Overview</h1>
      
      {/* Stats Cards */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon" style={{ backgroundColor: 'rgba(59, 130, 246, 0.1)' }}>
            <FiPackage className="icon" style={{ color: '#3b82f6' }} />
          </div>
          <div className="stat-info">
            <h3>Total Lost & Found Items</h3>
            <p className="stat-number">{dashboardData.lostItems.total}</p>
            <p className="stat-desc">
              <span className={dashboardData.lostItems.claimed > 0 ? 'text-green-500' : ''}>
                {dashboardData.lostItems.claimed} Found/Claimed
              </span>{' '}
              •{' '}
              <span className={dashboardData.lostItems.unclaimed > 0 ? 'text-red-500' : ''}>
                {dashboardData.lostItems.unclaimed} Lost/Unclaimed
              </span>
            </p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon" style={{ backgroundColor: 'rgba(16, 185, 129, 0.1)' }}>
            <FiMessageSquare className="icon" style={{ color: '#10b981' }} />
          </div>
          <div className="stat-info">
            <h3>Total Messages</h3>
            <p className="stat-number">{dashboardData.messages.total}</p>
            <p className="stat-desc">
              <span className="text-green-500">
                {dashboardData.messages.approved} Approved
              </span>{' '}
              •{' '}
              <span className="text-yellow-500">
                {dashboardData.messages.pending} Pending
              </span>
              <br />
              <span className="text-red-500">
                {dashboardData.messages.rejected} Rejected • {dashboardData.messages.complaints} Complaints
              </span>
            </p>
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="charts-grid">
        <div className="chart-card">
          <h3>Lost & Found Items</h3>
          <div className="chart-container">
            {dashboardData.lostItems.claimed === 0 && dashboardData.lostItems.unclaimed === 0 ? (
              <div className="empty-chart">
                <FiClock className="empty-icon" />
                <p>No data available</p>
              </div>
            ) : (
              <Pie 
                data={lostFoundChartData}
                options={pieChartOptions}
              />
            )}
          </div>
          <div className="chart-stats">
            <div className="stat-item">
              <span className="stat-label">Total Items:</span>
              <span className="stat-value">{dashboardData.lostItems.total || 0}</span>
            </div>
            <div className="stat-item">
              <span className="stat-label">Found/Claimed:</span>
              <span className="stat-value text-green-500">{dashboardData.lostItems.claimed || 0}</span>
            </div>
            <div className="stat-item">
              <span className="stat-label">Lost/Unclaimed:</span>
              <span className="stat-value text-red-500">{dashboardData.lostItems.unclaimed || 0}</span>
            </div>
          </div>
        </div>

        <div className="chart-card">
          <div className="chart-container">
            <Bar 
              data={messagesChartData} 
              options={barChartOptions} 
            />
          </div>
        </div>
      </div>

      <div className="stats-summary">
        <div className="stats-card">
          <h3>Messages Overview</h3>
          <div className="stats-details">
            <div className="stat-item">
              <span className="stat-label">Total Messages:</span>
              <span className="stat-value">{dashboardData.messages.total}</span>
            </div>
            <div className="stat-item">
              <span className="stat-label">Approved:</span>
              <span className="stat-value text-green-500">{dashboardData.messages.approved}</span>
            </div>
            <div className="stat-item">
              <span className="stat-label">Pending:</span>
              <span className="stat-value text-yellow-500">{dashboardData.messages.pending}</span>
            </div>
            <div className="stat-item">
              <span className="stat-label">Rejected:</span>
              <span className="stat-value text-red-500">{dashboardData.messages.rejected}</span>
            </div>
            <div className="stat-item">
              <span className="stat-label">Complaints:</span>
              <span className="stat-value text-red-500">{dashboardData.messages.complaints}</span>
            </div>
          </div>
        </div>

        <div className="stats-card">
          <h3>Lost & Found Overview</h3>
          <div className="stats-details">
            <div className="stat-item">
              <span className="stat-label">Total Items:</span>
              <span className="stat-value">{dashboardData.lostItems.total}</span>
            </div>
            <div className="stat-item">
              <span className="stat-label">Unclaimed Items:</span>
              <span className="stat-value text-red-500">{dashboardData.lostItems.unclaimed || 0}</span>
            </div>
            <div className="stat-item">
              <span className="stat-label">Claimed Items:</span>
              <span className="stat-value text-green-500">{dashboardData.lostItems.claimed || 0}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
};

export default Dashboard;