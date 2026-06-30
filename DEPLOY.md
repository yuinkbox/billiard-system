# 球房收购管理系统 - 部署指南

## 一、构建生产版本

```bash
npm run build
# 或者直接用 node 跑构建脚本：
node build.mjs
```

构建产物在 `dist/` 目录。

## 二、部署到 Nginx

### 1. 上传 dist/ 目录到服务器

将整个 `dist/` 目录上传到服务器，例如 `/var/www/billiard-system/`

### 2. Nginx 配置

```nginx
server {
    listen 80;
    server_name your-domain.com;  # 换成你的域名

    root /var/www/billiard-system/dist;
    index index.html;

    # SPA 路由支持：所有路径都返回 index.html
    location / {
        try_files $uri $uri/ /index.html;
    }

    # 静态资源缓存
    location /assets {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }

    # gzip 压缩
    gzip on;
    gzip_types text/css application/javascript text/javascript application/json;
    gzip_min_length 1000;
}
```

### 3. 重载 Nginx

```bash
nginx -t          # 检查配置
nginx -s reload   # 重载
```

## 三、部署到其他服务器

只要是静态文件服务器就行：

- **Apache**: 配置 `.htaccess` 重写规则指向 `index.html`
- **Caddy**: 自动处理 SPA 路由
- **宝塔面板**: 新建站点 → 上传文件 → 设置伪静态规则
- **对象存储 + CDN**: 上传 dist/ 到 OSS/COS，配合 CDN，设置索引页和错误页均为 `index.html`

## 四、数据说明

- 所有数据存储在浏览器的 LocalStorage 中，不上传服务器
- 单机使用：数据只在当前浏览器中
- 备份：点击侧边栏"导出数据备份"下载 JSON 文件
- 恢复：点击"导入数据恢复"选择之前下载的 JSON 文件

## 五、本地开发

```bash
npm run dev     # 启动开发服务器，默认 http://localhost:5173
npm run preview # 预览生产构建
```
