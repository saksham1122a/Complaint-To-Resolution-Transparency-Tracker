import { saveAs } from 'file-saver';
import * as XLSX from 'xlsx';
import { jsPDF } from 'jspdf';
import 'jspdf-autotable';

export const exportToExcel = (data, fileName = 'export') => {
  // Convert data to worksheet
  const ws = XLSX.utils.json_to_sheet(data);
  
  // Create workbook and add the worksheet
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Sheet1');
  
  // Generate Excel file
  const excelBuffer = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
  const excelData = new Blob([excelBuffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  
  // Save the file
  saveAs(excelData, `${fileName}_${new Date().toISOString().split('T')[0]}.xlsx`);
};

export const exportToPdf = (data, columns, title, fileName = 'export') => {
  // Create a new PDF document
  const doc = new jsPDF();
  
  // Set document title
  doc.setFontSize(20);
  doc.text(title, 14, 20);
  
  // Add date
  doc.setFontSize(10);
  doc.setTextColor(100);
  doc.text(`Generated on: ${new Date().toLocaleString()}`, 14, 30);
  
  // Prepare data for the table
  const tableData = data.map(item => 
    columns.map(col => 
      col.render ? col.render(item[col.key], item) : item[col.key] || ''
    )
  );
  
  // Add table to PDF
  doc.autoTable({
    head: [columns.map(col => col.label)],
    body: tableData,
    startY: 40,
    styles: { fontSize: 8 },
    headStyles: { fillColor: [41, 128, 185] },
    alternateRowStyles: { fillColor: [245, 245, 245] },
  });
  
  // Save the PDF
  doc.save(`${fileName}_${new Date().toISOString().split('T')[0]}.pdf`);
};

// Helper function to format date
const formatDate = (dateString) => {
  if (!dateString) return '';
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
};

export const feedbackColumns = [
  { key: 'userName', label: 'User Name' },
  { key: 'userEmail', label: 'Email' },
  { key: 'subject', label: 'Subject' },
  { key: 'message', label: 'Message' },
  { 
    key: 'status', 
    label: 'Status',
    render: (value) => value.charAt(0).toUpperCase() + value.slice(1)
  },
  { 
    key: 'createdAt', 
    label: 'Submitted On',
    render: formatDate
  }
];

export const lostAndFoundColumns = [
  { key: 'itemName', label: 'Item Name' },
  { key: 'category', label: 'Category' },
  { key: 'location', label: 'Location' },
  { key: 'date', label: 'Date', render: formatDate },
  { 
    key: 'status', 
    label: 'Status',
    render: (value) => value.charAt(0).toUpperCase() + value.slice(1)
  },
  { key: 'description', label: 'Description' },
  { key: 'submittedBy', label: 'Submitted By' },
  { key: 'contactEmail', label: 'Contact Email' }
];