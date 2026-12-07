# 🏚️ 1.2米铁架床 · 出租屋文学模拟器（iron-bed-sim）

**在线直开网页版**：[https://vitasid57.github.io/iron-bed-sim/](https://vitasid57.github.io/iron-bed-sim/)

> 你们很年轻，你们很穷。房租下周到期，但今晚还很长。

**贫穷本身制造欲望的空间、冲突的形式、亲密的方式和悲剧的概率。**

一套融合了「经济生存账本 × 双人独立性别/学历/负债/长相/野心/恋爱脑化学反应 × 道德暗面 × 逼仄空间与高热情欲写作工艺 × 10 种多轴电影感退租结局」的互动叙事文游 / AI 跑团引擎。

---

## 四种开玩方式

1. **🌐 网页离线随开随玩**：打开[在线网页版](https://vitasid57.github.io/iron-bed-sim/)零 API 即可开局捏人，按回合左右翻页阅读「入住序幕」、严格贴合职业的碎屏来信、小说级高张力事件与丰满「今夜余波」、主动「🌙 熄灯回 1.2 米床」深夜回合，自动本地存档防误刷，最后生成可导出的复古退租清算单 PNG。
2. **⚡ 网页自填 API 大模型实跑**：点右上角「自填 API」，支持**整段粘贴一键识别 Base URL + API Key** 及 **一键拉取模型下拉菜单**；开启后跳过离线预设序幕与预设手机通知，全程由大模型按死锁人称（伴侣=我、玩家=你）亲笔开场、适时触发来信、实时回写顶栏状态，回复里的 A/B/C 自动变为可点按按钮，内置 **🔄 重写**、**🔥 一键直白重来（防缩词纠偏）**、**☀ 推进到明天 / 📅 月底结账**，以及退租时由大模型结合整局真实经历撰写的专属电影终章。
3. **📋 官端一键 DM 主控 Prompt**：内置四套原创叙事美学滤镜（潮湿雨夜·手持长镜头 / 南方窄巷·冷峻白描 / 异乡孤灯·痛感与体温 / 铁锈市井·苦中带贫），锁死「伴侣=我、玩家=你」与成熟 RP 选项规范，一键复制贴给 DeepSeek / ChatGPT / Claude / Gemini 官端直接开跑。
4. **🔌 有状态实时互动 MCP（本地 stdio + 远程 Streamable HTTP 双模式）**：零外部依赖纯 Node.js ESM，既可接本机 AI 客户端，也可部署到自己的云服务器直连 **ChatGPT 网页端与手机端官端 App**，让你熟悉的小机子实时开档、按天按月算账、偷看暗层心电图、拉深夜回屋剧情并陪你走到专属结局。

---

## 本地 MCP 接入（Claude Desktop / Antigravity / Codex / 自建前端）

无需 `npm install`，克隆后直接配置本地 stdio 入口 `mcp-server.js`：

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

可用 MCP 工具（7 个）：
- `rental_list_options`（只读）：列出全部住所、职业、学历、负债、关系阶段、美学滤镜与道德暗面选项
- `rental_new_game`：开新档并持久化存档，返回序幕、账本、化学反应与完整写作工艺协议
- `rental_get_state`（只读）：读取当前账本、暗层心理轴与近期记忆
- `rental_advance_turn`：写入本轮财务/情绪变化，支持 `advance_days` 按天推进或 `advance_month` 月底结账
- `rental_night_scene`：触发「熄灯 · 1.2 米铁架床」深夜亲密回合
- `rental_log_memory`：单独记录关键转折记忆（不推进时间）
- `rental_check_ending`：按多轴命运坐标结算退租清算单

---

## 远程 HTTP MCP 接入指南（实测直连 ChatGPT 网页端 & 手机端 App）

仓库内置零外部依赖的 Streamable HTTP MCP 服务端 `mcp-http-server.js`（兼容 `2025-03-26` / `2024-11-05` 协议，已为只读工具标注 `readOnlyHint`）。如果你有一台带 HTTPS 域名的云服务器，5 分钟就能接到 ChatGPT 官端——**网页端配好后，手机端 ChatGPT App 会自动同步出现**。

### 第一步：在云服务器启动常驻服务（Node 18+，无需 `npm install`）

```bash
git clone https://github.com/VITASID57/iron-bed-sim.git /opt/iron-bed-sim
cd /opt/iron-bed-sim

# 方式 A：使用 PM2 常驻（推荐）
cat > /opt/iron-bed-sim/ecosystem.config.cjs <<'EOF'
module.exports = {
  apps: [{
    name: 'iron-bed-mcp',
    script: '/opt/iron-bed-sim/mcp-http-server.js',
    cwd: '/opt/iron-bed-sim',
    env: {
      PORT: '3891',
      HOST: '127.0.0.1',
      IRON_BED_SAVE_DIR: '/opt/iron-bed-sim/.saves'
      // 如需防路人访问，取消下行注释并填入自定义随机口令：
      // MCP_SECRET: 'replace-with-your-random-token'
    },
    autorestart: true,
    max_memory_restart: '200M'
  }]
};
EOF
pm2 start /opt/iron-bed-sim/ecosystem.config.cjs
pm2 save

# 验证本机端口已就绪
curl http://127.0.0.1:3891/health
```

> 若服务器没装 PM2，也可用 `PORT=3891 HOST=127.0.0.1 nohup node mcp-http-server.js > /var/log/iron-bed-mcp.log 2>&1 &` 后台启动。

### 第二步：在已有 HTTPS 域名下挂载反代路径

**Nginx 示例**（放进你现有 `example.com` 的 `443 ssl` `server { ... }` 块中）：

```nginx
location = /iron-bed-mcp {
    proxy_pass http://127.0.0.1:3891/mcp;
    proxy_http_version 1.1;
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
    proxy_buffering off;
    proxy_cache off;
    proxy_read_timeout 60s;
    proxy_send_timeout 60s;
    client_max_body_size 128k;
}

location /iron-bed-mcp/ {
    proxy_pass http://127.0.0.1:3891/mcp/;
    proxy_http_version 1.1;
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
    proxy_buffering off;
    proxy_cache off;
    proxy_read_timeout 60s;
    proxy_send_timeout 60s;
    client_max_body_size 128k;
}
```

校验并热重载：`nginx -t && systemctl reload nginx`。

**Caddy 示例**：

```caddy
handle_path /iron-bed-mcp* {
    rewrite * /mcp{path}
    reverse_proxy 127.0.0.1:3891
}
```

### 第三步：在 ChatGPT 网页端添加连接器（手机 App 自动同步）

1. 打开 `chatgpt.com` → 左下角头像 → **Settings** → **Apps & Connectors**。
2. 点底部 **Advanced settings** → 打开 **Developer mode**。
3. 回到 **Apps & Connectors** → 点右上角 **Create**：
   - **Name**：`1.2米铁架床`（或 `iron-bed-sim`）
   - **MCP Server URL**：
     - 未设口令：`https://example.com/iron-bed-mcp`
     - 设置了 `MCP_SECRET`：`https://example.com/iron-bed-mcp/你的随机口令`
   - **Authentication**：选 **`No authentication`**
   - 勾选信任确认 → 点击 **Create**，自动加载出 7 个工具。
4. 打开 **ChatGPT 网页端或手机端 App**，新建对话并在输入框工具栏勾选启用 `1.2米铁架床`，直接发一句开跑：

> “调用 1.2米铁架床 MCP，先给我列出可选配置（或直接帮我开一局：我演角色A，你演角色B，选隔断群租房、南方窄巷冷峻白描、热度直球热辣），严格按工具返回的规则和人称陪我开演。”
