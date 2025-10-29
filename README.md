# L4D2 服务器查询系统 (React + Semi Design)

这是一个基于 React 和 Semi Design 的 Left 4 Dead 2 服务器查询管理系统，从 Vue + Element Plus 项目迁移而来。

## 技术栈

- **React 19** - 前端框架
- **TypeScript** - 类型安全
- **Semi Design** - 抖音前端团队开源的 UI 组件库
- **Vite** - 构建工具
- **Zustand** - 状态管理
- **Axios** - HTTP 请求
- **Clipboard** - 剪贴板功能

## 主要功能

### 1. 服务器管理
- ✅ 查询服务器列表（支持关键字搜索）
- ✅ 添加新服务器
- ✅ 刷新服务器状态
- ✅ 删除服务器
- ✅ 复制连接指令（connect 命令）
- ✅ 按玩家数量筛选

### 2. 标签系统
- ✅ 创建和管理标签
- ✅ 给服务器绑定标签
- ✅ 通过标签筛选服务器
- ✅ 服务器自动分类

### 3. 服务器浏览器
- ✅ 通过 Master Query 搜索服务器
- ✅ 批量添加服务器

### 4. 玩家查询
- ✅ 查看服务器在线玩家列表

### 5. 状态提示
- ✅ 5分钟内已连接警告
- ✅ 推荐连接标识

## 项目结构

```
src/
├── api/                  # API 接口
│   └── tag.ts           # 标签相关 API
├── components/          # 通用组件
│   └── TagComponent.tsx # 标签管理组件
├── views/               # 页面视图
│   ├── AddServerView.tsx      # 添加服务器
│   ├── FindServerView.tsx     # 服务器浏览器
│   ├── TableView.tsx          # 服务器列表
│   ├── TagView.tsx            # 标签筛选
│   └── TestView.tsx           # 调试工具
├── stores/              # 状态管理
│   └── tagStore.ts      # 标签状态
├── utils/               # 工具函数
│   └── request.ts       # Axios 封装
├── App.tsx              # 主应用
├── App.css              # 应用样式
├── main.tsx             # 入口文件
└── index.css            # 全局样式
```

## 安装依赖

```bash
pnpm install
```

## 开发运行

```bash
pnpm dev
```

应用将在 `http://localhost:5173` 启动（支持局域网访问）。

## 构建生产版本

```bash
pnpm build
```

## 环境配置

项目使用 `.env` 文件配置后端 API 地址：

- `.env.development` - 开发环境
- `.env.production` - 生产环境

配置示例：
```
VITE_API_URL=http://121.37.157.126:5000
```

## API 接口

### 服务器相关
- `GET /serverList/v2` - 查询服务器列表（支持标签和玩家数筛选）
- `POST /servers/add` - 添加服务器
- `GET /singleServer/:id` - 刷新单个服务器
- `DELETE /serverDelete/:id` - 删除服务器
- `GET /lastCopyTimeUpdate/:id` - 更新最后复制时间

### 标签相关
- `GET /tags` - 获取所有标签
- `POST /tags` - 创建标签
- `DELETE /tags/:id` - 删除标签
- `POST /server/:id/tags` - 绑定标签到服务器
- `GET /server/:id/tags` - 获取服务器的标签

### 玩家相关
- `POST /players/query` - 查询服务器玩家

### Master Query
- `GET /master_query` - 搜索服务器
- `GET /serverAddByMasterQuery` - 从 Master Query 添加服务器

### 工具
- `GET /groupByTag` - 服务器自动分类
- `GET /debug/cleanServers` - 清理无效服务器

## 从 Vue 迁移的主要改动

### UI 组件库
- Element Plus → Semi Design
- 图标：`@element-plus/icons-vue` → `@douyinfe/semi-icons`

### 状态管理
- Pinia → Zustand

### 组件风格
- Vue 3 Composition API → React Hooks
- `<script setup>` → 函数组件
- `ref/reactive` → `useState`
- `computed` → `useMemo/useCallback`

### 消息提示
- `ElMessage` → `Toast`

### 对话框
- `ElDialog` → `Modal`

## 开发说明

### 新增功能

可以在以下位置扩展：

1. **新增视图**：在 `src/views/` 下创建新的视图组件
2. **新增 API**：在 `src/api/` 下添加 API 接口
3. **新增状态**：在 `src/stores/` 下创建新的状态管理

### 样式定制

Semi Design 支持主题定制，可以在项目中配置自定义主题。

## License

MIT

## 相关链接

- [Semi Design 官网](https://semi.design/)
- [Semi Design GitHub](https://github.com/DouyinFE/semi-design)
- [React 官网](https://react.dev/)
