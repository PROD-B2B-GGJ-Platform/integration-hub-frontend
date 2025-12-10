import React, { useState } from 'react';
import ReactDOM from 'react-dom/client';
import './styles/index.css';
import {
  Network, RefreshCw, CheckCircle, AlertTriangle, XCircle, Clock,
  Settings, Filter, Download, Play, Pause, Database, Globe,
  Briefcase, Code, DollarSign, FileText, Search, Plus, Edit,
  Trash2, Eye, Link as LinkIcon, Activity, Zap, Bell, Users
} from 'lucide-react';

// Types
interface Integration {
  id: string;
  name: string;
  type: 'HRMS' | 'JOB_BOARD' | 'PAYROLL' | 'ASSESSMENT';
  status: 'connected' | 'disconnected' | 'syncing' | 'error';
  lastSync: string;
  nextSync?: string;
  recordsSynced: number;
  errorCount: number;
}

interface SyncLog {
  id: string;
  integration: string;
  timestamp: string;
  status: 'success' | 'failed';
  recordsProcessed: number;
  duration: string;
  message?: string;
}

// Mock Data
const mockIntegrations: Integration[] = [
  { id: '1', name: 'Workday HCM', type: 'HRMS', status: 'connected', lastSync: '2025-12-08 17:30:00', nextSync: '2025-12-08 18:00:00', recordsSynced: 1245, errorCount: 0 },
  { id: '2', name: 'SAP SuccessFactors', type: 'HRMS', status: 'connected', lastSync: '2025-12-08 17:15:00', nextSync: '2025-12-08 17:45:00', recordsSynced: 892, errorCount: 2 },
  { id: '3', name: 'GreytHR', type: 'HRMS', status: 'disconnected', lastSync: '2025-12-07 15:00:00', recordsSynced: 456, errorCount: 15 },
  { id: '4', name: 'LinkedIn Jobs', type: 'JOB_BOARD', status: 'connected', lastSync: '2025-12-08 17:45:00', nextSync: '2025-12-08 18:15:00', recordsSynced: 67, errorCount: 0 },
  { id: '5', name: 'Indeed', type: 'JOB_BOARD', status: 'syncing', lastSync: '2025-12-08 17:48:00', recordsSynced: 34, errorCount: 0 },
  { id: '6', name: 'Greytip Payroll', type: 'PAYROLL', status: 'connected', lastSync: '2025-12-08 09:00:00', nextSync: '2025-12-09 09:00:00', recordsSynced: 325, errorCount: 0 },
  { id: '7', name: 'HackerRank Assessments', type: 'ASSESSMENT', status: 'connected', lastSync: '2025-12-08 16:30:00', nextSync: '2025-12-08 18:30:00', recordsSynced: 89, errorCount: 1 },
];

const mockLogs: SyncLog[] = [
  { id: '1', integration: 'Workday HCM', timestamp: '2025-12-08 17:30:00', status: 'success', recordsProcessed: 156, duration: '2.3s', message: 'Employee data synced successfully' },
  { id: '2', integration: 'LinkedIn Jobs', timestamp: '2025-12-08 17:45:00', status: 'success', recordsProcessed: 12, duration: '0.8s', message: '12 jobs posted to LinkedIn' },
  { id: '3', integration: 'SAP SuccessFactors', timestamp: '2025-12-08 17:15:00', status: 'failed', recordsProcessed: 0, duration: '15.2s', message: 'Authentication failed - token expired' },
  { id: '4', integration: 'HackerRank', timestamp: '2025-12-08 16:30:00', status: 'success', recordsProcessed: 8, duration: '1.1s', message: 'Assessment results synced' },
  { id: '5', integration: 'Greytip Payroll', timestamp: '2025-12-08 09:00:00', status: 'success', recordsProcessed: 325, duration: '8.7s', message: 'Payroll data synced' },
];

function IntegrationHub() {
  const [activeTab, setActiveTab] = useState('overview');
  const [integrations, setIntegrations] = useState<Integration[]>(mockIntegrations);
  const [searchFilter, setSearchFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const tabs = [
    { id: 'overview', label: 'Overview', icon: Network },
    { id: 'hrms', label: 'HRMS Connectors', icon: Database },
    { id: 'jobboards', label: 'Job Boards', icon: Briefcase },
    { id: 'payroll', label: 'Payroll', icon: DollarSign },
    { id: 'assessment', label: 'Assessments', icon: Code },
    { id: 'logs', label: 'Sync Logs', icon: FileText },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  const getStatusColor = (status: Integration['status']) => {
    switch(status) {
      case 'connected': return 'text-green-500 bg-green-500/10';
      case 'syncing': return 'text-blue-500 bg-blue-500/10';
      case 'disconnected': return 'text-gray-500 bg-gray-500/10';
      case 'error': return 'text-red-500 bg-red-500/10';
      default: return 'text-gray-500 bg-gray-500/10';
    }
  };

  const getStatusIcon = (status: Integration['status']) => {
    switch(status) {
      case 'connected': return <CheckCircle className="w-4 h-4" />;
      case 'syncing': return <RefreshCw className="w-4 h-4 animate-spin" />;
      case 'disconnected': return <XCircle className="w-4 h-4" />;
      case 'error': return <AlertTriangle className="w-4 h-4" />;
      default: return <Activity className="w-4 h-4" />;
    }
  };

  const handleSync = (id: string) => {
    setIntegrations(prev => prev.map(int => 
      int.id === id ? { ...int, status: 'syncing' as const } : int
    ));
    setTimeout(() => {
      setIntegrations(prev => prev.map(int => 
        int.id === id ? { ...int, status: 'connected' as const, lastSync: new Date().toISOString().slice(0, 19).replace('T', ' ') } : int
      ));
    }, 3000);
  };

  const OverviewTab = () => {
    const connectedCount = integrations.filter(i => i.status === 'connected').length;
    const errorCount = integrations.filter(i => i.status === 'error' || i.status === 'disconnected').length;
    const totalRecords = integrations.reduce((sum, i) => sum + i.recordsSynced, 0);
    const totalErrors = integrations.reduce((sum, i) => sum + i.errorCount, 0);

    return (
      <div>
        <h2 className="text-lg font-bold text-white mb-4">Integration Overview</h2>
        
        {/* Stats Cards */}
        <div className="grid grid-cols-4 gap-4 mb-6">
          <div className="bg-gray-800 rounded-lg p-4 border border-gray-700">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs text-gray-400">Total Integrations</span>
              <Network className="w-4 h-4 text-cyan-500" />
            </div>
            <div className="text-2xl font-bold text-white">{integrations.length}</div>
          </div>
          <div className="bg-gray-800 rounded-lg p-4 border border-gray-700">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs text-gray-400">Connected</span>
              <CheckCircle className="w-4 h-4 text-green-500" />
            </div>
            <div className="text-2xl font-bold text-white">{connectedCount}</div>
          </div>
          <div className="bg-gray-800 rounded-lg p-4 border border-gray-700">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs text-gray-400">Total Records Synced</span>
              <Database className="w-4 h-4 text-blue-500" />
            </div>
            <div className="text-2xl font-bold text-white">{totalRecords.toLocaleString()}</div>
          </div>
          <div className="bg-gray-800 rounded-lg p-4 border border-gray-700">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs text-gray-400">Issues</span>
              <AlertTriangle className="w-4 h-4 text-red-500" />
            </div>
            <div className="text-2xl font-bold text-white">{errorCount}</div>
          </div>
        </div>

        {/* Integration Cards */}
        <div className="grid grid-cols-2 gap-4">
          {integrations.map(integration => (
            <div key={integration.id} className="bg-gray-800 rounded-lg border border-gray-700 p-4">
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded ${getStatusColor(integration.status)}`}>
                    {getStatusIcon(integration.status)}
                  </div>
                  <div>
                    <div className="text-sm font-semibold text-white">{integration.name}</div>
                    <div className="text-xs text-gray-400">{integration.type}</div>
                  </div>
                </div>
                <button
                  onClick={() => handleSync(integration.id)}
                  disabled={integration.status === 'syncing'}
                  className="p-2 hover:bg-gray-700 rounded transition-colors disabled:opacity-50"
                >
                  <RefreshCw className={`w-4 h-4 text-cyan-500 ${integration.status === 'syncing' ? 'animate-spin' : ''}`} />
                </button>
              </div>
              
              <div className="space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-gray-400">Last Sync:</span>
                  <span className="text-white">{integration.lastSync}</span>
                </div>
                {integration.nextSync && (
                  <div className="flex justify-between">
                    <span className="text-gray-400">Next Sync:</span>
                    <span className="text-white">{integration.nextSync}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-gray-400">Records:</span>
                  <span className="text-white">{integration.recordsSynced.toLocaleString()}</span>
                </div>
                {integration.errorCount > 0 && (
                  <div className="flex justify-between">
                    <span className="text-gray-400">Errors:</span>
                    <span className="text-red-500">{integration.errorCount}</span>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  const HRMSTab = () => {
    const hrmsIntegrations = integrations.filter(i => i.type === 'HRMS');
    
    return (
      <div>
        <h2 className="text-lg font-bold text-white mb-4">HRMS Connectors</h2>
        
        {hrmsIntegrations.map(integration => (
          <div key={integration.id} className="bg-gray-800 rounded-lg border border-gray-700 p-6 mb-4">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <Database className="w-6 h-6 text-cyan-500" />
                <div>
                  <div className="text-lg font-semibold text-white">{integration.name}</div>
                  <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs ${getStatusColor(integration.status)}`}>
                    {getStatusIcon(integration.status)}
                    {integration.status}
                  </span>
                </div>
              </div>
              <div className="flex gap-2">
                <button className="px-4 py-2 bg-cyan-600 hover:bg-cyan-700 text-white text-sm rounded-lg transition-colors flex items-center gap-2">
                  <Play className="w-4 h-4" />
                  Sync Now
                </button>
                <button className="px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white text-sm rounded-lg transition-colors">
                  <Settings className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-6">
              <div>
                <h3 className="text-sm font-semibold text-gray-400 mb-3">Connection Details</h3>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-400">Endpoint:</span>
                    <span className="text-white font-mono">api.{integration.name.toLowerCase().replace(' ', '')}.com</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Last Sync:</span>
                    <span className="text-white">{integration.lastSync}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Records:</span>
                    <span className="text-white">{integration.recordsSynced.toLocaleString()}</span>
                  </div>
                </div>
              </div>

              <div>
                <h3 className="text-sm font-semibold text-gray-400 mb-3">Sync Configuration (PLACEHOLDER)</h3>
                <div className="space-y-2">
                  <div>
                    <label className="text-xs text-gray-400 block mb-1">Sync Schedule</label>
                    <select className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded text-sm text-white">
                      <option>Every 30 minutes</option>
                      <option>Hourly</option>
                      <option>Daily</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-xs text-gray-400 block mb-1">API Key</label>
                    <input type="password" value="••••••••••••••••" readOnly className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded text-sm text-white" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  };

  const JobBoardsTab = () => {
    const jobBoardIntegrations = integrations.filter(i => i.type === 'JOB_BOARD');
    
    return (
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-white">Job Board Integrations</h2>
          <button className="px-4 py-2 bg-cyan-600 hover:bg-cyan-700 text-white text-sm rounded-lg transition-colors flex items-center gap-2">
            <Plus className="w-4 h-4" />
            Post New Job
          </button>
        </div>

        {jobBoardIntegrations.map(integration => (
          <div key={integration.id} className="bg-gray-800 rounded-lg border border-gray-700 p-6 mb-4">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <Briefcase className="w-6 h-6 text-cyan-500" />
                <div>
                  <div className="text-lg font-semibold text-white">{integration.name}</div>
                  <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs ${getStatusColor(integration.status)}`}>
                    {getStatusIcon(integration.status)}
                    {integration.status}
                  </span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4 mb-4">
              <div className="p-3 bg-gray-700 rounded-lg">
                <div className="text-xs text-gray-400 mb-1">Active Jobs</div>
                <div className="text-2xl font-bold text-white">{integration.recordsSynced}</div>
              </div>
              <div className="p-3 bg-gray-700 rounded-lg">
                <div className="text-xs text-gray-400 mb-1">Applications</div>
                <div className="text-2xl font-bold text-white">234</div>
              </div>
              <div className="p-3 bg-gray-700 rounded-lg">
                <div className="text-xs text-gray-400 mb-1">Last Posted</div>
                <div className="text-sm text-white">{integration.lastSync.split(' ')[0]}</div>
              </div>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-gray-400 mb-2">Recent Job Postings</h3>
              <div className="space-y-2">
                {['Senior Full Stack Developer', 'Product Manager', 'DevOps Engineer'].map((job, idx) => (
                  <div key={idx} className="flex items-center justify-between p-2 bg-gray-700 rounded">
                    <span className="text-sm text-white">{job}</span>
                    <div className="flex gap-2">
                      <button className="p-1 hover:bg-gray-600 rounded">
                        <Eye className="w-4 h-4 text-gray-400" />
                      </button>
                      <button className="p-1 hover:bg-gray-600 rounded">
                        <Edit className="w-4 h-4 text-gray-400" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  };

  const PayrollTab = () => {
    const payrollIntegration = integrations.find(i => i.type === 'PAYROLL');
    
    return (
      <div>
        <h2 className="text-lg font-bold text-white mb-4">Payroll Integration</h2>
        
        {payrollIntegration && (
          <div className="bg-gray-800 rounded-lg border border-gray-700 p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <DollarSign className="w-6 h-6 text-cyan-500" />
                <div>
                  <div className="text-lg font-semibold text-white">{payrollIntegration.name}</div>
                  <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs ${getStatusColor(payrollIntegration.status)}`}>
                    {getStatusIcon(payrollIntegration.status)}
                    {payrollIntegration.status}
                  </span>
                </div>
              </div>
              <button className="px-4 py-2 bg-cyan-600 hover:bg-cyan-700 text-white text-sm rounded-lg transition-colors flex items-center gap-2">
                <RefreshCw className="w-4 h-4" />
                Sync Payroll Data
              </button>
            </div>

            <div className="grid grid-cols-4 gap-4 mb-6">
              <div className="p-4 bg-gray-700 rounded-lg">
                <div className="text-xs text-gray-400 mb-1">Employees</div>
                <div className="text-2xl font-bold text-white">{payrollIntegration.recordsSynced}</div>
              </div>
              <div className="p-4 bg-gray-700 rounded-lg">
                <div className="text-xs text-gray-400 mb-1">Last Sync</div>
                <div className="text-sm text-white">{payrollIntegration.lastSync.split(' ')[0]}</div>
              </div>
              <div className="p-4 bg-gray-700 rounded-lg">
                <div className="text-xs text-gray-400 mb-1">Next Sync</div>
                <div className="text-sm text-white">{payrollIntegration.nextSync?.split(' ')[0]}</div>
              </div>
              <div className="p-4 bg-gray-700 rounded-lg">
                <div className="text-xs text-gray-400 mb-1">Status</div>
                <div className="text-sm text-green-500">Active</div>
              </div>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-gray-400 mb-3">Sync Configuration</h3>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs text-gray-400 block mb-1">API Endpoint</label>
                  <input type="text" value="https://api.greytip.com/v1" readOnly className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded text-sm text-white" />
                </div>
                <div>
                  <label className="text-xs text-gray-400 block mb-1">Sync Schedule</label>
                  <select className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded text-sm text-white">
                    <option>Daily at 9:00 AM</option>
                    <option>Weekly</option>
                    <option>Monthly</option>
                  </select>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  };

  const AssessmentTab = () => {
    const assessmentIntegration = integrations.find(i => i.type === 'ASSESSMENT');
    
    return (
      <div>
        <h2 className="text-lg font-bold text-white mb-4">Assessment Integration</h2>
        
        {assessmentIntegration && (
          <div className="bg-gray-800 rounded-lg border border-gray-700 p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <Code className="w-6 h-6 text-cyan-500" />
                <div>
                  <div className="text-lg font-semibold text-white">{assessmentIntegration.name}</div>
                  <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs ${getStatusColor(assessmentIntegration.status)}`}>
                    {getStatusIcon(assessmentIntegration.status)}
                    {assessmentIntegration.status}
                  </span>
                </div>
              </div>
              <button className="px-4 py-2 bg-cyan-600 hover:bg-cyan-700 text-white text-sm rounded-lg transition-colors flex items-center gap-2">
                <RefreshCw className="w-4 h-4" />
                Sync Tests
              </button>
            </div>

            <div className="grid grid-cols-3 gap-4 mb-6">
              <div className="p-4 bg-gray-700 rounded-lg">
                <div className="text-xs text-gray-400 mb-1">Tests Synced</div>
                <div className="text-2xl font-bold text-white">{assessmentIntegration.recordsSynced}</div>
              </div>
              <div className="p-4 bg-gray-700 rounded-lg">
                <div className="text-xs text-gray-400 mb-1">Candidates Assessed</div>
                <div className="text-2xl font-bold text-white">456</div>
              </div>
              <div className="p-4 bg-gray-700 rounded-lg">
                <div className="text-xs text-gray-400 mb-1">Avg Score</div>
                <div className="text-2xl font-bold text-white">78%</div>
              </div>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-gray-400 mb-2">Recent Assessment Results</h3>
              <div className="bg-gray-700 rounded-lg overflow-hidden">
                <table className="w-full">
                  <thead>
                    <tr className="bg-gray-600 text-left">
                      <th className="px-4 py-2 text-xs font-semibold text-gray-400 uppercase">Candidate</th>
                      <th className="px-4 py-2 text-xs font-semibold text-gray-400 uppercase">Test</th>
                      <th className="px-4 py-2 text-xs font-semibold text-gray-400 uppercase">Score</th>
                      <th className="px-4 py-2 text-xs font-semibold text-gray-400 uppercase">Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {['John Doe - Algorithm Test - 85%', 'Jane Smith - Frontend Challenge - 92%', 'Bob Wilson - System Design - 78%'].map((result, idx) => {
                      const [name, test, score] = result.split(' - ');
                      return (
                        <tr key={idx} className="border-t border-gray-600">
                          <td className="px-4 py-2 text-sm text-white">{name}</td>
                          <td className="px-4 py-2 text-sm text-gray-300">{test}</td>
                          <td className="px-4 py-2 text-sm text-cyan-500 font-semibold">{score}</td>
                          <td className="px-4 py-2 text-sm text-gray-400">2025-12-08</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  };

  const LogsTab = () => {
    return (
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-white">Sync Logs & History</h2>
          <div className="flex gap-2">
            <button className="px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white text-sm rounded-lg transition-colors flex items-center gap-2">
              <Filter className="w-4 h-4" />
              Filter
            </button>
            <button className="px-4 py-2 bg-cyan-600 hover:bg-cyan-700 text-white text-sm rounded-lg transition-colors flex items-center gap-2">
              <Download className="w-4 h-4" />
              Export CSV
            </button>
          </div>
        </div>

        <div className="bg-gray-800 rounded-lg border border-gray-700 overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="bg-gray-700 text-left">
                <th className="px-4 py-3 text-xs font-semibold text-gray-400 uppercase">Status</th>
                <th className="px-4 py-3 text-xs font-semibold text-gray-400 uppercase">Integration</th>
                <th className="px-4 py-3 text-xs font-semibold text-gray-400 uppercase">Timestamp</th>
                <th className="px-4 py-3 text-xs font-semibold text-gray-400 uppercase">Records</th>
                <th className="px-4 py-3 text-xs font-semibold text-gray-400 uppercase">Duration</th>
                <th className="px-4 py-3 text-xs font-semibold text-gray-400 uppercase">Message</th>
              </tr>
            </thead>
            <tbody>
              {mockLogs.map((log, index) => (
                <tr key={log.id} className={index % 2 === 0 ? 'bg-gray-800' : 'bg-gray-850'}>
                  <td className="px-4 py-3">
                    {log.status === 'success' ? (
                      <CheckCircle className="w-5 h-5 text-green-500" />
                    ) : (
                      <XCircle className="w-5 h-5 text-red-500" />
                    )}
                  </td>
                  <td className="px-4 py-3 text-sm font-medium text-white">{log.integration}</td>
                  <td className="px-4 py-3 text-sm text-gray-400">{log.timestamp}</td>
                  <td className="px-4 py-3 text-sm text-white">{log.recordsProcessed}</td>
                  <td className="px-4 py-3 text-sm text-gray-400">{log.duration}</td>
                  <td className="px-4 py-3 text-sm text-gray-300">{log.message}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  };

  const SettingsTab = () => {
    return (
      <div>
        <h2 className="text-lg font-bold text-white mb-4">Settings & Configuration</h2>
        
        <div className="space-y-4">
          <div className="bg-gray-800 rounded-lg border border-gray-700 p-6">
            <h3 className="text-lg font-semibold text-white mb-4">Global Sync Settings</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm text-gray-400 block mb-2">Default Sync Interval</label>
                <select className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded text-sm text-white">
                  <option>Every 15 minutes</option>
                  <option>Every 30 minutes</option>
                  <option>Hourly</option>
                  <option>Daily</option>
                </select>
              </div>
              <div>
                <label className="text-sm text-gray-400 block mb-2">Retry Policy</label>
                <select className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded text-sm text-white">
                  <option>3 attempts with exponential backoff</option>
                  <option>5 attempts</option>
                  <option>Manual retry only</option>
                </select>
              </div>
            </div>
          </div>

          <div className="bg-gray-800 rounded-lg border border-gray-700 p-6">
            <h3 className="text-lg font-semibold text-white mb-4">Notification Settings</h3>
            <div className="space-y-3">
              <label className="flex items-center gap-2">
                <input type="checkbox" defaultChecked className="rounded" />
                <span className="text-sm text-white">Notify on sync failures</span>
              </label>
              <label className="flex items-center gap-2">
                <input type="checkbox" defaultChecked className="rounded" />
                <span className="text-sm text-white">Notify on connection issues</span>
              </label>
              <label className="flex items-center gap-2">
                <input type="checkbox" className="rounded" />
                <span className="text-sm text-white">Daily summary email</span>
              </label>
            </div>
          </div>

          <div className="bg-gray-800 rounded-lg border border-gray-700 p-6">
            <h3 className="text-lg font-semibold text-white mb-4">Data Retention</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm text-gray-400 block mb-2">Keep Sync Logs For</label>
                <select className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded text-sm text-white">
                  <option>30 days</option>
                  <option>60 days</option>
                  <option>90 days</option>
                  <option>1 year</option>
                </select>
              </div>
              <div>
                <label className="text-sm text-gray-400 block mb-2">Archive Old Data</label>
                <select className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded text-sm text-white">
                  <option>After 6 months</option>
                  <option>After 1 year</option>
                  <option>Never</option>
                </select>
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-2">
            <button className="px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white text-sm rounded-lg transition-colors">
              Reset to Defaults
            </button>
            <button className="px-4 py-2 bg-cyan-600 hover:bg-cyan-700 text-white text-sm rounded-lg transition-colors">
              Save Changes
            </button>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      {/* Header - Unique Integration Hub Design */}
      <div className="bg-gradient-to-r from-gray-900 via-gray-800 to-gray-900 border-b-2 border-cyan-500/30 px-6 py-5 shadow-xl">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="relative">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-cyan-400 via-cyan-500 to-blue-600 flex items-center justify-center shadow-2xl shadow-cyan-500/50 ring-2 ring-cyan-400/30">
                <Network className="w-7 h-7 text-white" strokeWidth={2.5} />
              </div>
              <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 rounded-full border-2 border-gray-900 animate-pulse"></div>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-2xl font-bold text-white tracking-tight">Integration Hub</h1>
                <span className="px-2 py-0.5 bg-cyan-500/20 text-cyan-400 text-[10px] font-semibold rounded border border-cyan-500/30">LIVE</span>
              </div>
              <p className="text-xs text-gray-400 flex items-center gap-2">
                <span>External System Integrations</span>
                <span className="text-cyan-500">•</span>
                <span className="text-cyan-400 font-mono">localhost:3053</span>
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 px-4 py-2 bg-gray-800/50 border border-gray-700 rounded-lg backdrop-blur">
              <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse shadow-lg shadow-green-500/50"></div>
              <span className="text-xs text-gray-300 font-medium">Backend API</span>
              <span className="text-xs text-cyan-400 font-mono">:8200</span>
            </div>
            <a 
              href="http://localhost:8200/actuator/health" 
              target="_blank" 
              rel="noopener noreferrer"
              className="px-4 py-2 bg-cyan-600 hover:bg-cyan-500 rounded-lg text-xs font-semibold text-white transition-all duration-200 flex items-center gap-2 shadow-lg shadow-cyan-500/20 hover:shadow-cyan-500/40"
            >
              <Activity className="w-3.5 h-3.5" />
              Health Check
            </a>
          </div>
        </div>
      </div>

      {/* Tabs - Enhanced with Cyan Theme */}
      <div className="px-6 py-2 border-b border-gray-700/50 bg-gradient-to-b from-gray-900 to-gray-900/95 backdrop-blur">
        <div className="flex gap-1">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2.5 rounded-t-lg text-sm font-medium transition-all duration-200 flex items-center gap-2 relative ${
                activeTab === tab.id
                  ? 'bg-gray-800 text-cyan-400 shadow-lg'
                  : 'text-gray-400 hover:text-cyan-300 hover:bg-gray-800/50'
              }`}
            >
              {activeTab === tab.id && (
                <div className="absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r from-cyan-400 via-cyan-500 to-blue-500 rounded-t"></div>
              )}
              <tab.icon className={`w-4 h-4 ${activeTab === tab.id ? 'text-cyan-400' : ''}`} />
              {tab.label}
              {activeTab === tab.id && (
                <div className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse"></div>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      <div className="p-6 pb-16">
        {activeTab === 'overview' && <OverviewTab />}
        {activeTab === 'hrms' && <HRMSTab />}
        {activeTab === 'jobboards' && <JobBoardsTab />}
        {activeTab === 'payroll' && <PayrollTab />}
        {activeTab === 'assessment' && <AssessmentTab />}
        {activeTab === 'logs' && <LogsTab />}
        {activeTab === 'settings' && <SettingsTab />}
      </div>

      {/* Footer Status Bar - Unique to Integration Hub */}
      <div className="fixed bottom-0 left-0 right-0 bg-gradient-to-r from-gray-900 via-gray-800 to-gray-900 border-t border-cyan-500/20 px-6 py-3 backdrop-blur-sm">
        <div className="flex items-center justify-between text-xs">
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2">
              <Zap className="w-3.5 h-3.5 text-cyan-400" />
              <span className="text-gray-400">Integration Hub</span>
              <span className="text-cyan-500 font-mono">v1.0.0</span>
            </div>
            <div className="h-4 w-px bg-gray-700"></div>
            <div className="flex items-center gap-2">
              <CheckCircle className="w-3.5 h-3.5 text-green-500" />
              <span className="text-gray-400">{integrations.filter(i => i.status === 'connected').length} Active Integrations</span>
            </div>
            <div className="flex items-center gap-2">
              <Clock className="w-3.5 h-3.5 text-blue-400" />
              <span className="text-gray-400">Last Sync: {new Date().toLocaleTimeString()}</span>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 text-gray-400">
              <Database className="w-3.5 h-3.5 text-cyan-400" />
              <span>Backend Health: </span>
              <span className="text-green-500 font-semibold">Operational</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <IntegrationHub />
  </React.StrictMode>
);

