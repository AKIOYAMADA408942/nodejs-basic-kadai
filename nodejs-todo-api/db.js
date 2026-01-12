const mysql = require('mysql2/promise');

const dbConfig = {
    host: 'localhost',
    port: 8889,
    user: 'root',
    password: 'root',
    database: 'nodejs_db_kadai',
};

const pool = mysql.createPool(dbConfig);

async function executeQuery(sql, params = []) {
    try {
        const [rows] = await pool.execute(sql, params);

        return rows;
    } catch (err) {
        console.log('データベース操作中にエラーが発生しました。',err);
        throw err;
    }
}

async function closePool() {
    try {
        await pool.end();
         console.log('データベース接続プールを破棄しました。');
    } catch (err) {
         console.error('データベース接続プールの破棄中にエラーが発生しました:', err);
    }
}

module.exports = {
    closePool,
    executeQuery,
}
