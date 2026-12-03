# 云上阅文（ReadWeb）

基于 Vue 3 + Vite 和 Node.js + Express 的电子书平台示例，包含前台阅读与作品管理。

## 功能
- 首页作品推荐、分类筛选、书名/作者搜索
- 书籍详情数据接口与章节阅读目录
- 阅读夜间模式、字号调整、章节翻页、章节书签
- 使用浏览器语音合成进行中文听书
- 本地收藏书架
- Express 后台管理接口：新增/删除作品

## 启动开发环境
```bash
npm install
npm install --prefix client
npm install --prefix server
npm run dev
```
前端运行于 `http://localhost:5173`，API 服务运行于 `http://localhost:3000`。作品数据首次启动时写入 `server/data/books.json`。

## 生产构建
```bash
npm run build
npm start
```
