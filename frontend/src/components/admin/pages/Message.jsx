import React, { useEffect, useState, useCallback } from 'react';
import { 
  FiUser, FiCheckCircle, FiXCircle, FiClock, FiAlertCircle,
  FiCheck, FiX, FiMessageSquare, FiTruck, FiHome, FiWifi,
  FiDroplet, FiAlertTriangle, FiSettings, FiFileText, 
  FiHelpCircle, FiAlertOctagon, FiRefreshCw, FiImage, 
  FiTrash2, FiX as FiClose, FiDownload, FiFileText as FiFile, FiFileMinus
} from 'react-icons/fi';
import * as XLSX from 'xlsx';
import { jsPDF } from 'jspdf';
import { LazyLoadImage } from 'react-lazy-load-image-component';
import 'react-lazy-load-image-component/src/effects/blur.css';
import { getFeedbacks, updateFeedbackStatus, deleteFeedback } from '../../../api/feedbackApi';
import './Message.css';

const Message = () => {
  const [feedbacks, setFeedbacks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedImage, setSelectedImage] = useState(null);
  const [isImageModalOpen, setIsImageModalOpen] = useState(false);

  const loadFeedbacks = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const data = await getFeedbacks(''); // Empty string to get all feedbacks
      setFeedbacks(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Failed to load feedbacks:', err);
      setError(`Failed to load feedbacks: ${err.response?.data?.message || err.message}`);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadFeedbacks();
  }, [loadFeedbacks]);

  const handleStatusUpdate = async (id, newStatus) => {
    try {
      setError('');
      await updateFeedbackStatus(id, { status: newStatus });
      
      // Update the feedback status in the UI
      setFeedbacks(prevFeedbacks => 
        prevFeedbacks.map(feedback => 
          feedback._id === id 
            ? { ...feedback, status: newStatus } 
            : feedback
        )
      );
      
      setError(`Successfully marked as ${newStatus}`);
      setTimeout(() => setError(''), 3000);
    } catch (err) {
      console.error('Failed to update status:', err);
      setError(`Failed to update status: ${err.response?.data?.message || 'Please try again'}`);
      // Refresh the feedback list to ensure consistency
      loadFeedbacks();
    }
  };

  const handleDeleteFeedback = async (id) => {
    if (window.confirm('Are you sure you want to delete this complaint? This action cannot be undone.')) {
      try {
        await deleteFeedback(id);
        setFeedbacks(prev => prev.filter(fb => fb._id !== id));
        setError('Complaint deleted successfully');
        setTimeout(() => setError(''), 3000);
      } catch (err) {
        console.error('Failed to delete feedback:', err);
        setError(`Failed to delete complaint: ${err.response?.data?.message || 'Please try again'}`);
      }
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return isNaN(date.getTime()) ? 'Invalid date' : 
      date.toLocaleString('en-US', {
        year: 'numeric', month: 'short', day: 'numeric',
        hour: '2-digit', minute: '2-digit'
      });
  };

  const getCategoryIcon = (category) => {
    const icons = {
      'transportation': <FiTruck size={24} />,
      'water': <FiDroplet size={24} />,
      'electricity': <FiAlertTriangle size={24} />,
      'internet': <FiWifi size={24} />,
      'maintenance': <FiSettings size={24} />,
      'document': <FiFileText size={24} />,
      'other': <FiHelpCircle size={24} />,
      'emergency': <FiAlertOctagon size={24} />,
      'housing': <FiHome size={24} />
    };
    return icons[category?.toLowerCase()] || <FiMessageSquare size={24} />;
  };

  const getStatusInfo = (status) => {
    const statusMap = {
      'approved': { 
        icon: <FiCheckCircle size={16} style={{ marginRight: '4px' }} />, 
        text: 'Approved'
      },
      'rejected': { 
        icon: <FiXCircle size={16} style={{ marginRight: '4px' }} />, 
        text: 'Rejected'
      },
      'pending': { 
        icon: <FiClock size={16} style={{ marginRight: '4px' }} />, 
        text: 'Pending'
      }
    };
    return statusMap[status] || statusMap.pending;
  };

  const currentDate = new Date().toLocaleDateString('en-US', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
  });

  const handleImageClick = (imageUrl) => {
    setSelectedImage(imageUrl);
    setIsImageModalOpen(true);
  };

  const closeImageModal = () => {
    setIsImageModalOpen(false);
    setSelectedImage(null);
  };

  const exportToExcel = () => {
    try {
      const data = feedbacks.map(feedback => ({
        'Title': feedback.title || 'Untitled',
        'Description': feedback.description || 'No description',
        'Category': feedback.category || 'N/A',
        'Status': feedback.status || 'pending',
        'Submitted By': feedback.user?.name || 'Anonymous',
        'Email': feedback.user?.email || 'N/A',
        'Date': formatDate(feedback.createdAt),
        'Images Count': feedback.images?.length || 0
      }));

      const worksheet = XLSX.utils.json_to_sheet(data);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, 'Complaints');
      
      // Auto-size columns
      const wscols = [
        {wch: 20}, {wch: 50}, {wch: 15}, 
        {wch: 12}, {wch: 20}, {wch: 25}, 
        {wch: 20}, {wch: 12}
      ];
      worksheet['!cols'] = wscols;
      
      XLSX.writeFile(workbook, `complaints_${new Date().toISOString().split('T')[0]}.xlsx`);
    } catch (err) {
      console.error('Error exporting to Excel:', err);
      setError('Failed to export to Excel');
      setTimeout(() => setError(''), 3000);
    }
  };

  const exportToPDF = () => {
    try {
      const doc = new jsPDF();
      const title = 'Complaints Report';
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
      
      feedbacks.forEach((feedback, index) => {
        // Add a bit of space between entries
        if (index > 0) {
          yPosition += 10;
        }
        
        // Check for page break
        if (yPosition > 270) {
          doc.addPage();
          yPosition = 20;
        }
        
        // Add complaint title
        doc.setFontSize(12);
        doc.setFont(undefined, 'bold');
        const title = `${index + 1}. ${feedback.title || 'Untitled Complaint'}`;
        doc.text(title, margin, yPosition);
        yPosition += lineHeight + 2;
        
        // Add user info and date
        doc.setFontSize(10);
        doc.setFont(undefined, 'normal');
        const userInfo = `Submitted by: ${feedback.user?.name || 'Anonymous'} • ${formatDate(feedback.createdAt)}`;
        doc.text(userInfo, margin, yPosition);
        yPosition += lineHeight;
        
        // Add category and status
        const details = `Category: ${feedback.category || 'N/A'} • Status: ${feedback.status || 'pending'}`;
        doc.text(details, margin, yPosition);
        yPosition += lineHeight + 2;
        
        // Add description with word wrap
        doc.setFontSize(10);
        const description = feedback.description || 'No description provided.';
        const splitText = doc.splitTextToSize(description, maxWidth);
        doc.text(splitText, margin, yPosition);
        yPosition += (splitText.length * lineHeight) + 5;
        
        // Add a separator line
        doc.setDrawColor(200, 200, 200);
        doc.line(margin, yPosition, pageWidth - margin, yPosition);
        yPosition += 5;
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
          doc.internal.pageSize.height - 10
        );
      }
      
      // Save the PDF
      doc.save(`complaints_${new Date().toISOString().split('T')[0]}.pdf`);
    } catch (err) {
      console.error('Error exporting to PDF:', err);
      setError('Failed to export to PDF. Please try again.');
      setTimeout(() => setError(''), 3000);
    }
  };

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (isImageModalOpen && event.target.classList.contains("imageModalOverlay")) {
        closeImageModal();
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isImageModalOpen]);

  return (
    <div className="messageContainer">
      {isImageModalOpen && (
        <div className="imageModalOverlay">
          <div className="imageModalContent">
            <button 
              className="closeModalButton"
              onClick={closeImageModal}
              aria-label="Close image"
            >
              <FiClose size={24} />
            </button>
            <img 
              src={selectedImage} 
              alt="Complaint" 
              className="modalImage"
              onError={(e) => {
                e.target.onerror = null;
                e.target.src = '/placeholder-image.jpg';
              }}
              onClick={(e) => e.stopPropagation()}
            />
          </div>
        </div>
      )}
      
      <div className="messageHeader">
        <div className="headerContent">
          <h1>Complaint Management</h1>
          <p>Review and manage all user complaints • {currentDate}</p>
          <div className="headerActions">
            <button 
              onClick={loadFeedbacks} 
              className="actionButton"
              disabled={loading}
              title="Refresh"
            >
              <FiRefreshCw className={loading ? 'refreshing' : ''} />
            </button>
            <button 
              onClick={() => exportToExcel()} 
              className="actionButton"
              disabled={loading || feedbacks.length === 0}
              title="Export to Excel"
            >
              <FiFile /> Excel
            </button>
            <button 
              onClick={() => exportToPDF()} 
              className="actionButton"
              disabled={loading || feedbacks.length === 0}
              title="Export to PDF"
            >
              <FiDownload /> PDF
            </button>
          </div>
        </div>
      </div>

      {error && (
        <div className="errorMessage">
          <p>{error}</p>
        </div>
      )}

      {loading ? (
        <div className="loadingState">
          <div className="loadingSpinner"></div>
          <p>Loading complaints...</p>
        </div>
      ) : feedbacks.length === 0 ? (
        <div className="emptyState">
          <FiAlertCircle className="emptyIcon" />
          <h3>No complaints found</h3>
          <p>No complaints have been submitted yet.</p>
        </div>
      ) : (
        <div className="messageList">
          {feedbacks.map((feedback) => {
            const status = getStatusInfo(feedback.status);
            
            return (
              <div key={feedback._id} className="messageCard">
                {/* Main Content */}
                <div className="messageContent">
                  <div className="messageHeader">
                    <div className="userInfo">
                      <div className="avatar">
                        {getCategoryIcon(feedback.category)}
                      </div>
                      <div className="userDetails">
                        <h3 className="userName">{feedback.title || 'Untitled Complaint'}</h3>
                        <p className="userEmail">
                          {feedback.user?.name || 'Anonymous User'} • {formatDate(feedback.createdAt)}
                        </p>
                      </div>
                    </div>
                    <div className={`statusBadge ${feedback.status}`}>
                      <span className="statusIcon">{status.icon}</span>
                      <span className="statusText">{status.text}</span>
                    </div>
                  </div>

                  <div className="messageBody">
                    <p>{feedback.description || 'No description provided.'}</p>
                  </div>

                  {feedback.images && feedback.images.length > 1 && (
                    <div className="thumbnailContainer">
                      {feedback.images.slice(0, 3).map((img, idx) => (
                        <div 
                          key={idx} 
                          className="thumbnailWrapper" 
                          onClick={() => handleImageClick(img)}
                        >
                          <LazyLoadImage
                            src={img}
                            alt={`Thumbnail ${idx + 1}`}
                            effect="blur"
                            className="thumbnailImage"
                            onError={(e) => {
                              e.target.onerror = null;
                              e.target.src = '/placeholder-image.jpg';
                            }}
                          />
                          {idx === 2 && feedback.images.length > 3 && (
                            <div className="moreImages">+{feedback.images.length - 3}</div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="messageActions">
                    <div className="statusButtons">
                      {['approved', 'pending', 'rejected'].map(status => (
                        <button
                          key={status}
                          onClick={() => handleStatusUpdate(feedback._id, status)}
                          className={`actionButton ${status} ${feedback.status === status ? 'active' : ''}`}
                          disabled={feedback.status === status}
                        >
                          {status === 'approved' && <FiCheck size={14} />}
                          {status === 'rejected' && <FiX size={14} />}
                          {status === 'pending' && <FiClock size={14} />}
                          {status.charAt(0).toUpperCase() + status.slice(1)}
                        </button>
                      ))}
                    </div>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteFeedback(feedback._id);
                      }}
                      className="actionButton delete"
                      title="Delete Complaint"
                    >
                      <FiTrash2 size={14} /> Delete
                    </button>
                  </div>
                </div>

                {/* Image Preview - Right Side */}
             {feedback.images && feedback.images.length > 0 && (
  <div className="imagePreviewContainer">
    <div 
      className="imagePreview" 
      onClick={() => handleImageClick(feedback.images[0])}
    >
      <LazyLoadImage
        src={feedback.images[0]}
        alt="Complaint"
        effect="blur"
        className="previewImage"
        onError={(e) => {
          e.target.onerror = null;
          e.target.src = '/placeholder-image.jpg';
        }}
      />
      <div className="imageOverlay">
        <FiImage size={24} />
      </div>
    </div>
  </div>
)}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default Message;