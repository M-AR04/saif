const fs = require('fs');
const path = require('path');

// Determine database file path: use writeable /tmp on Vercel, and local JSON in backend folder locally
const getDbPath = () => {
    if (process.env.VERCEL) {
        return path.join('/tmp', 'database.json');
    }
    return path.join(__dirname, '..', 'database.json');
};

const dbPath = getDbPath();

// Initial seed data
const getInitialData = () => ({
    roles: [
        { role_id: 1, role_name: 'Employee' },
        { role_id: 2, role_name: 'Manager' },
        { role_id: 3, role_name: 'HR' }
    ],
    departments: [
        { department_id: 1, department_name: 'Information Technology' },
        { department_id: 2, department_name: 'Human Resources' },
        { department_id: 3, department_name: 'Sales' }
    ],
    shifts: [
        { shift_id: 1, shift_name: 'Morning Shift', start_time: '08:00:00', end_time: '16:00:00' },
        { shift_id: 2, shift_name: 'Night Shift', start_time: '16:00:00', end_time: '00:00:00' }
    ],
    employees: [
        {
            employee_id: 1,
            first_name: 'Admin',
            last_name: 'User',
            email: 'admin@saems.com',
            password_hash: '$2a$10$4a5UGT35XJiQUW67M/ynOu9Ci/wvx3ezKRHHtqNncwnL7pR4DGNfq',
            role_id: 3,
            department_id: 2,
            shift_id: 1,
            face_descriptor: null,
            created_at: '2026-06-01 17:33:38'
        },
        {
            employee_id: 2,
            first_name: 'John',
            last_name: 'Doe',
            email: 'employee@saems.com',
            password_hash: '$2a$10$4a5UGT35XJiQUW67M/ynOu9Ci/wvx3ezKRHHtqNncwnL7pR4DGNfq',
            role_id: 1,
            department_id: 1,
            shift_id: 1,
            face_descriptor: null,
            created_at: '2026-06-01 17:33:38'
        }
    ],
    geofence_settings: [
        { setting_id: 1, latitude: 32.028537, longitude: 35.875225, radius_meters: 200 }
    ],
    attendance_records: [],
    leave_requests: []
});

// Load data from JSON file
const readDb = () => {
    try {
        if (fs.existsSync(dbPath)) {
            const data = fs.readFileSync(dbPath, 'utf8');
            return JSON.parse(data);
        }
    } catch (e) {
        console.error('Error reading JSON database:', e);
    }
    // If doesn't exist, initialize with seed data and save it
    const initialData = getInitialData();
    writeDb(initialData);
    return initialData;
};

// Save data to JSON file
const writeDb = (data) => {
    try {
        fs.writeFileSync(dbPath, JSON.stringify(data, null, 2), 'utf8');
        console.log('JSON Database written successfully to:', dbPath);
    } catch (e) {
        console.error('Error writing JSON database:', e);
    }
};

// Pure Javascript SQL Interpreter / Router
const execute = async (sql, params = []) => {
    const dbData = readDb();
    const cleanSql = sql.replace(/\s+/g, ' ').trim();
    
    console.log('SQL Query Executed:', cleanSql, 'Params:', params);

    // 1. SELECT * FROM employees WHERE email = ?
    // OR SELECT email FROM employees WHERE email = ?
    if (cleanSql.toUpperCase().startsWith('SELECT') && cleanSql.includes('FROM employees') && cleanSql.includes('email =')) {
        const email = params[0];
        const users = dbData.employees.filter(e => e.email.toLowerCase() === email.toLowerCase());
        return [users];
    }

    // 2. INSERT INTO employees
    if (cleanSql.toUpperCase().startsWith('INSERT INTO EMPLOYEES')) {
        const newId = dbData.employees.length > 0 ? Math.max(...dbData.employees.map(e => e.employee_id)) + 1 : 1;
        const newEmployee = {
            employee_id: newId,
            first_name: params[0],
            last_name: params[1],
            email: params[2],
            password_hash: params[3],
            role_id: Number(params[4]),
            department_id: Number(params[5]),
            shift_id: Number(params[6]),
            face_descriptor: null,
            created_at: new Date().toISOString()
        };
        dbData.employees.push(newEmployee);
        writeDb(dbData);
        return [{ insertId: newId, affectedRows: 1 }];
    }

    // 3. UPDATE employees SET face_descriptor = ? WHERE employee_id = ?
    if (cleanSql.toUpperCase().startsWith('UPDATE EMPLOYEES SET FACE_DESCRIPTOR =')) {
        const faceData = params[0];
        const empId = Number(params[1]);
        const idx = dbData.employees.findIndex(e => e.employee_id === empId);
        if (idx !== -1) {
            dbData.employees[idx].face_descriptor = faceData;
            writeDb(dbData);
        }
        return [{ affectedRows: 1 }];
    }

    // 4. SELECT Profile detail
    // SELECT e.employee_id, e.first_name, e.last_name, e.email, r.role_name... WHERE e.employee_id = ?
    if (cleanSql.toUpperCase().startsWith('SELECT') && cleanSql.includes('FROM employees e') && cleanSql.includes('WHERE e.employee_id =')) {
        const empId = Number(params[0]);
        const employee = dbData.employees.find(e => e.employee_id === empId);
        if (!employee) return [[]];
        
        const role = dbData.roles.find(r => r.role_id === employee.role_id) || {};
        const dept = dbData.departments.find(d => d.department_id === employee.department_id) || {};
        const shift = dbData.shifts.find(s => s.shift_id === employee.shift_id) || {};
        
        return [[{
            employee_id: employee.employee_id,
            first_name: employee.first_name,
            last_name: employee.last_name,
            email: employee.email,
            role_name: role.role_name || 'Employee',
            department_name: dept.department_name || 'IT',
            shift_name: shift.shift_name || 'Morning Shift',
            face_descriptor: employee.face_descriptor
        }]];
    }

    // 5. SELECT All Employees for HR Dashboard
    if (cleanSql.toUpperCase().startsWith('SELECT') && cleanSql.includes('FROM employees e') && !cleanSql.includes('WHERE')) {
        const result = dbData.employees.map(e => {
            const role = dbData.roles.find(r => r.role_id === e.role_id) || {};
            const dept = dbData.departments.find(d => d.department_id === e.department_id) || {};
            const shift = dbData.shifts.find(s => s.shift_id === e.shift_id) || {};
            return {
                employee_id: e.employee_id,
                first_name: e.first_name,
                last_name: e.last_name,
                email: e.email,
                role_name: role.role_name || 'Employee',
                department_name: dept.department_name || 'IT',
                shift_name: shift.shift_name || 'Morning Shift',
                created_at: e.created_at
            };
        });
        return [result];
    }

    // 6. SELECT face_descriptor FROM employees WHERE employee_id = ?
    if (cleanSql.toUpperCase().startsWith('SELECT FACE_DESCRIPTOR FROM EMPLOYEES WHERE EMPLOYEE_ID =')) {
        const empId = Number(params[0]);
        const employee = dbData.employees.find(e => e.employee_id === empId);
        return employee ? [[{ face_descriptor: employee.face_descriptor }]] : [[]];
    }

    // 7. SELECT latitude, longitude, radius_meters FROM geofence_settings LIMIT 1
    if (cleanSql.toUpperCase().includes('FROM GEOFENCE_SETTINGS')) {
        return [dbData.geofence_settings];
    }

    // 8. UPDATE geofence_settings
    if (cleanSql.toUpperCase().startsWith('UPDATE GEOFENCE_SETTINGS')) {
        dbData.geofence_settings[0] = {
            setting_id: 1,
            latitude: Number(params[0]),
            longitude: Number(params[1]),
            radius_meters: Number(params[2])
        };
        writeDb(dbData);
        return [{ affectedRows: 1 }];
    }

    // 9. SELECT * FROM attendance_records WHERE employee_id = ? AND date = ?
    if (cleanSql.toUpperCase().startsWith('SELECT * FROM ATTENDANCE_RECORDS WHERE EMPLOYEE_ID =') && cleanSql.includes('AND date =')) {
        const empId = Number(params[0]);
        const date = params[1];
        const records = dbData.attendance_records.filter(r => r.employee_id === empId && r.date === date);
        return [records];
    }

    // 10. SELECT s.start_time FROM shifts s JOIN employees e ... WHERE e.employee_id = ?
    if (cleanSql.toUpperCase().includes('FROM SHIFTS S JOIN EMPLOYEES E') && cleanSql.includes('WHERE E.EMPLOYEE_ID =')) {
        const empId = Number(params[0]);
        const employee = dbData.employees.find(e => e.employee_id === empId);
        if (!employee) return [[]];
        const shift = dbData.shifts.find(s => s.shift_id === employee.shift_id);
        return shift ? [[{ start_time: shift.start_time }]] : [[]];
    }

    // 11. INSERT INTO attendance_records
    if (cleanSql.toUpperCase().startsWith('INSERT INTO ATTENDANCE_RECORDS')) {
        const newId = dbData.attendance_records.length > 0 ? Math.max(...dbData.attendance_records.map(r => r.record_id)) + 1 : 1;
        const newRecord = {
            record_id: newId,
            employee_id: Number(params[0]),
            date: params[1],
            check_in_time: params[2],
            check_out_time: null,
            status: params[3]
        };
        dbData.attendance_records.push(newRecord);
        writeDb(dbData);
        return [{ insertId: newId, affectedRows: 1 }];
    }

    // 12. UPDATE attendance_records SET check_out_time = ? WHERE record_id = ?
    if (cleanSql.toUpperCase().startsWith('UPDATE ATTENDANCE_RECORDS SET CHECK_OUT_TIME =')) {
        const checkOut = params[0];
        const recId = Number(params[1]);
        const idx = dbData.attendance_records.findIndex(r => r.record_id === recId);
        if (idx !== -1) {
            dbData.attendance_records[idx].check_out_time = checkOut;
            writeDb(dbData);
        }
        return [{ affectedRows: 1 }];
    }

    // 13. SELECT attendance history
    if (cleanSql.toUpperCase().startsWith('SELECT DATE, CHECK_IN_TIME, CHECK_OUT_TIME, STATUS FROM ATTENDANCE_RECORDS WHERE EMPLOYEE_ID =')) {
        const empId = Number(params[0]);
        const records = dbData.attendance_records
            .filter(r => r.employee_id === empId)
            .sort((a, b) => b.date.localeCompare(a.date));
        return [records];
    }

    // 14. INSERT INTO leave_requests
    if (cleanSql.toUpperCase().startsWith('INSERT INTO LEAVE_REQUESTS')) {
        const newId = dbData.leave_requests.length > 0 ? Math.max(...dbData.leave_requests.map(l => l.request_id)) + 1 : 1;
        const newLeave = {
            request_id: newId,
            employee_id: Number(params[0]),
            leave_type: params[1],
            start_date: params[2],
            end_date: params[3],
            reason: params[4],
            status: 'Pending',
            created_at: new Date().toISOString()
        };
        dbData.leave_requests.push(newLeave);
        writeDb(dbData);
        return [{ insertId: newId, affectedRows: 1 }];
    }

    // 15. SELECT my leaves
    if (cleanSql.toUpperCase().startsWith('SELECT * FROM LEAVE_REQUESTS WHERE EMPLOYEE_ID =')) {
        const empId = Number(params[0]);
        const leaves = dbData.leave_requests
            .filter(l => l.employee_id === empId)
            .sort((a, b) => b.created_at.localeCompare(a.created_at));
        return [leaves];
    }

    // 16. SELECT department_id FROM employees WHERE employee_id = ?
    if (cleanSql.toUpperCase().startsWith('SELECT DEPARTMENT_ID FROM EMPLOYEES WHERE EMPLOYEE_ID =')) {
        const empId = Number(params[0]);
        const employee = dbData.employees.find(e => e.employee_id === empId);
        return employee ? [[{ department_id: employee.department_id }]] : [[]];
    }

    // 17. SELECT pending leaves for department
    if (cleanSql.toUpperCase().includes('FROM LEAVE_REQUESTS L JOIN EMPLOYEES E') && cleanSql.includes('L.STATUS = \'Pending\'')) {
        const deptId = Number(params[0]);
        const pendingLeaves = dbData.leave_requests.filter(l => l.status === 'Pending');
        const result = [];
        for (const l of pendingLeaves) {
            const employee = dbData.employees.find(e => e.employee_id === l.employee_id);
            if (employee && employee.department_id === deptId) {
                result.push({
                    ...l,
                    first_name: employee.first_name,
                    last_name: employee.last_name
                });
            }
        }
        return [result];
    }

    // 18. UPDATE leave_requests SET status = ? WHERE request_id = ?
    if (cleanSql.toUpperCase().startsWith('UPDATE LEAVE_REQUESTS SET STATUS =')) {
        const status = params[0];
        const reqId = Number(params[1]);
        const idx = dbData.leave_requests.findIndex(l => l.request_id === reqId);
        if (idx !== -1) {
            dbData.leave_requests[idx].status = status;
            writeDb(dbData);
        }
        return [{ affectedRows: 1 }];
    }

    // 19. SELECT attendance reports
    if (cleanSql.toUpperCase().includes('FROM ATTENDANCE_RECORDS A JOIN EMPLOYEES E')) {
        const result = dbData.attendance_records.map(a => {
            const employee = dbData.employees.find(e => e.employee_id === a.employee_id) || {};
            const dept = dbData.departments.find(d => d.department_id === employee.department_id) || {};
            return {
                date: a.date,
                check_in_time: a.check_in_time,
                check_out_time: a.check_out_time,
                status: a.status,
                first_name: employee.first_name || 'Unknown',
                last_name: employee.last_name || '',
                department_name: dept.department_name || 'IT'
            };
        }).sort((a, b) => b.date.localeCompare(a.date)).slice(0, 100);
        return [result];
    }

    // 20. Dashboard Stat Queries
    if (cleanSql.toUpperCase() === 'SELECT COUNT(*) AS TOTAL FROM EMPLOYEES') {
        return [[{ total: dbData.employees.length }]];
    }
    if (cleanSql.toUpperCase().startsWith('SELECT COUNT(*) AS TOTAL FROM ATTENDANCE_RECORDS WHERE DATE = ? AND STATUS = "PRESENT"')) {
        const date = params[0];
        const count = dbData.attendance_records.filter(r => r.date === date && r.status === 'Present').length;
        return [[{ total: count }]];
    }
    if (cleanSql.toUpperCase().startsWith('SELECT COUNT(*) AS TOTAL FROM ATTENDANCE_RECORDS WHERE DATE = ? AND STATUS = "LATE"')) {
        const date = params[0];
        const count = dbData.attendance_records.filter(r => r.date === date && r.status === 'Late').length;
        return [[{ total: count }]];
    }
    if (cleanSql.toUpperCase() === 'SELECT COUNT(*) AS TOTAL FROM LEAVE_REQUESTS WHERE STATUS = "PENDING"') {
        const count = dbData.leave_requests.filter(l => l.status === 'Pending').length;
        return [[{ total: count }]];
    }

    // Fallback: Empty array response
    console.warn('Unhandled SQL fallback triggered for:', cleanSql);
    return [[]];
};

module.exports = { execute };
