# 素笺课表（纯本地极简课表 APP）

一款基于 **HBuilderX + uni-app (Vue 3) + HTML5+ (`plus.webview`)** 的纯本地 Android 课表应用。无账号体系、断网可用，采用「半透明硫酸纸 / 柔雾宣纸」莫兰迪淡彩视觉风格，聚焦 **登录教务系统导入课表** 与 **按周次离线查看课表** 两大核心功能。

## 目录结构

```text
├── App.vue                         # 应用入口与宣纸全局样式
├── main.js                         # Vue 3 启动入口
├── manifest.json                   # HBuilderX App-Plus Android 打包配置
├── pages.json                      # 路由与自定义顶栏配置
├── uni.scss                        # 柔雾宣纸设计变量
├── config/
│   ├── school.js                   # 学校登录入口、作息时间表、演示模式开关
│   └── palette.js                  # 8 组莫兰迪硫酸纸淡彩配色 + 同名课程固定哈希
├── utils/
│   ├── storage.js                  # uni.setStorageSync 纯本地持久化
│   ├── date.js                     # 离线推算当前周次、表头日期与今日高亮
│   ├── schedule.js                 # CSS Grid 排课引擎（单双周解析、非本周灰显、冲突 +N 合并）
│   └── mockData.js                 # 演示课表数据（含跨多节、单双周、同格冲突）
├── adapters/
│   └── schoolAdapter.js            # 可插拔教务适配器（WebView evalJS 同源拉取 + DOM 降级）
├── components/
│   ├── EmptyOnboarding.vue         # 首页空状态 3 步引导卡片
│   ├── WeekPickerSheet.vue         # 顶栏 1~20 周次切换 + 开学第一周周一日期设置
│   └── CourseDetailModal.vue       # 课程完整详情弹窗（支持冲突课程一并展示）
└── pages/
    ├── index/index.vue             # 课表首页（1 列 1~11 节 + 7 列周一~周日 CSS Grid）
    └── import/import.vue           # 教务系统 WebView 导入页（上方 ~85% WebView + 底部固定栏）
```

## 快速在 HBuilderX 中运行与打包

1. 打开 **HBuilderX**，将本目录直接拖入左侧项目管理器（或 `文件 -> 导入 -> 从本地目录导入`）。
2. **立即预览 UI 与交互（无需先配学校网址）**：
   - 点击工具栏 **运行 -> 运行到浏览器（如 Chrome）** 或 **运行到手机或模拟器（Android 真机）**。
   - 在空状态点击「去导入教务课表」，再点击导入页底部的 **「导入演示课表」** 即可体验完整周次切换、跨 3 节课程、`[非本周]` 浅灰样式、`+1` 冲突弹窗和开学日期推算。
3. **打 Android APK**：
   - 打开 `manifest.json` -> 点击「重新获取」绑定你的 DCloud AppID。
   - 菜单栏选择 **发行 -> 原生 App-云打包 -> Android（公共测试证书即可自用）**。

## 已预置学校：内江师范学院（新正方教务）

项目已直接针对 **内江师范学院教务管理系统** 完成适配，打开 HBuilderX 打包即可直接使用：

- **统一校外 WebVPN / 门户入口**：`https://tpass.njtc.edu.cn/app.php/portal_v4`（校内外统一入口，自动兼容 WebVPN 代理路径）
- **抓课策略**：优先同源请求新正方接口 `/kbcx/xskbcx_cxXsgrkb.html?gnmkdm=N2151`（自动兜底 `xskbcx_cxXsKb.html` 与 `#kbgrid_table_0` 页面 DOM 解析）

如需微调作息铃声时间、隐藏演示按钮或切换至其他高校：

1. 打开 `config/school.js` 修改 `TIME_SLOTS`（1~11 节上下课时间）、`loginUrl` 或将 `enableDemoImport` 改为 `false`。
2. 如需适配非新正方教务系统，可在 `adapters/schoolAdapter.js` 中扩展 `buildExtractorScript` 与 `mapRawCourseItem`。
