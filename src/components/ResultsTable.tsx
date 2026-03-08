import React, { useState } from 'react';
import { ValidationResults } from '../utils/rules';
import { cn } from './UploadZone';

interface ResultsTableProps {
    results: ValidationResults | null;
}

type TabType = 'RuleA' | 'RuleB' | 'RuleC' | 'RuleD' | 'RuleE';

export const ResultsTable: React.FC<ResultsTableProps> = ({ results }) => {
    const [activeTab, setActiveTab] = useState<TabType>('RuleA');

    if (!results) return null;

    const tabs: { id: TabType; label: string; count: number }[] = [
        { id: 'RuleA', label: 'Calculation Errors', count: results.ruleA.length },
        { id: 'RuleB', label: '713 Violations', count: results.ruleB.length },
        { id: 'RuleC', label: '468 Risk/Violations', count: results.ruleC.length },
        { id: 'RuleD', label: 'Attendance Mismatch', count: results.ruleD.length },
        { id: 'RuleE', label: 'Reasons to Auto-fill', count: results.ruleE.length },
    ];

    return (
        <div className="bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden">
            {/* Tabs Header */}
            <div className="flex border-b border-slate-200 overflow-x-auto">
                {tabs.map((tab) => (
                    <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id)}
                        className={cn(
                            "flex items-center gap-2 px-6 py-4 text-sm font-medium transition-colors border-b-2 whitespace-nowrap",
                            activeTab === tab.id
                                ? "border-indigo-500 text-indigo-600 bg-indigo-50/50"
                                : "border-transparent text-slate-500 hover:text-slate-700 hover:bg-slate-50"
                        )}
                    >
                        {tab.label}
                        <span className={cn(
                            "ml-2 py-0.5 px-2.5 rounded-full text-xs",
                            activeTab === tab.id ? "bg-indigo-100 text-indigo-700" : "bg-slate-100 text-slate-600"
                        )}>
                            {tab.count}
                        </span>
                    </button>
                ))}
            </div>

            {/* Table Content */}
            <div className="p-6 overflow-x-auto">
                {activeTab === 'RuleA' && (
                    <TableWrapper isEmpty={results.ruleA.length === 0}>
                        <thead className="bg-slate-50 text-slate-500 font-medium text-sm text-left">
                            <tr>
                                <th className="px-6 py-3 rounded-tl-lg">Staff Name</th>
                                <th className="px-6 py-3">Date</th>
                                <th className="px-6 py-3">Shift</th>
                                <th className="px-6 py-3">Expected (Hrs)</th>
                                <th className="px-6 py-3">Recorded (Hrs)</th>
                                <th className="px-6 py-3 rounded-tr-lg">Difference</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {results.ruleA.map((r, i) => (
                                <tr key={i} className="hover:bg-slate-50/50">
                                    <td className="px-6 py-4 font-medium text-slate-800">{r.staffName}</td>
                                    <td className="px-6 py-4 text-slate-600">{r.date}</td>
                                    <td className="px-6 py-4 text-slate-600">{r.shift}</td>
                                    <td className="px-6 py-4 text-slate-600">{r.expectedHr}</td>
                                    <td className="px-6 py-4 text-red-600 font-medium">{r.recordedHr}</td>
                                    <td className="px-6 py-4 text-slate-600">{r.difference.toFixed(2)}</td>
                                </tr>
                            ))}
                        </tbody>
                    </TableWrapper>
                )}

                {activeTab === 'RuleB' && (
                    <TableWrapper isEmpty={results.ruleB.length === 0}>
                        <thead className="bg-slate-50 text-slate-500 font-medium text-sm text-left">
                            <tr>
                                <th className="px-6 py-3 rounded-tl-lg">Staff Name</th>
                                <th className="px-6 py-3">Start Date</th>
                                <th className="px-6 py-3">End Date</th>
                                <th className="px-6 py-3 rounded-tr-lg">Consecutive Days</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {results.ruleB.map((r, i) => (
                                <tr key={i} className="hover:bg-slate-50/50">
                                    <td className="px-6 py-4 font-medium text-slate-800">{r.staffName}</td>
                                    <td className="px-6 py-4 text-slate-600">{r.startDate}</td>
                                    <td className="px-6 py-4 text-slate-600">{r.endDate}</td>
                                    <td className="px-6 py-4 text-red-600 font-medium">{r.consecutiveDays}</td>
                                </tr>
                            ))}
                        </tbody>
                    </TableWrapper>
                )}

                {activeTab === 'RuleC' && (
                    <TableWrapper isEmpty={results.ruleC.length === 0}>
                        <thead className="bg-slate-50 text-slate-500 font-medium text-sm text-left">
                            <tr>
                                <th className="px-6 py-3 rounded-tl-lg">Staff Name</th>
                                <th className="px-6 py-3">Total Hrs (Period)</th>
                                <th className="px-6 py-3 rounded-tr-lg">Status</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {results.ruleC.map((r, i) => (
                                <tr key={i} className="hover:bg-slate-50/50">
                                    <td className="px-6 py-4 font-medium text-slate-800">{r.staffName}</td>
                                    <td className="px-6 py-4 text-slate-600">{r.totalHours}</td>
                                    <td className="px-6 py-4">
                                        <span className={cn(
                                            "px-3 py-1 rounded-full text-xs font-semibold",
                                            r.level === 'High Risk' ? "bg-amber-100 text-amber-700" : "bg-red-100 text-red-700"
                                        )}>
                                            {r.level}
                                        </span>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </TableWrapper>
                )}

                {activeTab === 'RuleD' && (
                    <TableWrapper isEmpty={results.ruleD.length === 0}>
                        <thead className="bg-slate-50 text-slate-500 font-medium text-sm text-left">
                            <tr>
                                <th className="px-6 py-3 rounded-tl-lg">Staff Name</th>
                                <th className="px-6 py-3">Date</th>
                                <th className="px-6 py-3">Type</th>
                                <th className="px-6 py-3 w-1/2 rounded-tr-lg">Details</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {results.ruleD.map((r, i) => (
                                <tr key={i} className="hover:bg-slate-50/50">
                                    <td className="px-6 py-4 font-medium text-slate-800">{r.staffName}</td>
                                    <td className="px-6 py-4 text-slate-600">{r.date}</td>
                                    <td className="px-6 py-4">
                                        <span className={cn(
                                            "px-3 py-1 rounded-full text-xs font-semibold",
                                            r.type === 'No Show' ? "bg-red-100 text-red-700" :
                                                r.type === 'Unscheduled' ? "bg-orange-100 text-orange-700" :
                                                    "bg-amber-100 text-amber-700"
                                        )}>
                                            {r.type}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-slate-600 max-w-md truncate" title={r.details}>
                                        {r.details}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </TableWrapper>
                )}

                {activeTab === 'RuleE' && (
                    <TableWrapper isEmpty={results.ruleE.length === 0}>
                        <thead className="bg-slate-50 text-slate-500 font-medium text-sm text-left">
                            <tr>
                                <th className="px-6 py-3 rounded-tl-lg">Staff Name</th>
                                <th className="px-6 py-3">Date</th>
                                <th className="px-6 py-3">Venue</th>
                                <th className="px-6 py-3 w-1/2 rounded-tr-lg">Reasons Matched</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {results.ruleE.map((r, i) => (
                                <tr key={i} className="hover:bg-slate-50/50">
                                    <td className="px-6 py-4 font-medium text-slate-800">{r.staffName}</td>
                                    <td className="px-6 py-4 text-slate-600">{r.date}</td>
                                    <td className="px-6 py-4 text-slate-600">{r.venue}</td>
                                    <td className="px-6 py-4 text-slate-600 flex flex-wrap gap-2">
                                        {r.reasonMatch.map((reason, idx) => (
                                            <span key={idx} className="bg-blue-50 text-blue-700 border border-blue-200 px-2 py-1 rounded-md text-xs">
                                                {reason}
                                            </span>
                                        ))}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </TableWrapper>
                )}
            </div>
        </div>
    );
};

// Helper component for empty states
const TableWrapper: React.FC<{ isEmpty: boolean; children: React.ReactNode }> = ({ isEmpty, children }) => {
    if (isEmpty) {
        return (
            <div className="flex flex-col items-center justify-center p-12 text-center text-slate-500 bg-slate-50/50 rounded-lg border border-dashed border-slate-200">
                <p className="text-lg font-medium text-slate-700">No violations found</p>
                <p className="text-sm mt-1">Everything looks perfectly matched and compliant.</p>
            </div>
        )
    }

    return (
        <div className="w-full">
            <table className="w-full whitespace-nowrap">
                {children}
            </table>
        </div>
    )
}
