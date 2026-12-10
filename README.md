# 简课表（纯本地极简课表 APP）

一款基于 **HBuilderX + uni-app (Vue 3) + HTML5+ (`plus.webview`)** 的纯本地 Android 课表应用。无广告、无账号体系、断网可用，采用轻拟物液态毛玻璃低饱和淡彩风格，聚焦 **教务系统内置登录导入** 与 **按周次离线查看课表** 两大核心体验。

> **Android 安装包下载**：前往 [Releases 最新版本](https://github.com/Stella-CaDo/Class-Schedule/releases/latest) 直接下载 `.apk` 安装使用（纯净零广告）。

## 真机界面预览

| 课表首页 | 周次与开学日期 | 背景外观与壁纸 | 手动添加 / 编辑课程 |
| :---: | :---: | :---: | :---: |
| <img src="docs/screenshots/schedule-home.jpg" width="200" alt="课表首页" /> | <img src="docs/screenshots/week-picker.jpg" width="200" alt="选择周次" /> | <img src="docs/screenshots/appearance.jpg" width="200" alt="背景外观" /> | <img src="docs/screenshots/add-course.jpg" width="200" alt="添加课程" /> |

## 核心特性

- **纯净离线 & 零广告**：课表数据全部保存在本地，不依赖后端服务器，不接入任何广告 SDK。
- **内置教务一键导入**：通过原生 `plus.webview` 打开学校门户/教务系统，登录后同源自动解析个人课表并直接返回展示。
- **按周次智能排课**：支持左右滑屏切周、弹性「回本周」胶囊、单双周与非本周虚线灰显、冲突课程 `+N` 合并展示、上课中 / 下一节实时高亮。
- **自定义外观与编辑**：支持「烟霞丁香 / 竹影清雾」预设渐变或相册自定义壁纸（模糊 / 透明切换）、极简模式、手动增删改课程与卡片调色。

## 目录结构

```text
├── App.vue                         # 应用入口与毛玻璃全局样式
├── main.js                         # Vue 3 启动入口
├── manifest.json                   # HBuilderX App-Plus Android 打包配置
├── pages.json                      # 路由与自定义顶栏配置
├── uni.scss                        # 设计变量
├── config/
│   ├── school.js                   # 学校统一入口、5 大节作息时间表、默认开学日期
│   ├── palette.js                  # 8 组低饱和流光磨砂配色 + 同名课程固定哈希
│   └── appearance.js               # 渐变背景预设与模糊/透明参数
├── utils/
│   ├── storage.js                  # uni.setStorageSync 纯本地持久化
│   ├── date.js                     # 离线推算当前周次、表头日期与实时节次状态
│   ├── schedule.js                 # CSS Grid 排课引擎（小节换算、单双周、冲突合并）
│   └── mockData.js                 # 演示课表数据
├── adapters/
│   └── schoolAdapter.js            # 可插拔教务适配器（同源接口拉取 + DOM 降级 + 分片回传）
├── components/
│   ├── EmptyOnboarding.vue         # 空状态 3 步引导卡片
│   ├── WeekPickerSheet.vue         # 1~20 周次切换 + 开学第一周周一设置
│   ├── CourseDetailModal.vue       # 课程详情弹窗（支持冲突课程与编辑/删除）
│   ├── CourseEditorModal.vue       # 手动添加 / 编辑课程与自定义配色弹窗
│   ├── AppearanceSheet.vue         # 背景预设、自定义相册壁纸与模糊/透明切换
│   ├── GlassConfirmModal.vue       # 主题化毛玻璃确认弹窗
│   └── GlassIcon.vue               # 轻量矢量图标组件
└── pages/
    ├── index/index.vue             # 课表首页（5 大节 × 7 列满屏自适应 Grid）
    └── import/import.vue           # 教务系统内置 WebView 导入页
```

## 已预置学校：内江师范学院（新正方教务）

项目已针对 **内江师范学院教务管理系统** 完成适配，下载 APK 或打包后即可直接使用：

- **统一 WebVPN / 门户入口**：`https://tpass.njtc.edu.cn/app.php/portal_v4`（校内外统一访问，自动兼容代理路径前缀）
- **抓课策略**：优先同源请求新正方接口 `/kbcx/xskbcx_cxXsgrkb.html?gnmkdm=N2151`（自动兜底 `xskbcx_cxXsKb.html` 与 `#kbgrid_table_0` 页面 DOM 解析）

如需微调作息时间、默认开学日期或适配其他高校：

1. 打开 `config/school.js` 修改 `TIME_SLOTS`、`defaultSemesterStart`、`loginUrl` 或 `enableDemoImport`。
2. 如需适配非新正方教务系统，可在 `adapters/schoolAdapter.js` 中扩展 `buildExtractorScript` 与 `mapRawCourseItem`。

## 在 HBuilderX 中运行与打包

1. 打开 **HBuilderX**，将本项目目录导入左侧项目管理器。
2. 点击 **运行 -> 运行到手机或模拟器** 即可真机调试。
3. 如需自行打包 APK：打开 `manifest.json` 绑定自己的 DCloud AppID，选择 **发行 -> App-Android/iOS-云打包** 即可。
