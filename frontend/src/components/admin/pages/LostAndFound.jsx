import React, { useState, useEffect, useContext, useMemo, useCallback } from 'react';
import { 
  FiFilter, 
  FiPlus, 
  FiEdit2, 
  FiTrash2, 
  FiCheck, 
  FiX, 
  FiClock,
  FiSearch,
  FiMapPin,
  FiDownload,
  FiFileText,
  FiRefreshCw
} from 'react-icons/fi';
import * as XLSX from 'xlsx';
import { jsPDF } from 'jspdf';
import { Pie } from 'react-chartjs-2';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';
import "./LostAndFound.css";
import { AdminSearchContext } from '../../AdminLayout';
import API from '../../../api/api';

// Register ChartJS components
ChartJS.register(ArcElement, Tooltip, Legend);

// Sample data for lost and found items
const sampleItems = [
  {
    id: 1,
    itemName: 'Black Formal Pants',
    category: 'Clothing',
    location: 'Near Board Room',
    date: '2025-10-15',
    status: 'claimed',
    description: 'A black colored formal pant found near board room',
    submittedBy: 'Staff Member',
    contactEmail: 'staff@example.com',
    image: 'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?q=80&w=1000&auto=format&fit=crop'
  },
  // ... rest of the sample items
];

const ItemCard = ({ item, onStatusChange, onDelete }) => {
  return (
    <div className="itemCard">
      {item.image && (
        <div className="itemImage">
          <img src={item.image} alt={item.itemName} />
        </div>
      )}
      <div className="itemContent">
        <div className="itemHeader">
          <h3 className="itemName">{item.itemName}</h3>
          {item.submittedBy && (
            <span className="submittedBy">Submitted by: {item.submittedBy}</span>
          )}
        </div>
        <p className="itemDescription">{item.description}</p>
        <div className="itemMeta">
          <span className={`statusBadge ${item.status === 'claimed' ? 'statusSuccess' : 'statusWarning'}`}>
           {item.status === 'claimed' ? 'Claimed' : 'Unclaimed'}
          </span>
          <span className="itemLocation">
            <FiMapPin size={14} /> {item.location}
          </span>
          <span className="itemDate">
            {new Date(item.date || new Date()).toLocaleDateString('en-US', {
              year: 'numeric',
              month: 'short',
              day: 'numeric',
              hour: '2-digit',
              minute: '2-digit'
            })}
          </span>
        </div>
        <div className="itemActions">
          <button
            onClick={() => onDelete(item._id || item.id)}
            className="deleteButton"
          >
            <FiTrash2 size={16} />
          </button>
          <button
            onClick={() => onStatusChange(item._id || item.id, item.status === 'claimed' ? 'unclaimed' : 'claimed')}
            className={`statusButton ${item.status === 'claimed' ? 'statusInactive' : 'statusActive'}`}
          >
            {item.status === 'claimed' ? 'Mark Unclaimable' : 'Mark Found'}
          </button>
        </div>
      </div>
    </div>
  );
};

const LostAndFound = () => {
  // State hooks
  const [items, setItems] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isExporting, setIsExporting] = useState(false);
  
  // Context
  const ctx = useContext(AdminSearchContext);
  const setGlobalSearch = ctx?.setGlobalSearch;

  // Memoized filtered items
  const filteredItems = useMemo(() => {
    return items.filter(item => {
      if (!item) return false;
      const name = (item.itemName || '').toLowerCase();
      const desc = (item.description || '').toLowerCase();
      const term = (searchTerm || '').toLowerCase();
      const matchesSearch = name.includes(term) || desc.includes(term);
      const matchesStatus = statusFilter === 'all' || item.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [items, searchTerm, statusFilter]);

  // Chart data
  const chartData = useMemo(() => {
    const counts = filteredItems.reduce((acc, item) => {
      acc[item.status] = (acc[item.status] || 0) + 1;
      return acc;
    }, { claimed: 0, unclaimed: 0 });

    return {
      labels: ['Found', 'Lost'],
      datasets: [{
        data: [counts.claimed, counts.unclaimed],
        backgroundColor: [
          'rgba(16, 185, 129, 0.8)',
          'rgba(239, 68, 68, 0.8)'
        ],
        borderColor: [
          'rgba(16, 185, 129, 1)',
          'rgba(239, 68, 68, 1)'
        ],
        borderWidth: 1,
      }],
    };
  }, [filteredItems]);

  // Fetch items
  const fetchItems = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const { data } = await API.get('/lost-items', { 
        params: { timestamp: new Date().getTime() }
      });
      setItems(data?.data || []);
    } catch (err) {
      console.error('Failed to load lost items', err);
      setError('Failed to load lost and found items. Using sample data.');
      setItems(sampleItems);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Handle status change
  const handleStatusChange = useCallback(async (id, newStatus) => {
    const isLocal = !id || String(id).length !== 24;
    const originalItems = [...items]; // Save original state for rollback
  
    // Optimistic UI update
    setItems(prev => 
      prev.map(it => 
        (it._id === id || it.id === id) 
          ? { ...it, status: newStatus } 
          : it
      )
    );

    if (isLocal) return;

    try {
      await API.patch(`/lost-items/${id}/status`, { status: newStatus });
      await fetchItems(); // Refresh to ensure consistency
    } catch (err) {
      console.error('Failed to update status', err);
      // Revert to original state on error
      setItems(originalItems);
      // Show error message to user
      setError('Failed to update item status. Please try again.');
    }
  }, [fetchItems, items]); // Add items to dependencies for rollback

  // Handle delete
  const handleDelete = useCallback(async (id) => {
    if (!window.confirm('Are you sure you want to delete this item?')) return;
    
    const originalItems = [...items];
    setItems(prev => prev.filter(it => it._id !== id && it.id !== id));
    
    const isLocal = !id || String(id).length !== 24;
    if (!isLocal) {
      try {
        await API.delete(`/lost-items/${id}`);
        await fetchItems();
      } catch (err) {
        console.error('Failed to delete item', err);
        setItems(originalItems);
      }
    }
  }, [items, fetchItems]);

  // Export to Excel
  const exportToExcel = () => {
    try {
      setIsExporting(true);
      const data = filteredItems.map(item => ({
        'Item Name': item.itemName || 'Untitled',
        'Description': item.description || 'No description',
        'Location': item.location || 'N/A',
        'Status': item.status || 'unclaimed',
        'Date': item.date ? new Date(item.date).toLocaleDateString('en-US', {
          year: 'numeric',
          month: 'short',
          day: 'numeric',
          hour: '2-digit',
          minute: '2-digit'
        }) : 'N/A',
        'Submitted By': item.submittedBy || 'N/A',
        'Contact Email': item.contactEmail || 'N/A'
      }));

      const worksheet = XLSX.utils.json_to_sheet(data);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, 'LostAndFound');
      
      // Auto-size columns
      const wscols = [
        {wch: 20}, {wch: 40}, {wch: 20}, 
        {wch: 12}, {wch: 20}, {wch: 25}, 
        {wch: 20}
      ];
      worksheet['!cols'] = wscols;
      
      XLSX.writeFile(workbook, `lost_and_found_${new Date().toISOString().split('T')[0]}.xlsx`);
    } catch (err) {
      console.error('Error exporting to Excel:', err);
      setError('Failed to export to Excel');
      setTimeout(() => setError(''), 3000);
    } finally {
      setIsExporting(false);
    }
  };

  // Export to PDF
  const exportToPDF = () => {
    try {
      setIsExporting(true);
      const doc = new jsPDF();
      const title = 'Lost & Found Report';
      const pageWidth = doc.internal.pageSize.getWidth();
      
      // Add title
      doc.setFontSize(18);
      doc.setTextColor(33, 33, 33);
      doc.text(title, 14, 22);
      
      // Add date
      doc.setFontSize(11);
      doc.setTextColor(100);
      doc.text(`Generated on: ${new Date().toLocaleString()}`, 14, 30);
      
      let yPosition = 40; // Starting Y position after title
      const lineHeight = 7;
      const margin = 14;
      const maxWidth = pageWidth - (2 * margin);
      
      filteredItems.forEach((item, index) => {
        // Add a bit of space between entries
        if (index > 0) {
          yPosition += 10;
        }
        
        // Check for page break
        if (yPosition > 270) {
          doc.addPage();
          yPosition = 20;
        }
        
        // Add item title
        doc.setFontSize(12);
        doc.setFont(undefined, 'bold');
        const title = `${index + 1}. ${item.itemName || 'Unnamed Item'}`;
        doc.text(title, margin, yPosition);
        yPosition += lineHeight + 2;
        
        // Add status and location
        doc.setFontSize(10);
        doc.setFont(undefined, 'normal');
        const details = `Status: ${item.status || 'unclaimed'} • Location: ${item.location || 'N/A'}`;
        doc.text(details, margin, yPosition);
        yPosition += lineHeight;
        
        // Add date
        const dateText = `Date: ${item.date ? new Date(item.date).toLocaleString() : 'N/A'}`;
        doc.text(dateText, margin, yPosition);
        yPosition += lineHeight + 2;
        
        // Add description with word wrap
        doc.setFontSize(10);
        const description = item.description || 'No description provided.';
        const splitText = doc.splitTextToSize(description, maxWidth);
        doc.text(splitText, margin, yPosition);
        yPosition += (splitText.length * lineHeight) + 5;
        
        // Add a separator line
        doc.setDrawColor(200, 200, 200);
        doc.line(margin, yPosition, pageWidth - margin, yPosition);
      });
      
      // Add page numbers
      const pageCount = doc.internal.getNumberOfPages();
      for (let i = 1; i <= pageCount; i++) {
        doc.setPage(i);
        doc.setFontSize(10);
        doc.setTextColor(150);
        doc.text(
          `Page ${i} of ${pageCount}`,
          pageWidth - 30,
          doc.internal.pageSize.getHeight() - 10
        );
      }
      
      doc.save(`lost_and_found_${new Date().toISOString().split('T')[0]}.pdf`);
    } catch (err) {
      console.error('Error exporting to PDF:', err);
      setError('Failed to export to PDF');
      setTimeout(() => setError(''), 3000);
    } finally {
      setIsExporting(false);
    }
  };

  // Initial fetch
  useEffect(() => {
    fetchItems();
    const pollInterval = setInterval(fetchItems, 30000);
    return () => clearInterval(pollInterval);
  }, [fetchItems]);

  // Loading state
  if (isLoading) {
    return (
      <div className="loading">
        <div className="spinner"></div>
      </div>
    );
  }

  // Error state
  if (error && items.length === 0) {
    return (
      <div className="error-message">
        <FiX className="error-icon" />
        <p>{error}</p>
      </div>
    );
  }

  return (
    <div className="pageContainer">
      <div className="pageHeader">
        <h1>Lost & Found Management</h1>
        <div className="headerActions">
          <button 
            onClick={fetchItems} 
            className="actionButton"
            disabled={isLoading}
            title="Refresh"
          >
            <FiRefreshCw className={isLoading ? 'refreshing' : ''} />
          </button>
          <button 
            onClick={exportToExcel} 
            className="actionButton"
            disabled={isLoading || items.length === 0}
            title="Export to Excel"
          >
            <FiFileText /> Excel
          </button>
          <button 
            onClick={exportToPDF} 
            className="actionButton"
            disabled={isLoading || items.length === 0}
            title="Export to PDF"
          >
            <FiDownload /> PDF
          </button>
        </div>
      </div>

      <div className="overviewCards">
        <div className="overviewCard">
          <h3>Total Items</h3>
          <p className="overviewNumber">{items.length}</p>
        </div>
        <div className="overviewCard">
          <h3>Found</h3>
          <p className="overviewNumber">
            {items.filter(i => i.status === 'claimed').length}
          </p>
        </div>
        <div className="overviewCard">
          <h3>Lost</h3>
          <p className="overviewNumber">
            {items.filter(i => i.status === 'unclaimed').length}
          </p>
        </div>
      </div>

      <div className="chartContainer">
        <h3>Lost & Found Overview</h3>
        <div className="chartWrapper">
          <Pie 
            data={chartData} 
            options={{
              responsive: true,
              maintainAspectRatio: false,
              plugins: {
                legend: { position: 'right' }
              }
            }} 
          />
        </div>
      </div>

      <div className="filters">
        <div className="searchBox">
          <FiSearch className="searchIcon" />
          <input
            type="text"
            placeholder="Search items..."
            value={searchTerm}
            onChange={(e) => {
              const value = e.target.value;
              setSearchTerm(value);
              if (setGlobalSearch) setGlobalSearch(value);
            }}
          />
        </div>
        
        <div className="filterGroup">
          <FiFilter className="filterIcon" />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="all">All Status</option>
            <option value="unclaimed">Lost</option>
            <option value="claimed">Found</option>
          </select>
        </div>
      </div>

      {filteredItems.length === 0 ? (
        <div className="emptyState">
          <FiClock className="emptyIcon" />
          <h3>No items found</h3>
          <p>Try adjusting your search or add a new item</p>
        </div>
      ) : (
        <div className="itemsGrid">
          {filteredItems.map((item) => (
            <ItemCard
              key={item._id || item.id}
              item={item}
              onStatusChange={handleStatusChange}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default LostAndFound;