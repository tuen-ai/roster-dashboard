import { ValidationResults } from './rules';

export const exportToCSV = (results: ValidationResults) => {
    // Collect all data into a flat array of objects
    const rows: Record<string, any>[] = [];

    results.ruleA.forEach(r => rows.push({ Category: 'Calc Error (A)', Staff: r.staffName, Date: r.date, Detail1: r.shift, Detail2: `Diff: ${r.difference}` }));
    results.ruleB.forEach(r => rows.push({ Category: '713 Violation (B)', Staff: r.staffName, Date: `${r.startDate} to ${r.endDate}`, Detail1: `${r.consecutiveDays} days`, Detail2: '' }));
    results.ruleC.forEach(r => rows.push({ Category: '468 Violation (C)', Staff: r.staffName, Date: 'Period Total', Detail1: `${r.totalHours} hrs`, Detail2: r.level }));
    results.ruleD.forEach(r => rows.push({ Category: 'Attendance (D)', Staff: r.staffName, Date: r.date, Detail1: r.type, Detail2: r.details }));
    results.ruleE.forEach(r => rows.push({ Category: 'Auto-fill Reason (E)', Staff: r.staffName, Date: r.date, Detail1: r.venue, Detail2: r.reasonMatch.join('; ') }));

    if (rows.length === 0) {
        alert("No errors to export.");
        return;
    }

    // Convert to CSV string (Simple implementation; consider papaparse or generic escape if quotes are needed)
    const headers = Object.keys(rows[0]);
    const csvContent = [
        headers.join(','),
        ...rows.map(row => headers.map(h => `"${String(row[h]).replace(/"/g, '""')}"`).join(','))
    ].join('\n');

    // Trigger download
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `roster_audit_results_${new Date().toISOString().slice(0, 10)}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
};
