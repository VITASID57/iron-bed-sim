# 🏚️ 1.2米铁架床 · 出租屋文学模拟器（iron-bed-sim）

**在线直开网页版**：[https://vitasid57.github.io/iron-bed-sim/](https://vitasid57.github.io/iron-bed-sim/)

> 你们很年轻，你们很穷。房租下周到期，但今晚还很长。

**贫穷本身制造欲望的空间、冲突的形式、亲密的方式和悲剧的概率。**

一套融合了「经济生存账本 × 双人独立性别/学历/负债/长相/野心/恋爱脑化学反应 × 道德暗面 × 逼仄空间与高热情欲写作工艺 × 10 种多轴电影感退租结局」的互动叙事文游 / AI 跑团引擎。

## 四种开玩方式

1. **🌐 网页离线随开随玩**：打开[在线网页版](https://vitasid57.github.io/iron-bed-sim/)零 API 即可开局捏人，按回合左右翻页阅读「入住序幕」、严格贴合职业的碎屏来信、小说级高张力事件与丰满「今夜余波」、主动「🌙 熄灯回 1.2 米床」深夜回合，最后生成可导出的复古退租清算单 PNG。
2. **⚡ 网页自填 API 大模型实跑**：点右上角「自填 API」，支持**整段粘贴一键识别 Base URL + API Key** 及 **一键拉取模型下拉菜单**；开启后跳过离线预设序幕与预设手机通知，全程由大模型按死锁人称（伴侣=我、玩家=你）亲笔开场、适时触发来信、实时回写顶栏状态，内置 **🔄 重写**、**🔥 一键直白重来（防缩词纠偏）**、**☀ 推进到明天 / 📅 月底结账**，以及退租时由大模型结合整局真实经历撰写的专属电影终章。
3. **📋 官端一键 DM 主控 Prompt**：内置四套原创叙事美学滤镜（潮湿雨夜·手持长镜头 / 南方窄巷·冷峻白描 / 异乡孤灯·痛感与体温 / 铁锈市井·苦中带贫），锁死「伴侣=我、玩家=你」与成熟 RP 选项规范，一键复制贴给 DeepSeek / ChatGPT / Claude / Gemini 官端直接开跑。
4. **🔌 有状态实时互动 MCP（`mcp-server.js`）**：零外部依赖纯 Node.js ESM，直接接入你自己的 AI 聊天前端或 Claude Desktop / Antigravity / Codex / OpenClaw，让你熟悉的小机子实时开档、按天按月算账、偷看暗层心电图、抽事件、拉深夜回屋剧情并陪你走到专属结局：

```json
{
  "mcpServers": {
    "iron-bed-sim": {
      "command": "node",
      "args": ["/你的路径/iron-bed-sim/mcp-server.js"]
    }
  }
}
```

可用 MCP 工具（7 个）：`rental_list_options` / `rental_new_game` / `rental_get_state` / `rental_advance_turn` / `rental_night_scene` / `rental_log_memory` / `rental_check_ending`。

### 远程 Streamable HTTP MCP（接入 ChatGPT 网页端 / 手机端）

仓库同时提供零依赖的远程 HTTP MCP 入口 `mcp-http-server.js`，可部署到你自己的云服务器并套一层 HTTPS 域名反代，供 **ChatGPT（网页端 Developer Mode 配置，手机 App 自动同步）** 或其他支持 Remote MCP 的客户端直连：

```bash
# 示例：启动远程 HTTP MCP（建议带 MCP_SECRET 防止路人调用）
PORT=3891 HOST=127.0.0.1 MCP_SECRET=替换成你的随机口令 node mcp-http-server.js
```

配置 Nginx / Caddy 将 `https://你的域名/iron-bed-mcp` 反代到 `http://127.0.0.1:3891/mcp` 后，在 ChatGPT 网页端 **Settings → Apps & Connectors → Developer Mode → Create** 中填入：
- **MCP Server URL**：`https://你的域名/iron-bed-mcp/你的随机口令`
- **Authentication**：选择 `No authentication`

保存后在网页端和手机端 ChatGPT 聊天里开启该连接器，直接对小机子说“用 iron-bed-sim 开一局出租屋文学模拟器”即可实时联动。
