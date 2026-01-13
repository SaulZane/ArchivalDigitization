/**
 * 高拍仪拍照系统 - Node.js 后端服务
 * 
 * 使用 oracledb Thick 模式连接 Oracle 数据库
 * 需要安装 Oracle Instant Client
 * 
 * 启动: yarn start 或 node server.js
 */

const express = require('express');
const path = require('path');
const oracledb = require('oracledb');

const app = express();
const PORT = 5179;

// ============================================
// 数据库配置
// ============================================
const dbConfig = {
    user: 'veh_admin',
    password: 'veh_admin',
    connectString: '10.88.82.77:1521/orcl'
};

// 初始化 Oracle 客户端 (Thick 模式)
try {
    oracledb.initOracleClient();
    console.log('[数据库] Oracle Client 初始化成功 (Thick 模式)');
} catch (err) {
    console.error('[数据库] Oracle Client 初始化失败:', err.message);
    console.log('[提示] 请确保已安装 Oracle Instant Client');
}

// 中间件
app.use(express.json({ limit: '100mb' }));
app.use(express.static(path.join(__dirname, 'public')));

// ============================================
// 数据库操作
// ============================================

/**
 * 插入一条照片记录
 */
async function insertPhoto(lsh, note, photoBuffer, captureTime) {
    let connection;
    try {
        connection = await oracledb.getConnection(dbConfig);
        
        await connection.execute(
            `INSERT INTO CAMERA_PHOTOS (LSH, NOTE, PHOTO, CAPTURE_TIME) 
             VALUES (:lsh, :note, :photo, :capture_time)`,
            {
                lsh: lsh,
                note: note || null,
                photo: photoBuffer,
                capture_time: new Date(captureTime)
            },
            { autoCommit: true }
        );
        
        return true;
    } finally {
        if (connection) {
            await connection.close();
        }
    }
}

// ============================================
// API 接口
// ============================================

/**
 * 上传照片
 * POST /api/upload
 */
app.post('/api/upload', async (req, res) => {
    const { lsh, note, photos } = req.body;
    
    if (!lsh) {
        return res.json({ success: false, message: '流水号不能为空' });
    }
    if (!photos || photos.length === 0) {
        return res.json({ success: false, message: '照片不能为空' });
    }
    
    console.log(`\n[上传] 流水号: ${lsh}, 照片数: ${photos.length}`);
    
    try {
        for (let i = 0; i < photos.length; i++) {
            const photo = photos[i];
            
            // 提取 Base64 数据
            let base64Data = photo.data;
            if (base64Data.includes(',')) {
                base64Data = base64Data.split(',')[1];
            }
            
            // 转换为 Buffer
            const photoBuffer = Buffer.from(base64Data, 'base64');
            
            // 插入数据库
            await insertPhoto(lsh, note, photoBuffer, photo.time);
            
            console.log(`  ✓ 第 ${i + 1}/${photos.length} 张, ${(photoBuffer.length/1024).toFixed(2)} KB`);
        }
        
        console.log(`[完成] 成功保存 ${photos.length} 条记录\n`);
        
        res.json({
            success: true,
            message: `成功上传 ${photos.length} 张照片`,
            count: photos.length
        });
        
    } catch (err) {
        console.error('[错误]', err.message);
        res.json({ success: false, message: err.message });
    }
});

/**
 * 健康检查
 */
app.get('/api/health', (req, res) => {
    res.json({ 
        status: 'ok', 
        database: dbConfig.connectString,
        time: new Date().toISOString() 
    });
});

// 启动服务
app.listen(PORT, () => {
    console.log(`
╔═══════════════════════════════════════════════════╗
║          高拍仪拍照系统 - 服务已启动              ║
╠═══════════════════════════════════════════════════╣
║  访问地址: http://localhost:${PORT}                   ║
║  数据库: ${dbConfig.connectString.padEnd(38)}║
╚═══════════════════════════════════════════════════╝
    `);
});
