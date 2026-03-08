import { differenceInMinutes, parse, isValid } from 'date-fns';
import { RosterRecord, AttendanceRecord } from './parser';

// --- Type Definitions for Rule Results ---

export interface RuleAViolation {
    staffName: string;
    date: string;
    shift: string;
    expectedHr: number; // based on shift span
    recordedHr: number; // from the 'hr' column
    difference: number;
}

export interface RuleBViolation {
    staffName: string;
    startDate: string;
    endDate: string;
    consecutiveDays: number;
}

export interface RuleCViolation {
    staffName: string;
    totalHours: number;
    level: 'High Risk' | '468 Violation'; // >=60 or >=68
}

export interface RuleDViolation {
    staffName: string;
    date: string;
    type: 'No Show' | 'Unscheduled' | 'Late' | 'Early Leave';
    details: string;
}

export interface RuleERecommendation {
    staffName: string;
    date: string;
    venue: string;
    reasonMatch: string[];
}

export interface ValidationResults {
    ruleA: RuleAViolation[];
    ruleB: RuleBViolation[];
    ruleC: RuleCViolation[];
    ruleD: RuleDViolation[];
    ruleE: RuleERecommendation[];
}

// --- Helper: Parse Shift Time to Minutes Span ---
// Example: "09:00-18:00" -> 9 hours = 540 config. Handle midnight crossing.
const calculateShiftSpanHrs = (shiftStr: string): number | null => {
    if (!shiftStr || !shiftStr.includes('-')) return null;
    const parts = shiftStr.split('-');
    if (parts.length !== 2) return null;

    const [start, end] = parts;

    let startRef = parse(start, 'HH:mm', new Date(2000, 0, 1));
    let endRef = parse(end, 'HH:mm', new Date(2000, 0, 1));

    if (!isValid(startRef) || !isValid(endRef)) return null;

    // If end is before start, it crosses midnight.
    if (endRef < startRef) {
        endRef = new Date(endRef.getTime() + 24 * 60 * 60 * 1000); // add 1 day
    }

    const diffMins = differenceInMinutes(endRef, startRef);
    return diffMins / 60;
};

// --- Rule Implementations ---

export const checkRuleA = (rosterData: RosterRecord[], dates: string[]): RuleAViolation[] => {
    const violations: RuleAViolation[] = [];

    for (const staff of rosterData) {
        for (const d of dates) {
            const schedule = staff.schedule[d];
            if (!schedule) continue;

            const { shift, hr } = schedule;
            // Ignore leaves or OFF
            if (['OFF', 'AL', 'SL', 'BL'].includes(shift)) continue;

            const expectedSpanHr = calculateShiftSpanHrs(shift);
            if (expectedSpanHr !== null) {
                const diff = Math.abs(expectedSpanHr - hr);
                if (diff > 0.05) {
                    violations.push({
                        staffName: staff.name,
                        date: d,
                        shift,
                        expectedHr: expectedSpanHr,
                        recordedHr: hr,
                        difference: diff
                    });
                }
            }
        }
    }
    return violations;
};

export const checkRuleB = (rosterData: RosterRecord[], dates: string[]): RuleBViolation[] => {
    const violations: RuleBViolation[] = [];

    for (const staff of rosterData) {
        let consecutiveCount = 0;
        let currentSequenceStart = '';

        // Dates array should be chronologically ordered from the sheet.
        for (const d of dates) {
            const schedule = staff.schedule[d];
            const shift = schedule?.shift || '';

            const isWorkingDay = shift && !['OFF', 'AL', 'SL', 'BL'].includes(shift);

            if (isWorkingDay) {
                if (consecutiveCount === 0) currentSequenceStart = d;
                consecutiveCount++;

                if (consecutiveCount >= 7) {
                    // Found a violation. We can log it as soon as it hits 7, or wait until the streak breaks.
                    // Requirement says ">=" 7 days, so we log it.
                    // To avoid duplicate spam for the same streak, we might want to collect the whole streak,
                    // but for simplicity, we push when it hits exactly 7, and the user knows it's an ongoing violation.
                    if (consecutiveCount === 7) {
                        violations.push({
                            staffName: staff.name,
                            startDate: currentSequenceStart,
                            endDate: d, // the 7th day
                            consecutiveDays: consecutiveCount
                        });
                    }
                }
            } else {
                // Streak broken
                consecutiveCount = 0;
            }
        }
    }

    return violations;
};

export const checkRuleC = (rosterData: RosterRecord[], dates: string[]): RuleCViolation[] => {
    const violations: RuleCViolation[] = [];

    for (const staff of rosterData) {
        if (!staff.isPartTime) continue;

        // In a real scenario with proper dates, we'd use a rolling 28-day window (`subDays(current, 28)`).
        // Given the data scope, we'll sum over the provided dates (assuming it represents the period).
        // If dates provided are > 4 weeks, we'd need to chunk it. 
        // For this spec, we will calculate the contiguous sum of all `hr` for the uploaded period.
        // If the dashboard spans exactly 4 weeks, this works seamlessly.
        let totalHr = 0;
        for (const d of dates) {
            if (staff.schedule[d]) {
                totalHr += staff.schedule[d].hr;
            }
        }

        if (totalHr >= 68) {
            violations.push({ staffName: staff.name, totalHours: totalHr, level: '468 Violation' });
        } else if (totalHr >= 60) {
            violations.push({ staffName: staff.name, totalHours: totalHr, level: 'High Risk' });
        }
    }

    return violations;
}

// Helper to normalize names for joining (case insensitive, trimmed)
const normalizeName = (n: string) => n.trim().toUpperCase();
// Helper to parse time string like "HH:mm" from an assumed today date for comparison
const parseTimeString = (timeStr: string) => parse(timeStr, 'HH:mm', new Date());

export const checkRuleD = (rosterData: RosterRecord[], attendanceData: AttendanceRecord[], rosterDates: string[]): RuleDViolation[] => {
    const violations: RuleDViolation[] = [];

    // Create a lookup map for attendance: key=Date_NormalizedName
    const attMap = new Map<string, AttendanceRecord>();
    for (const att of attendanceData) {
        attMap.set(`${att.date}_${normalizeName(att.name)}`, att);
    }

    for (const staff of rosterData) {
        const sNameRaw = staff.name;
        const sNorm = normalizeName(sNameRaw);

        for (const d of rosterDates) {
            const schedule = staff.schedule[d];
            const hasRosterShift = schedule && schedule.shift && !['OFF', 'AL', 'SL', 'BL'].includes(schedule.shift);

            const attKey = `${d}_${sNorm}`;
            const attRecord = attMap.get(attKey);

            if (hasRosterShift && !attRecord) {
                // 1. No Show
                violations.push({
                    staffName: sNameRaw, date: d, type: 'No Show',
                    details: `Scheduled for ${schedule.shift} but no attendance record.`
                });
            } else if (!hasRosterShift && attRecord) {
                // 2. Unscheduled
                violations.push({
                    staffName: sNameRaw, date: d, type: 'Unscheduled',
                    details: `Attendance recorded (${attRecord.actualIn || '?'} - ${attRecord.actualOut || '?'}) but rostered OFF/Empty.`
                });
            } else if (hasRosterShift && attRecord) {
                // 3. Late/Early Leave checking
                // Requires shift times to parse
                if (schedule.shift.includes('-')) {
                    const [rStart, rEnd] = schedule.shift.split('-');

                    const vIn = attRecord.verifiedIn;
                    const vOut = attRecord.verifiedOut;

                    // Check Late
                    if (vIn && isValid(parseTimeString(vIn)) && isValid(parseTimeString(rStart))) {
                        const diffIn = differenceInMinutes(parseTimeString(vIn), parseTimeString(rStart));
                        if (diffIn > 10) {
                            violations.push({ staffName: sNameRaw, date: d, type: 'Late', details: `Shift start ${rStart}, Verified In: ${vIn} (${diffIn} mins late).` });
                        }
                    }

                    // Check Early
                    if (vOut && isValid(parseTimeString(vOut)) && isValid(parseTimeString(rEnd))) {
                        // Note: We need to handle midnight crossing for early leave calculation if complex.
                        // Assuming simple same-day for now, or parsing with offset.
                        let endRef = parseTimeString(rEnd);
                        let vOutRef = parseTimeString(vOut);

                        // simple midnight fix
                        if (endRef < parseTimeString(rStart)) endRef = new Date(endRef.getTime() + 86400000);
                        if (vOutRef < parseTimeString(vIn)) vOutRef = new Date(vOutRef.getTime() + 86400000);

                        const diffOut = differenceInMinutes(endRef, vOutRef); // positive means left before end
                        if (diffOut > 10) {
                            violations.push({ staffName: sNameRaw, date: d, type: 'Early Leave', details: `Shift end ${rEnd}, Verified Out: ${vOut} (${diffOut} mins early).` });
                        }
                    }
                }
            }
        }
    }

    return violations;
};

export const checkRuleE = (attendanceData: AttendanceRecord[]): RuleERecommendation[] => {
    const recs: RuleERecommendation[] = [];

    for (const att of attendanceData) {
        if (att.reason === 'Clock in and out time confirmed') continue; // Already set

        const matches: string[] = [];

        if (att.venue.toUpperCase() === 'HKPM') {
            matches.push('Venue is HKPM');
        }

        if (!att.actualIn || !att.actualOut) {
            matches.push('Missing Actual Time(s)');
        } else {
            if (att.actualIn && att.verifiedIn && isValid(parseTimeString(att.actualIn)) && isValid(parseTimeString(att.verifiedIn))) {
                if (Math.abs(differenceInMinutes(parseTimeString(att.actualIn), parseTimeString(att.verifiedIn))) >= 15) {
                    matches.push('>= 15min diff on In Time');
                }
            }
            if (att.actualOut && att.verifiedOut && isValid(parseTimeString(att.actualOut)) && isValid(parseTimeString(att.verifiedOut))) {
                // Warning: Need midnight handling if shift spans days and times don't uniquely identify period.
                if (Math.abs(differenceInMinutes(parseTimeString(att.actualOut), parseTimeString(att.verifiedOut))) >= 15) {
                    matches.push('>= 15min diff on Out Time');
                }
            }
        }

        if (matches.length > 0) {
            recs.push({
                staffName: att.name,
                date: att.date,
                venue: att.venue,
                reasonMatch: matches
            });
        }
    }

    return recs;
};

// Main execution function
export const processData = (rosterData: RosterRecord[], attendanceData: AttendanceRecord[], dates: string[]): ValidationResults => {
    return {
        ruleA: checkRuleA(rosterData, dates),
        ruleB: checkRuleB(rosterData, dates),
        ruleC: checkRuleC(rosterData, dates),
        ruleD: checkRuleD(rosterData, attendanceData, dates),
        ruleE: checkRuleE(attendanceData)
    };
};
