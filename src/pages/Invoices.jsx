import React, { useState, useEffect } from 'react';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { Card, CardTitle, CardContent } from '../components/ui/Card';
import { Badge, StatusBadge } from '../components/ui/Badge';
import { Loader } from '../components/ui/Loader';
import Button from '../components/ui/Button';
import Modal from '../components/ui/Modal';
import { DocumentIcon, DownloadIcon } from '../components/ui/Icons';
import { formatCurrency, formatDate } from '../utils/helpers';
import { api } from '../services/api';
// Fallback to mock data
import { mockInvoices } from '../data/mockData';

const Invoices = () => {
  const [invoices, setInvoices] = useState([]);
  const [selectedInvoice, setSelectedInvoice] = useState(null);
  const [filterStatus, setFilterStatus] = useState('all');
  const [loading, setLoading] = useState(true);
  const [usingMockData, setUsingMockData] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const invoicesData = await api.invoices.getAll();
      setInvoices(invoicesData || []);
      setUsingMockData(false);
    } catch (err) {
      console.warn('Failed to fetch from Supabase, using mock data:', err);
      setInvoices(mockInvoices);
      setUsingMockData(true);
    } finally {
      setLoading(false);
    }
  };

  // Helper to get property with snake_case or camelCase fallback
  const getProp = (obj, snakeCase, camelCase) => obj[snakeCase] ?? obj[camelCase];

  const filteredInvoices = filterStatus === 'all'
    ? invoices
    : invoices.filter(inv => inv.status === filterStatus);

  const handleDownloadPDF = (invoice) => {
    try {
      const doc = new jsPDF();

      const invoiceNumber = getProp(invoice, 'invoice_number', 'invoiceNumber');
      const projectName = getProp(invoice, 'project_name', 'projectName');
      const clientName = getProp(invoice, 'client_name', 'clientName');
      const issueDate = formatDate(getProp(invoice, 'issue_date', 'issueDate'), 'date');
      const dueDate = formatDate(getProp(invoice, 'due_date', 'dueDate'), 'date');
      const items = invoice.items || [];
      const subtotal = formatCurrency(invoice.subtotal);
      const gst = formatCurrency(invoice.gst);
      const total = formatCurrency(invoice.total);

      // Header
      doc.setFontSize(22);
      doc.setTextColor(41, 128, 185);
      doc.text('INVOICE', 14, 22);

      doc.setFontSize(10);
      doc.setTextColor(100);
      doc.text('Construction Field Management', 14, 30);
      doc.text('123 Construction Ave, City, State 12345', 14, 35);
      doc.text('Email: billing@company.com', 14, 40);

      // Invoice Details
      doc.setFontSize(10);
      doc.setTextColor(0);
      doc.text(`Invoice #: ${invoiceNumber}`, 140, 30);
      doc.text(`Date: ${issueDate}`, 140, 35);
      doc.text(`Due Date: ${dueDate}`, 140, 40);

      // Bill To
      doc.text('Bill To:', 14, 55);
      doc.setFontSize(12);
      doc.text(clientName || 'Client Name', 14, 62);
      doc.setFontSize(10);
      doc.text(projectName || 'Project Name', 14, 68);

      // Table
      const tableColumn = ["Description", "Quantity", "Unit", "Rate", "Amount"];
      const tableRows = [];

      items.forEach(item => {
        const itemData = [
          item.description,
          item.quantity,
          item.unit,
          formatCurrency(item.rate || 0),
          formatCurrency(item.amount || 0)
        ];
        tableRows.push(itemData);
      });

      autoTable(doc, {
        head: [tableColumn],
        body: tableRows,
        startY: 75,
        theme: 'grid',
        headStyles: { fillColor: [41, 128, 185] },
        columnStyles: {
          0: { cellWidth: 80 },
          1: { halign: 'center' },
          2: { halign: 'center' },
          3: { halign: 'right' },
          4: { halign: 'right' }
        }
      });

      // Totals
      // @ts-ignore
      const finalY = (doc).lastAutoTable.finalY + 10;

      doc.text(`Subtotal:`, 140, finalY);
      doc.text(`${subtotal}`, 180, finalY, { align: 'right' });

      doc.text(`GST (18%):`, 140, finalY + 5);
      doc.text(`${gst}`, 180, finalY + 5, { align: 'right' });

      doc.setFontSize(12);
      doc.setFont(undefined, 'bold');
      doc.text(`Total:`, 140, finalY + 12);
      doc.text(`${total}`, 180, finalY + 12, { align: 'right' });

      // Footer
      doc.setFontSize(10);
      doc.setFont(undefined, 'normal');
      doc.text('Thank you for your business!', 14, finalY + 30);

      doc.save(`${invoiceNumber}.pdf`);
    } catch (err) {
      console.error('PDF Generation Error:', err);
      alert('Failed to generate PDF: ' + err.message);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <Loader className="mx-auto mb-4" />
          <p className="text-gray-600">Loading invoices...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-gray-900">Invoices & Billing</h1>
          <p className="text-gray-600 mt-1">Manage project invoices and payments</p>
        </div>
        {usingMockData && (
          <Badge variant="warning">Demo Data</Badge>
        )}
      </div>

      {/* Filter Tabs */}
      <Card>
        <div className="flex gap-2 overflow-x-auto">
          {['all', 'pending', 'paid'].map((status) => (
            <button
              key={status}
              onClick={() => setFilterStatus(status)}
              className={`px-4 py-2 rounded-lg font-medium transition-colors whitespace-nowrap ${filterStatus === status
                ? 'bg-primary-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
            >
              {status.charAt(0).toUpperCase() + status.slice(1)}
            </button>
          ))}
        </div>
      </Card>

      {/* Invoices List */}
      <div className="space-y-4">
        {filteredInvoices.length === 0 ? (
          <Card>
            <CardContent>
              <div className="text-center py-12">
                <DocumentIcon className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500">No invoices found</p>
              </div>
            </CardContent>
          </Card>
        ) : (
          filteredInvoices.map((invoice) => {
            const invoiceNumber = getProp(invoice, 'invoice_number', 'invoiceNumber');
            const projectName = getProp(invoice, 'project_name', 'projectName');
            const clientName = getProp(invoice, 'client_name', 'clientName');
            const issueDate = getProp(invoice, 'issue_date', 'issueDate');
            const dueDate = getProp(invoice, 'due_date', 'dueDate');

            return (
              <Card key={invoice.id} hover onClick={() => setSelectedInvoice(invoice)}>
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <DocumentIcon className="w-6 h-6 text-primary-600" />
                      <div>
                        <h3 className="font-semibold text-gray-900">{invoiceNumber}</h3>
                        <p className="text-sm text-gray-600">{projectName}</p>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <StatusBadge status={invoice.status} />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
                  <div>
                    <p className="text-sm text-gray-600">Client</p>
                    <p className="text-sm font-medium text-gray-900">{clientName}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Issue Date</p>
                    <p className="text-sm font-medium text-gray-900">{formatDate(issueDate, 'date')}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Due Date</p>
                    <p className="text-sm font-medium text-gray-900">{formatDate(dueDate, 'date')}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Total Amount</p>
                    <p className="text-lg font-bold text-gray-900">{formatCurrency(invoice.total)}</p>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-4 border-t border-gray-200">
                  <div className="flex items-center gap-4 text-sm">
                    <span className="text-gray-600">Subtotal: {formatCurrency(invoice.subtotal)}</span>
                    <span className="text-gray-600">GST (18%): {formatCurrency(invoice.gst)}</span>
                  </div>
                  <Button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDownloadPDF(invoice);
                    }}
                    variant="outline"
                    size="sm"
                    icon={<DownloadIcon className="w-4 h-4" />}
                  >
                    Download PDF
                  </Button>
                </div>
              </Card>
            );
          })
        )}
      </div>

      {/* Invoice Details Modal */}
      {selectedInvoice && (
        <Modal
          isOpen={!!selectedInvoice}
          onClose={() => setSelectedInvoice(null)}
          title={`Invoice: ${getProp(selectedInvoice, 'invoice_number', 'invoiceNumber')}`}
          size="xl"
        >
          <div className="space-y-6">
            {/* Invoice Header */}
            <div className="grid grid-cols-2 gap-6 pb-6 border-b border-gray-200">
              <div>
                <h4 className="font-semibold text-gray-900 mb-2">Bill To:</h4>
                <p className="text-gray-900">{getProp(selectedInvoice, 'client_name', 'clientName')}</p>
                <p className="text-sm text-gray-600 mt-1">{getProp(selectedInvoice, 'project_name', 'projectName')}</p>
              </div>
              <div className="text-right">
                <p className="text-sm text-gray-600">Issue Date</p>
                <p className="font-medium text-gray-900">{formatDate(getProp(selectedInvoice, 'issue_date', 'issueDate'), 'date')}</p>
                <p className="text-sm text-gray-600 mt-2">Due Date</p>
                <p className="font-medium text-gray-900">{formatDate(getProp(selectedInvoice, 'due_date', 'dueDate'), 'date')}</p>
                {getProp(selectedInvoice, 'paid_date', 'paidDate') && (
                  <>
                    <p className="text-sm text-gray-600 mt-2">Paid Date</p>
                    <p className="font-medium text-green-600">{formatDate(getProp(selectedInvoice, 'paid_date', 'paidDate'), 'date')}</p>
                  </>
                )}
              </div>
            </div>

            {/* Items Table */}
            <div>
              <h4 className="font-semibold text-gray-900 mb-3">Invoice Items</h4>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="text-left py-3 px-4 text-sm font-medium text-gray-700">Description</th>
                      <th className="text-center py-3 px-4 text-sm font-medium text-gray-700">Qty</th>
                      <th className="text-center py-3 px-4 text-sm font-medium text-gray-700">Unit</th>
                      <th className="text-right py-3 px-4 text-sm font-medium text-gray-700">Rate</th>
                      <th className="text-right py-3 px-4 text-sm font-medium text-gray-700">Amount</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(selectedInvoice.items || []).map((item, index) => (
                      <tr key={index} className="border-t border-gray-200">
                        <td className="py-3 px-4 text-gray-900">{item.description}</td>
                        <td className="py-3 px-4 text-center text-gray-900">{item.quantity}</td>
                        <td className="py-3 px-4 text-center text-gray-600">{item.unit}</td>
                        <td className="py-3 px-4 text-right text-gray-900">{formatCurrency(item.rate)}</td>
                        <td className="py-3 px-4 text-right font-medium text-gray-900">{formatCurrency(item.amount)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Totals */}
            <div className="bg-gray-50 rounded-lg p-6">
              <div className="space-y-3">
                <div className="flex justify-between text-gray-700">
                  <span>Subtotal:</span>
                  <span className="font-medium">{formatCurrency(selectedInvoice.subtotal)}</span>
                </div>
                <div className="flex justify-between text-gray-700">
                  <span>GST (18%):</span>
                  <span className="font-medium">{formatCurrency(selectedInvoice.gst)}</span>
                </div>
                <div className="flex justify-between text-xl font-bold text-gray-900 pt-3 border-t-2 border-gray-300">
                  <span>Total Amount:</span>
                  <span>{formatCurrency(selectedInvoice.total)}</span>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-3 pt-6 border-t border-gray-200">
              <Button
                onClick={() => handleDownloadPDF(selectedInvoice)}
                variant="primary"
                fullWidth
                icon={<DownloadIcon className="w-5 h-5" />}
              >
                Download PDF
              </Button>
              <Button
                onClick={() => setSelectedInvoice(null)}
                variant="secondary"
                fullWidth
              >
                Close
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};

export default Invoices;
