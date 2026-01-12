import React, { useState } from 'react';
import { Card, CardTitle, CardContent } from '../components/ui/Card';
import { Badge, StatusBadge } from '../components/ui/Badge';
import Button from '../components/ui/Button';
import Modal from '../components/ui/Modal';
import { DocumentIcon, DownloadIcon } from '../components/ui/Icons';
import { formatCurrency, formatDate } from '../utils/helpers';
import { mockInvoices } from '../data/mockData';

const Invoices = () => {
  const [selectedInvoice, setSelectedInvoice] = useState(null);
  const [filterStatus, setFilterStatus] = useState('all');

  const filteredInvoices = filterStatus === 'all'
    ? mockInvoices
    : mockInvoices.filter(inv => inv.status === filterStatus);

  const handleDownloadPDF = (invoice) => {
    alert(`PDF download for invoice ${invoice.invoiceNumber} (Mock action)`);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl md:text-3xl font-bold text-gray-900">Invoices & Billing</h1>
        <p className="text-gray-600 mt-1">Manage project invoices and payments</p>
      </div>

      {/* Filter Tabs */}
      <Card>
        <div className="flex gap-2 overflow-x-auto">
          {['all', 'pending', 'paid'].map((status) => (
            <button
              key={status}
              onClick={() => setFilterStatus(status)}
              className={`px-4 py-2 rounded-lg font-medium transition-colors whitespace-nowrap ${
                filterStatus === status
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
        {filteredInvoices.map((invoice) => (
          <Card key={invoice.id} hover onClick={() => setSelectedInvoice(invoice)}>
            <div className="flex items-start justify-between mb-4">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <DocumentIcon className="w-6 h-6 text-primary-600" />
                  <div>
                    <h3 className="font-semibold text-gray-900">{invoice.invoiceNumber}</h3>
                    <p className="text-sm text-gray-600">{invoice.projectName}</p>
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
                <p className="text-sm font-medium text-gray-900">{invoice.clientName}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Issue Date</p>
                <p className="text-sm font-medium text-gray-900">{formatDate(invoice.issueDate, 'date')}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Due Date</p>
                <p className="text-sm font-medium text-gray-900">{formatDate(invoice.dueDate, 'date')}</p>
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
        ))}
      </div>

      {/* Invoice Details Modal */}
      {selectedInvoice && (
        <Modal
          isOpen={!!selectedInvoice}
          onClose={() => setSelectedInvoice(null)}
          title={`Invoice: ${selectedInvoice.invoiceNumber}`}
          size="xl"
        >
          <div className="space-y-6">
            {/* Invoice Header */}
            <div className="grid grid-cols-2 gap-6 pb-6 border-b border-gray-200">
              <div>
                <h4 className="font-semibold text-gray-900 mb-2">Bill To:</h4>
                <p className="text-gray-900">{selectedInvoice.clientName}</p>
                <p className="text-sm text-gray-600 mt-1">{selectedInvoice.projectName}</p>
              </div>
              <div className="text-right">
                <p className="text-sm text-gray-600">Issue Date</p>
                <p className="font-medium text-gray-900">{formatDate(selectedInvoice.issueDate, 'date')}</p>
                <p className="text-sm text-gray-600 mt-2">Due Date</p>
                <p className="font-medium text-gray-900">{formatDate(selectedInvoice.dueDate, 'date')}</p>
                {selectedInvoice.paidDate && (
                  <>
                    <p className="text-sm text-gray-600 mt-2">Paid Date</p>
                    <p className="font-medium text-green-600">{formatDate(selectedInvoice.paidDate, 'date')}</p>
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
                    {selectedInvoice.items.map((item, index) => (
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
