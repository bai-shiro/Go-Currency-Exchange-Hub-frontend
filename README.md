# Go Exchange Hub Frontend

`Go-Currency-Exchange-Hub-frontend` 是 `Go-Currency-Exchange-Hub` 后端项目的 Vue3 配套前端。它提供一个汇率工作台，用于演示和使用后端的汇率查询、汇率换算、历史汇率、用户认证、资讯社区管理和点赞接口。

## 功能特性

- 汇率换算：调用后端 `/rates/convert` 接口完成金额换算。
- 实时汇率：调用 `/rates/latest` 展示默认货币对最新汇率。
- 历史汇率：登录后调用 `/rates/history`，以表格和折线图展示历史记录。
- 手动创建汇率：登录后调用 `/rates/create` 新增汇率记录。
- 用户认证：支持注册、登录、刷新 Token、退出登录。
- 资讯社区：支持资讯分页列表、独立详情页、创建、编辑、删除。
- 点赞互动：登录后可对资讯点赞或取消点赞。
- 响应式布局：桌面端使用左侧导航，移动端使用底部 Tab。

## 技术栈

- Vue 3
- Vite
- TypeScript
- Pinia
- Vue Router
- Axios
- ECharts
- lucide-vue-next
- 原生 CSS + CSS Variables

## 目录结构

```text
Go-Currency-Exchange-Hub-frontend/
├── docs/
│   └── frontend-concepts/        # 视觉概念图
├── src/
│   ├── api/                      # Axios 客户端与接口封装
│   ├── components/               # 页面组件和通用 UI 组件
│   ├── stores/                   # Pinia 状态管理
│   ├── types/                    # 后端响应与请求类型
│   ├── views/                    # 路由页面
│   ├── router.ts                 # Vue Router 配置
│   ├── styles.css                # 全局样式与响应式布局
│   ├── App.vue
│   └── main.ts
├── .env.example
├── package.json
├── tsconfig.json
└── vite.config.ts
```

## 环境变量

复制 `.env.example` 为 `.env`，默认内容如下：

```text
VITE_API_BASE_URL=http://localhost:3000/api
```

后端默认运行在：

```text
http://localhost:3000
```

前端开发服务器默认运行在：

```text
http://localhost:5173
```

后端 CORS 当前允许 `http://localhost:5173`，因此前端开发时建议保持 Vite 默认端口。

## 本地启动

安装依赖：

```bash
npm install
```

启动开发服务器：

```bash
npm run dev
```

访问：

```text
http://localhost:5173
```

## 构建与预览

生产构建：

```bash
npm run build
```

本地预览构建产物：

```bash
npm run preview
```

## 后端接口对接说明

前端统一通过 `VITE_API_BASE_URL` 请求后端接口。后端成功响应结构为：

```ts
{
  code: 0,
  message: "success",
  data: unknown
}
```

鉴权接口返回 `accessToken` 和 `refreshToken`。受保护接口请求时需要添加：

```text
Authorization: Bearer <accessToken>
```

注意：当前后端 `ParseJWT` 会校验 `Bearer ` 前缀，受保护接口必须按上述格式发送 accessToken。

## 页面路由

- `/`：工作台总览，包含汇率换算、实时汇率、历史预览、资讯预览、登录面板。
- `/convert`：完整汇率换算页面。
- `/rates`：历史汇率查询和手动创建汇率。
- `/articles`：资讯社区分页列表。
- `/articles/new`：新建资讯。
- `/articles/:id`：资讯详情。
- `/articles/:id/edit`：编辑资讯。

## 视觉概念图(已废弃)

视觉规格图位于：

```text
docs/frontend-concepts/desktop-dashboard.png
docs/frontend-concepts/authenticated-management.png
docs/frontend-concepts/mobile-dashboard.png
```

实现风格以浅灰白工作台、青绿色主色、紧凑表格、低阴影和 8px 以下圆角为主。

## 常见问题

### 1. 页面显示未连接，控制台出现 `ERR_CONNECTION_REFUSED`

通常表示后端没有启动，或 `VITE_API_BASE_URL` 指向的地址不正确。请确认后端服务运行在 `http://localhost:3000`。

### 2. 登录后受保护接口仍返回 401

请确认请求头格式为：

```text
Authorization: Bearer <accessToken>
```

不要使用：

```text
Authorization: <accessToken>
```

### 3. 端口被占用

如果 `5173` 被占用，可以临时指定其他端口启动前端，但后端 CORS 需要同步允许新的前端源。

### 4. `npm run build` 出现 ECharts 相关 chunk 体积警告

这是因为 ECharts 体积较大。当前警告不影响构建成功。如需进一步优化，可以后续拆分图表模块或配置 Rollup manual chunks。

### 5. 资讯没有图片上传

后端 `Article` DTO 当前只有 `title`、`preview`、`content` 字段，因此前端没有实现资讯图片上传功能。
