import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Download, FileText, CheckCircle, Clock, Users, DollarSign } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { invoiceData } from '../../data/mockData';
import { formatCurrency } from '../../lib/utils';

const COLORS = ['#3b82f6', '#06b6d4', '#10b981', '#f59e0b', '#f97316'];

const statusColors = {
  pending: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/40 dark:text-yellow-400',
  paid: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-400',
};

export default function InvoicePage() {
  const navigate = useNavigate();
  const invoice = invoiceData;
  const remaining = invoice.totalBudget - invoice.totalSpent;

  const budgetChartData = [
    { name: 'Spent', value: invoice.totalSpent },
    { name: 'Remaining', value: Math.max(0, remaining) },
  ];

  return (
    <div className="space-y-6">
      {/* Back */}
      <button
        onClick={() => navigate('/trips')}
        className="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400 hover:text-primary-600 dark:hover:text-primary-400 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" /> Back to My Trips
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Invoice main */}
        <div className="lg:col-span-2 space-y-4">
          {/* Header card */}
          <div className="card p-5">
            <div className="flex gap-4">
              <div className="w-20 h-20 bg-slate-200 dark:bg-slate-700 rounded-xl overflow-hidden flex-shrink-0">
                <img
                  src={invoice.tripImage}
                  alt={invoice.tripName}
                  className="w-full h-full object-cover"
                  onError={(e) => { e.target.style.display='none'; }}
                />
              </div>
              <div className="flex-1 min-w-0">
                <h2 className="font-bold text-slate-900 dark:text-white text-base">{invoice.tripName}</h2>
                <p className="text-slate-400 text-xs mt-0.5">{invoice.dates} · {invoice.cities}</p>
                <p className="text-slate-400 text-xs">Created by {invoice.createdBy}</p>
              </div>
              <div className="text-right flex-shrink-0">
                <p className="text-xs text-slate-400">Invoice ID</p>
                <p className="text-sm font-mono font-semibold text-slate-700 dark:text-slate-200">{invoice.invoiceId}</p>
                <p className="text-xs text-slate-400 mt-1">Generated</p>
                <p className="text-xs text-slate-600 dark:text-slate-300">
                  {new Date(invoice.generatedDate).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                </p>
              </div>
            </div>

            <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-700 grid grid-cols-2 gap-4">
              <div>
                <p className="label-text mb-1">Traveler Details</p>
                <div className="flex flex-wrap gap-1.5">
                  {invoice.travelers.map((t) => (
                    <span key={t} className="inline-flex items-center gap-1 text-xs px-2 py-0.5 bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 rounded-full">
                      <Users className="w-3 h-3" /> {t}
                    </span>
                  ))}
                </div>
              </div>
              <div>
                <p className="label-text mb-1">Payment Status</p>
                <span className={`badge text-sm px-3 py-1 ${statusColors[invoice.paymentStatus]}`}>
                  {invoice.paymentStatus === 'pending' ? <><Clock className="w-3.5 h-3.5 inline mr-1" />Pending</> : <><CheckCircle className="w-3.5 h-3.5 inline mr-1" />Paid</>}
                </span>
              </div>
            </div>
          </div>

          {/* Invoice table */}
          <div className="card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-800/50 border-b border-slate-100 dark:border-slate-700">
                    <th className="text-left px-4 py-3 label-text w-8">#</th>
                    <th className="text-left px-4 py-3 label-text">Category</th>
                    <th className="text-left px-4 py-3 label-text">Description</th>
                    <th className="text-left px-4 py-3 label-text">Qty/Details</th>
                    <th className="text-right px-4 py-3 label-text">Unit Cost</th>
                    <th className="text-right px-4 py-3 label-text">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-700/50">
                  {invoice.lineItems.map((item, idx) => (
                    <tr key={item.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-700/20 transition-colors">
                      <td className="px-4 py-3 text-slate-400 text-xs">{idx + 1}</td>
                      <td className="px-4 py-3">
                        <span className="text-xs px-2 py-0.5 bg-primary-50 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300 rounded-full font-medium">
                          {item.category}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-slate-700 dark:text-slate-200">{item.description}</td>
                      <td className="px-4 py-3 text-slate-500 dark:text-slate-400 text-xs">{item.qty}</td>
                      <td className="px-4 py-3 text-right text-slate-600 dark:text-slate-300">{formatCurrency(item.unitCost)}</td>
                      <td className="px-4 py-3 text-right font-semibold text-slate-800 dark:text-slate-100">{formatCurrency(item.amount)}</td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr className="border-t border-slate-200 dark:border-slate-700">
                    <td colSpan={4} />
                    <td className="px-4 py-2 text-right text-xs text-slate-500">Subtotal</td>
                    <td className="px-4 py-2 text-right font-medium text-slate-800 dark:text-slate-100">{formatCurrency(invoice.subtotal)}</td>
                  </tr>
                  <tr>
                    <td colSpan={4} />
                    <td className="px-4 py-2 text-right text-xs text-slate-500">Tax (5%)</td>
                    <td className="px-4 py-2 text-right font-medium text-slate-800 dark:text-slate-100">{formatCurrency(invoice.tax)}</td>
                  </tr>
                  <tr>
                    <td colSpan={4} />
                    <td className="px-4 py-2 text-right text-xs text-emerald-600">Discount</td>
                    <td className="px-4 py-2 text-right font-medium text-emerald-600">-{formatCurrency(invoice.discount)}</td>
                  </tr>
                  <tr className="bg-slate-50 dark:bg-slate-800/50">
                    <td colSpan={4} />
                    <td className="px-4 py-3 text-right font-bold text-slate-900 dark:text-white">Grand Total</td>
                    <td className="px-4 py-3 text-right font-bold text-lg text-primary-600 dark:text-primary-400">{formatCurrency(invoice.grandTotal)}</td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>

          {/* Actions */}
          <div className="flex flex-wrap gap-3">
            <button className="btn-secondary flex items-center gap-2">
              <Download className="w-4 h-4" /> Download Invoice
            </button>
            <button className="btn-secondary flex items-center gap-2">
              <FileText className="w-4 h-4" /> Export as PDF
            </button>
            <button className="ml-auto btn-primary flex items-center gap-2">
              <CheckCircle className="w-4 h-4" /> Mark as Paid
            </button>
          </div>
        </div>

        {/* Budget insights sidebar */}
        <div className="space-y-4">
          <div className="card p-4">
            <h2 className="section-title mb-4">Budget Insights</h2>

            {/* Simple pie */}
            <div className="h-36">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={budgetChartData}
                    cx="50%"
                    cy="50%"
                    innerRadius={35}
                    outerRadius={58}
                    paddingAngle={2}
                    dataKey="value"
                  >
                    <Cell fill="#3b82f6" />
                    <Cell fill={remaining < 0 ? '#ef4444' : '#e2e8f0'} />
                  </Pie>
                  <Tooltip formatter={(v) => formatCurrency(v)} contentStyle={{ fontSize: '12px', borderRadius: '8px' }} />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div className="space-y-2 mt-2">
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-primary-500" />
                  <span className="text-xs text-slate-600 dark:text-slate-300">Total Budget</span>
                </div>
                <span className="text-sm font-semibold text-slate-800 dark:text-slate-100">{formatCurrency(invoice.totalBudget)}</span>
              </div>
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-blue-400" />
                  <span className="text-xs text-slate-600 dark:text-slate-300">Total Spent</span>
                </div>
                <span className="text-sm font-semibold text-slate-800 dark:text-slate-100">{formatCurrency(invoice.totalSpent)}</span>
              </div>
              <div className="flex justify-between items-center pt-2 border-t border-slate-100 dark:border-slate-700">
                <div className="flex items-center gap-2">
                  <div className={`w-3 h-3 rounded-full ${remaining < 0 ? 'bg-red-500' : 'bg-emerald-500'}`} />
                  <span className="text-xs text-slate-600 dark:text-slate-300">Remaining</span>
                </div>
                <span className={`text-sm font-bold ${remaining < 0 ? 'text-red-500' : 'text-emerald-600 dark:text-emerald-400'}`}>
                  {remaining < 0 ? '-' : ''}{formatCurrency(Math.abs(remaining))}
                </span>
              </div>
            </div>

            {remaining < 0 && (
              <div className="mt-3 p-2.5 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg text-xs text-red-600 dark:text-red-400">
                ⚠️ Over budget by {formatCurrency(Math.abs(remaining))}
              </div>
            )}

            <button
              onClick={() => {}}
              className="mt-3 w-full btn-secondary text-sm justify-center"
            >
              <DollarSign className="w-3.5 h-3.5" /> View Full Budget
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
