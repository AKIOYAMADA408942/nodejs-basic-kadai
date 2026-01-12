const express = require('express');
const app = express();
const PORT = 3000;

const { closePool, executeQuery } = require('./db.js');

app.use(express.json());

function handleServerError(res, error, message = 'サーバーエラー') {
    console.log(error);
    res.status(500).json({ error: message });
}

// 新規作成
app.post('/todos', async (req, res) => {
    const { title, priority = "中", status = "未着手" } = req.body;
    try {
        const result = await executeQuery(
            'INSERT INTO todos (title, priority, status) VALUES(?, ?, ?);', [title, priority, status]
        );
        console.log(result);
        res.status(201).json({ id: result.insertId, title, priority, status});
    } catch (error) {
        handleServerError(res, error, 'Todoの追加に失敗しました。');
    }
});

// 一覧データ取得
app.get('/todos', async (req, res) => {
    try {
        const rows = await executeQuery('SELECT * FROM todos;');

        res.status(200).json(rows);
    } catch(error) {
        handleServerError(res, error);
    }
});

// 更新
app.put('/todos/:id', async (req, res) => {
    const { title, priority, status } = req.body;

    try {
        const result = await executeQuery('UPDATE todos SET title = ?, priority = ?, status = ? WHERE id = ?;', [title, priority, status, req.params.id]);

          result.affectedRows === 0
            ? res.status(404).json({ error: '更新対象のTodoが見つかりません。'})
            : res.status(200).json({ id: req.params.id, title, priority, status });
    } catch (error) {
        handleServerError(res, error, '更新に失敗しました。');
    }
});

// 削除
app.delete('/todos/:id', async (req, res) => {
    try {
        const result = await executeQuery('DELETE FROM todos WHERE id = ?;', [req.params.id]);
        result.affectedRows === 0
            ? res.status(404).json({
                error: '削除対象が見つかりません。'
            })
            : res.status(200).json({ message: '削除しました' });
    } catch (error) {
        handleServerError(res, error, 'ユーザー削除に失敗しました。');
    }
});

// アプリ終了時にDB接続のプールを安全に破棄する
['SIGINT', 'SIGTERM', 'SIGHUP'].forEach(signal => {
    process.on(signal, async () => {
        console.log(`\n${signal}を受信。アプリケーションの終了処理中`);
        await closePool();
        process.exit();
    });
});

// WEBサーバーを起動
app.listen(PORT, () => {
    console.log(`${PORT}番ポートでwebサーバーが起動しました。`);
});