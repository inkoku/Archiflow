# Archiflow - 架构图编辑器

> 从文本/Markdown 需求一键生成可编辑架构图，支持拖拽编辑与多格式导出

---

## 功能特性

### 智能生成
- **多格式输入**：支持粘贴文本、Markdown（含 ````mermaid` 代码块）或上传 `.md` 文件
- **AI 意图分析**：集成 LLM（OpenAI 兼容 API），自动分析需求并生成多张架构图
- **C4 模型支持**：内置 C4 容器图、组件图、系统上下文图的自定义节点

### 图形编辑
- **AntV X6 画布**：支持缩放、平移、拖拽、框选
- **自动布局**：基于 Dagre 的自动布局算法（TB/LR 方向）
- **撤销/重做**：完整的历史记录支持
- **对齐辅助**：Snapline 对齐线，精准排版
- **MiniMap**：全局缩略图，快速导航
<img width="1920" height="887" alt="rew" src="https://github.com/user-attachments/assets/f311845c-80bb-4792-b3fa-096796395667" />

### 丰富的图表类型
- 流程图 (Flowchart)
- 时序图 (Sequence Diagram)
- ER 图
- 类图 (Class Diagram)
- 状态图 (State Diagram)
- C4 模型（系统上下文/容器/组件）
- 架构图 / TOGAF


### 多格式导出
- **PNG / SVG**：导出为高清图片
- **Markdown**：导出为含 Mermaid 代码块的 `.md` 文件
- **Mermaid 代码**：逆向生成标准 Mermaid 语法
- **项目 JSON**：保存完整工程状态，支持重新加载

### 本地文件管理
- **File System Access API**：直接浏览和操作本地文件夹
- **项目保存/加载**：完整的项目文件管理

---

## 快速开始

```bash
# 克隆项目
git clone https://github.com/your-username/memaid.git
cd memaid

# 安装依赖
npm install

# 启动开发服务器
npm run dev
```

浏览器打开 `http://localhost:5173` 即可使用。

## 使用指南

### 基础流程

1. **输入内容**：在左侧面板粘贴 Markdown 文本（含 ````mermaid` 代码块），或直接输入 Mermaid 语法
2. **解析生成**：点击「解析 ▶」按钮，自动提取 Mermaid 代码并渲染到画布
3. **编辑调整**：在画布上拖拽节点调整位置，使用属性面板修改样式
4. **导出分享**：使用工具栏导出 PNG/SVG/Markdown 或生成 Mermaid 代码

### AI 智能生成

1. 在「LLM 配置」面板设置 API Base URL、API Key 和模型
2. 在左侧描述你的需求，如："用户登录流程，包括账号验证、权限检查"
3. 点击「AI 智能生成」，系统会自动分析需求并生成多张架构图

### 快捷键

| 快捷键 | 功能 |
|--------|------|
| `Ctrl+Z` | 撤销 |
| `Ctrl+Shift+Z` | 重做 |
| 滚轮 | 缩放画布 |
| 空格+拖拽 | 平移画布 |

---

## 配置文件

LLM 配置存储在浏览器 localStorage（key: `memaid-storage`），支持：

| 配置项 | 说明 | 默认值 |
|--------|------|--------|
| API Base URL | API 端点地址 | `https://api.deepseek.com/v1` |
| API Key | 认证密钥 | - |
| Model | 模型名称 | `deepseek-chat` |
| Temperature | 生成温度 (0-2) | 0.7 |
| Max Tokens | 最大 Token 数 | 4096 |

---

## License

MIT
