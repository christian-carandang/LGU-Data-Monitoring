const mysql = require('mysql2/promise');

// Gumagawa tayo ng pool imbes na single connection para sa heavy traffic
const dbPool = mysql.createPool({
    host: 'localhost',
    user: 'root',
    password: 'IyongSuperSecurePassword123!',
    database: 'lgu_data_monitoring',
    waitForConnections: true,
    connectionLimit: 100, // Kayang tumanggap ng maraming sabay-sabay na query
    queueLimit: 0
});

module.exports = dbPool;