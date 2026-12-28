# Neptune 官方网站

Neptune 1.4.7 的静态官方网站，以 HTML、CSS 和原生 JavaScript 构建，无前端依赖和构建步骤。

## 发布信息

- 平台：Windows 10/11 64 位。
- 版本来源：`D:/LTGK-PROJECT/MyGithub/QGIS_Tools/neptune.iss` 的 `AppVersion`。
- 网站按产品方指定的 1.4.7 编写。本地打包配置仍落后于网站版本，发布前需核对网盘安装包。
- 下载：[百度网盘](https://pan.baidu.com/s/15Cm2ebk39K2V8eCf6gk4Tg?pwd=yq1c)，提取码 `yq1c`；链接由发布者提供。部署前仍应在网盘中确认文件确为本版安装包。
- 官网：[cupgis.cn](https://cupgis.cn/)。
- 功能文档：[网页版使用指南](https://cupgis.cn/docs/)。
<!-- - 桌面源码：[QGIS_Tools](https://github.com/FVCOM-GitHub/FVCOM)。 -->

## 产品事实

7 个 Ribbon 模块：开始、网格、岸线、水深、模拟、气象、设置。右侧 DeepSeek AI 是独立区域，基于 LangChain，16 项白名单工具中 2 项只读，14 项非只读操作逐项确认。

已绑定的能力包括网格生成、中心与近岸加密、质检、Mesh / GeoJSON 转换；岸线绘制、顶点编辑、选择、合并、等间距抽稀；六类 NetCDF 可视化、FVCOM 5.1.0 运行；19 种气象模式与嵌入式天气预报；6 套桌面主题。

在线地图图库支持底图切换、Copernicus Marine 图层叠加、时间序列、垂向剖面、CSV 数据与 PNG 图表导出。气象模块可查看海洋洋流。工具与 AI 共用右侧栏。

模拟文件制作支持均匀网格、近岸渐密及加密范围预览。文档的模拟章节提供污染物、粒子追踪和悬浮沙截图，可展开并点击查看原图。

模拟文件制作，入口已绑定到 `OneClickDialog`：圈选海域，结合陆地岸线、DEM 与外部 TPXO 数据生成 FVCOM 工程。内置求解器可运行 FVCOM 5 工程，FVCOM 4 需要匹配的外部求解器。TPXO 不随安装包分发。默认粗分辨率 DEM、模板适用范围和结果坐标限制均在文档中说明。

独立水深插值 / 编辑及桌面语言切换仍为预留入口；工程制作中的 DEM 水深处理和 NetCDF 水深显示不等于独立水深编辑。网页中英文切换已实现。许可证待定。

文档内容基于原功能说明、桌面功能绑定与新增的模拟文件制作说明核对整理，覆盖安装、工作区、数据、网格、岸线、水深、模拟、工程制作、气象、AI、主题和常见问题。

## 文件结构

```text
index.html               首页、默认中文、SEO 与 JSON-LD
docs/index.html          网页功能文档、默认中文正文
css/style.css            共享样式、文档布局与响应式断点
js/i18n.js               首页 / 共享双语文案与 19 种气象模式
js/docs-i18n.js          文档双语文案与动态交互提示
js/main.js               共享语言、导航、滚动与提取码复制
js/docs.js               文档搜索、目录定位、工作区交互与打印展开
scripts/validate-site.js 发布前静态检查
assets/                  Logo、图标与首页图片
sitemap.xml              首页与文档页面的双语 URL
robots.txt               爬虫配置
AGENTS.md                仓库维护约定
```

旧 PDF 仅作为历史资料保留在仓库，网站全部文档入口已切换到 `/docs/`，PDF 预览界面与相关脚本、样式已移除。

将 PNG、JPEG、WebP 或 AVIF 放入 `assets/hero/`，删除文件即可移出轮播。本地 localhost 或 127.0.0.1 预览在服务器提供目录列表时每 4 秒检测增删。首页.png 排第一，hero.jpg 排最后。空目录显示备用背景，单图隐藏控件。文档截图独立存于 assets/docs。

本仓库使用 Git 提交前钩子，根据暂存的原图生成 assets/hero-list.js 和 assets/hero-web 下的 960、1920 像素 WebP，并一起暂存。请勿手动编辑生成文件。新克隆首次使用 Node.js 22 或更高版本运行 `npm ci` 安装依赖与钩子，已有 pre-commit 时需将 `sh scripts/hero-hook.sh` 合并进去。无钩子的发布平台使用 `npm ci && npm run build` 作为构建命令。纯静态托管需一并发布生成文件，直接上传原图不会更新清单。

## 本地预览

```bash
python -m http.server 8080
```

访问 [首页](http://localhost:8080/) 或 [文档](http://localhost:8080/docs/)。复制提取码依赖安全上下文中的 Clipboard API；不支持时页面提示手动复制。

文档原生 HTML 正文、目录锚点和折叠说明在无 JavaScript 时仍可阅读。启用 JavaScript 后支持全文搜索、匹配高亮、搜索时展开折叠内容、目录跟随滚动、工作区示意交互、移动端目录、打印展开与双语切换。按 `/` 聚焦搜索，`Esc` 收起搜索结果或移动目录。

## 如何修改功能文档

1. 在 `docs/index.html` 修改章节和默认中文正文，保持章节 ID 稳定以便分享链接。
2. 同步 `js/docs-i18n.js` 中同名 key 的 `zh-CN`、`en` 文案。共享词条位于 `js/i18n.js`。
3. 新章节添加到 `#docsToc`；搜索会自动索引正文、操作步骤、表格说明与折叠内容。
4. 修改样式只编辑 `css/style.css`，复用已有海洋色系变量。
5. 更新日期、文档 JSON-LD、sitemap；涉及产品能力时先检查桌面代码绑定。

`?lang=en` 与 `?lang=zh-CN` 可直接指定页面语言，选择会保存到 `localStorage` 并在首页和文档之间保留。存储不可用时页面仍正常显示。

## 发布检查

```bash
node --check js/main.js
node --check js/docs.js
node --check js/i18n.js
node --check js/docs-i18n.js
node scripts/validate-site.js
```

检查覆盖两个页面的翻译 key、中英文词条集合、默认中文一致性、本地链接和锚点、JSON-LD、19 种模式、旧文档入口、过期版本及下载 URL。浏览器中另外检查桌面 / 手机布局、搜索、折叠、中英文、目录跳转、提取码复制与网盘分享实际文件。

发布时同步首页版本、安装包大小与哈希、下载链接与提取码、默认 HTML、双语文案、文档、SEO / JSON-LD、sitemap 和本 README。整个目录可部署到现有静态托管服务；生产地址为 `https://cupgis.cn/`。

联系邮箱：[martleth@163.com](mailto:martleth@163.com)。
