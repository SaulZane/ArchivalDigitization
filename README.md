# 高拍仪拍照系统

Node.js + Express + Oracle 的高拍仪拍照系统。

## 📁 项目结构

```
├── public/
│   └── index.html      # 前端页面
├── server.js           # Node.js 后端服务
├── package.json        # 项目依赖
├── create_table.sql    # Oracle 建表 SQL
└── README.md           # 说明文档
```

## 🗄️ 数据库配置

- **地址**: 10.88.82.77:1521/orcl
- **用户**: veh_admin
- **密码**: veh_admin

### 表结构

```sql
CREATE TABLE CAMERA_PHOTOS (
    ID            NUMBER(20)      PRIMARY KEY,
    LSH           VARCHAR2(100)   NOT NULL,   -- 流水号
    NOTE          VARCHAR2(500),              -- 备注
    PHOTO         BLOB            NOT NULL,   -- 照片
    CAPTURE_TIME  TIMESTAMP                   -- 拍摄时间
);
```

## 🚀 部署步骤

### 1. 安装 Oracle Instant Client

由于使用 Thick 模式，需要安装 Oracle Instant Client：

**Windows:**
1. 下载 [Oracle Instant Client](https://www.oracle.com/database/technologies/instant-client/downloads.html)
2. 解压到如 `C:\oracle\instantclient_21_12`
3. 添加到系统 PATH 环境变量

**Linux:**
```bash
# 下载并解压
unzip instantclient-basic-linux.x64-21.12.0.0.0dbru.zip -d /opt/oracle
# 设置环境变量
export LD_LIBRARY_PATH=/opt/oracle/instantclient_21_12:$LD_LIBRARY_PATH
```

### 2. 创建数据库表

```bash
sqlplus veh_admin/veh_admin@10.88.82.77:1521/orcl
SQL> @create_table.sql
```

### 3. 安装依赖

```bash
yarn install
```

### 4. 启动服务

```bash
yarn start
```

### 5. 访问系统

http://localhost:3000

## 📡 API 接口

### 上传照片

```
POST /api/upload

Request:
{
    "lsh": "20240101001",
    "note": "备注信息",
    "photos": [
        { "data": "data:image/jpeg;base64,...", "time": "2024-01-01T12:00:00Z" }
    ]
}

Response:
{
    "success": true,
    "message": "成功上传 1 张照片",
    "count": 1
}
```

### 健康检查

```
GET /api/health
```

## 💡 离线部署

1. 有网络的机器上执行 `yarn install`
2. 复制整个项目文件夹（包含 node_modules）到目标机器
3. 确保目标机器已安装 Oracle Instant Client
4. 执行 `node server.js`
