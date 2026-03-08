import { useState } from 'react';
import { UploadZone } from './components/UploadZone';
import { DashboardStats } from './components/DashboardStats';
import { ResultsTable } from './components/ResultsTable';
import { exportToCSV } from './utils/export';
import { parseRosterFile, parseAttendanceFile, RosterRecord } from './utils/parser';
import { processData, ValidationResults } from './utils/rules';
import { FileSpreadsheet, Download, RefreshCw, Loader2 } from 'lucide-react';

function App() {
    const [rosterFiles, setRosterFiles] = useState<File[]>([]);
    const [attendanceFile, setAttendanceFile] = useState<File | null>(null);

    const [isProcessing, setIsProcessing] = useState(false);
    const [results, setResults] = useState<ValidationResults | null>(null);
    const [error, setError] = useState<string | null>(null);

    const handleProcess = async () => {
        if (rosterFiles.length === 0 || !attendanceFile) return;

        setIsProcessing(true);
        setError(null);
        setResults(null);

        try {
            // 1. Parse all Roster files and merge
            // Usually rosters might overlap or cover different periods/staff.
            // We will merge them into a single list of dates and records.
            const allDates = new Set<string>();
            const recordMap = new Map<string, RosterRecord>();

            for (const rf of rosterFiles) {
                const { dates, records } = await parseRosterFile(rf);
                dates.forEach(d => allDates.add(d));

                for (const rec of records) {
                    const existing = recordMap.get(rec.name);
                    if (existing) {
                        // merge schedule
                        existing.schedule = { ...existing.schedule, ...rec.schedule };
                        recordMap.set(rec.name, existing);
                    } else {
                        recordMap.set(rec.name, rec);
                    }
                }
            }

            const mergedRosterRecords = Array.from(recordMap.values());
            const sortedDates = Array.from(allDates).sort();

            // 2. Parse Attendance file
            const attendanceData = await parseAttendanceFile(attendanceFile);

            // 3. Process Logic
            const computedResults = processData(mergedRosterRecords, attendanceData, sortedDates);
            setResults(computedResults);

        } catch (err: any) {
            console.error(err);
            setError(err.message || 'Error processing files.');
        } finally {
            setIsProcessing(false);
        }
    };

    const handleReset = () => {
        setRosterFiles([]);
        setAttendanceFile(null);
        setResults(null);
        setError(null);
    };

    return (
        <div className="min-h-screen p-4 md:p-8 bg-gradient-to-br from-slate-50 via-indigo-50/30 to-slate-100 font-sans">
            <div className="max-w-7xl mx-auto space-y-8">

                {/* Header Section */}
                <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 bg-white/70 backdrop-blur-xl border border-white/50 rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)]">
                    <div className="flex items-center gap-5">
                        <div className="p-3.5 bg-gradient-to-tr from-indigo-600 to-violet-500 rounded-2xl shadow-indigo-200 shadow-lg text-white">
                            <FileSpreadsheet size={28} strokeWidth={2.5} />
                        </div>
                        <div>
                            <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-slate-800">
                                Roster Validation Engine
                            </h1>
                            <p className="text-sm font-medium text-slate-500 mt-1 max-w-xl">
                                Automated checks for 713/468 rules and attendance reconciliation.
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-3">
                        {results && (
                            <button
                                onClick={() => exportToCSV(results)}
                                className="group flex items-center gap-2 px-5 py-2.5 bg-white text-slate-700 font-semibold rounded-xl border border-slate-200 shadow-sm hover:border-indigo-400 hover:text-indigo-600 transition-all active:scale-95"
                            >
                                <Download size={18} className="group-hover:-translate-y-0.5 transition-transform" /> Export Report
                            </button>
                        )}
                        <button
                            onClick={handleReset}
                            className="flex items-center gap-2 px-4 py-2.5 bg-slate-100 text-slate-600 font-semibold rounded-xl hover:bg-slate-200 transition-all active:scale-95"
                        >
                            <RefreshCw size={18} /> Reset
                        </button>
                    </div>
                </header>

                {error && (
                    <div className="p-4 bg-red-50 border-l-4 border-red-500 text-red-800 rounded-r-xl shadow-sm">
                        <strong>Processing Error: </strong> {error}
                    </div>
                )}

                <main className="space-y-8">
                    {/* Upload Section */}
                    <div className={`grid grid-cols-1 md:grid-cols-2 gap-8 transition-all duration-700 ${results ? 'opacity-40 hover:opacity-100 scale-95' : 'scale-100'}`}>
                        <UploadZone
                            title="Upload Roster Files"
                            description="Drag & drop multiple Roster logic files (.xlsx, .csv)."
                            accept={{ 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx'], 'text/csv': ['.csv'] }}
                            multiple
                            files={rosterFiles}
                            onDropAccepted={setRosterFiles}
                        />

                        <UploadZone
                            title="Upload Attendance Record"
                            description="Drag & drop the consolidated attendance record (.xlsx, .csv)."
                            accept={{ 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx'], 'text/csv': ['.csv'] }}
                            multiple={false}
                            files={attendanceFile ? [attendanceFile] : []}
                            onDropAccepted={(files) => setAttendanceFile(files[0])}
                        />
                    </div>

                    {/* Run Button Zone */}
                    {!results && (
                        <div className="flex justify-center py-6">
                            <button
                                onClick={handleProcess}
                                disabled={rosterFiles.length === 0 || !attendanceFile || isProcessing}
                                className={`relative overflow-hidden group flex items-center gap-3 px-8 py-4 rounded-2xl font-bold text-lg shadow-xl outline-none transition-all duration-300 ${(rosterFiles.length > 0 && attendanceFile) && !isProcessing
                                        ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white hover:shadow-indigo-500/30 hover:-translate-y-1 active:translate-y-0'
                                        : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                                    }`}
                            >
                                {isProcessing ? (
                                    <>
                                        <Loader2 className="animate-spin" size={24} /> Analyzing Data...
                                    </>
                                ) : (
                                    <>
                                        Run Compliance Validation
                                        <span className="text-white/70 group-hover:text-white group-hover:translate-x-1 duration-300">&rarr;</span>
                                    </>
                                )}
                            </button>
                        </div>
                    )}

                    {/* Loading State */}
                    {isProcessing && !results && (
                        <div className="py-24 flex flex-col items-center justify-center space-y-6 text-indigo-600">
                            <div className="relative">
                                <Loader2 className="animate-spin relative z-10" size={64} />
                                <div className="absolute inset-0 bg-indigo-300 blur-2xl rounded-full opacity-40 animate-pulse" />
                            </div>
                            <p className="text-xl font-medium animate-pulse tracking-wide">Executing rules matrix...</p>
                        </div>
                    )}

                    {/* Results Section */}
                    {results && (
                        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-8 duration-700 fill-mode-both">
                            <DashboardStats results={results} />
                            <ResultsTable results={results} />
                        </div>
                    )}
                </main>
            </div>
        </div>
    );
}

export default App;
