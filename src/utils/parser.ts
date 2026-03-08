import * as XLSX from 'xlsx';

export interface RosterShift {
    shift: string;
    duty: string;
    hr: number;
    bk: number;
}

export interface RosterRecord {
    name: string;
    isPartTime: boolean;
    schedule: Record<string, RosterShift>; // date string -> shift info
}

export interface AttendanceRecord {
    date: string;
    name: string;
    venue: string;
    actualIn: string;
    actualOut: string;
    verifiedIn: string;
    verifiedOut: string;
    reason: string;
}

// Helper to determine if a staff member is part-time
export const isPartTimeOrCasual = (name: string): boolean => {
    const norm = name.toUpperCase();
    return norm.includes('- T') || norm.includes('- TOWER') || norm.includes('CASUAL');
};

// --- Roster Parsing ---
// Roster format: Dates on Row 4, Staff from Row 7.
// Day columns: [Shift, Duty, Hr, Bk]
export const parseRosterFile = async (file: File): Promise<{
    dates: string[];
    records: RosterRecord[];
}> => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const data = new Uint8Array(e.target?.result as ArrayBuffer);
                const workbook = XLSX.read(data, { type: 'array' });
                const sheetName = workbook.SheetNames[0];
                const sheet = workbook.Sheets[sheetName];

                // Convert to 2D array of strings for easier row/col access
                const rows: any[][] = XLSX.utils.sheet_to_json(sheet, { header: 1, defval: '' });

                if (rows.length < 7) {
                    return resolve({ dates: [], records: [] });
                }

                // 1. Extract Dates from Row 4 (index 3)
                // Usually, Date spans 4 columns, so we look for non-empty cells
                const dateRow = rows[3];
                const dateMap: { colIndex: number; dateStr: string }[] = [];

                for (let c = 1; c < dateRow.length; c++) {
                    const val = String(dateRow[c]).trim();
                    // Assuming dates look like numbers (Excel serial) or strings
                    if (val && !['AM', 'PM', 'Operation', 'Total'].includes(val)) {
                        // In Excel JS, dates might be read as serial numbers if not formatted as text,
                        // However, `sheet_to_json({header: 1})` often reads raw values.
                        // We'll normalize it to a string for mapping.
                        dateMap.push({ colIndex: c, dateStr: val });
                    }
                }

                const datesFound = dateMap.map(d => d.dateStr);
                const records: RosterRecord[] = [];

                // 2. Extract Staff Records from Row 7 (index 6) onwards
                for (let r = 6; r < rows.length; r++) {
                    const nameRaw = String(rows[r][0]).trim();
                    // Ignore structural rows
                    if (!nameRaw || ['AM', 'PM', 'Operation', 'Total'].includes(nameRaw)) continue;

                    const record: RosterRecord = {
                        name: nameRaw,
                        isPartTime: isPartTimeOrCasual(nameRaw),
                        schedule: {}
                    };

                    // For each date found, grab the 4 columns: [Shift, Duty, Hr, Bk]
                    for (const d of dateMap) {
                        const startCol = d.colIndex;
                        // Ensure we don't go out of bounds
                        if (startCol + 3 < rows[r].length) {
                            let shiftStr = String(rows[r][startCol]).trim();
                            // Clean asterisks if present
                            if (shiftStr.startsWith('*')) {
                                shiftStr = shiftStr.substring(1);
                            }

                            const duty = String(rows[r][startCol + 1]).trim();
                            const hr = Number(rows[r][startCol + 2]) || 0;
                            const bk = Number(rows[r][startCol + 3]) || 0;

                            record.schedule[d.dateStr] = {
                                shift: shiftStr.toUpperCase(),
                                duty,
                                hr,
                                bk
                            };
                        }
                    }
                    records.push(record);
                }

                resolve({ dates: datesFound, records });
            } catch (err) {
                reject(err);
            }
        };
        reader.onerror = (err) => reject(err);
        reader.readAsArrayBuffer(file);
    });
};

// --- Attendance Parsing ---
export const parseAttendanceFile = async (file: File): Promise<AttendanceRecord[]> => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const data = new Uint8Array(e.target?.result as ArrayBuffer);
                const workbook = XLSX.read(data, { type: 'array' });
                const sheetName = workbook.SheetNames[0];
                const sheet = workbook.Sheets[sheetName];

                // This time read as object map, assuming row 1 is headers
                const rows = XLSX.utils.sheet_to_json<any>(sheet, { defval: '' });

                const records: AttendanceRecord[] = rows.map(row => ({
                    date: String(row['Date'] || '').trim(),
                    name: String(row['Name'] || '').trim(),
                    venue: String(row['Venue'] || '').trim(),
                    actualIn: String(row['Actual Clock In Time'] || '').trim(),
                    actualOut: String(row['Actual Clock Out Time'] || '').trim(),
                    verifiedIn: String(row['Verified Clock In Time'] || '').trim(),
                    verifiedOut: String(row['Verified Clock Out Time'] || '').trim(),
                    reason: String(row['Reason'] || '').trim(),
                }));

                resolve(records);
            } catch (err) {
                reject(err);
            }
        };
        reader.onerror = (err) => reject(err);
        reader.readAsArrayBuffer(file);
    });
};
