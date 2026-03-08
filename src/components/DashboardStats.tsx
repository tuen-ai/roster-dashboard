import React from 'react';
import { ValidationResults } from '../utils/rules';
import { AlertCircle, AlertTriangle, UserX, Clock, FileWarning } from 'lucide-react';
import { cn } from './UploadZone';

interface StatCardProps {
    title: string;
    value: number;
    icon: React.ReactNode;
    colorClass: string;
    bgClass: string;
}

const StatCard: React.FC<StatCardProps> = ({ title, value, icon, colorClass, bgClass }) => (
    <div className={cn("relative overflow-hidden rounded-2xl p-6 border shadow-sm transition-all duration-300 hover:shadow-md hover:-translate-y-1 bg-white", colorClass)}>
        <div className={cn("absolute -right-6 -top-6 w-24 h-24 rounded-full opacity-10 blur-2xl", bgClass)} />
        <div className="flex items-start justify-between">
            <div>
                <p className="text-sm font-medium text-slate-500">{title}</p>
                <p className="text-3xl font-bold mt-2 text-slate-800">{value}</p>
            </div>
            <div className={cn("p-3 rounded-xl", bgClass, colorClass.replace('border-', 'text-').replace('text-slate-800', ''))}>
                {icon}
            </div>
        </div>
    </div>
);

export const DashboardStats: React.FC<{ results: ValidationResults | null }> = ({ results }) => {
    if (!results) return null;

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
            <StatCard
                title="Calculation Errors"
                value={results.ruleA.length}
                icon={<FileWarning className="w-6 h-6 text-orange-600" />}
                colorClass="border-orange-200"
                bgClass="bg-orange-100"
            />
            <StatCard
                title="713 Violations"
                value={results.ruleB.length}
                icon={<AlertCircle className="w-6 h-6 text-red-600" />}
                colorClass="border-red-200"
                bgClass="bg-red-100"
            />
            <StatCard
                title="468 Violations"
                value={results.ruleC.length}
                icon={<AlertTriangle className="w-6 h-6 text-amber-600" />}
                colorClass="border-amber-200"
                bgClass="bg-amber-100"
            />
            <StatCard
                title="Attendance Mismatch"
                value={results.ruleD.length}
                icon={<UserX className="w-6 h-6 text-purple-600" />}
                colorClass="border-purple-200"
                bgClass="bg-purple-100"
            />
            <StatCard
                title="Reasons to Auto-fill"
                value={results.ruleE.length}
                icon={<Clock className="w-6 h-6 text-blue-600" />}
                colorClass="border-blue-200"
                bgClass="bg-blue-100"
            />
        </div>
    );
};
