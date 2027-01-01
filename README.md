# Aftergym

A workout journal for **Obsidian desktop**. Keep a Markdown note for each session, review your week, month or year, and open any workout to see sets, effort and personal notes. [简体中文](#中文说明)

**We strongly recommend pairing Aftergym with [openGym](https://github.com/p3cStudio/opengym).** Log sets on your phone in the gym. At your desk, import completed workouts and add context, photos and reflections in Obsidian. You can also use Aftergym offline with manual entries.

## New in 1.2.1

Workout details and editing now share a transparent header. The drawer scrolls without a reserved scrollbar gap. A gradual blur softens the top edge as you scroll through the review.

## New in 1.2.0

**Liquid Glass** adds translucent surfaces to workout details, menus and banner captions. Under **Settings → Appearance → Material**, choose Liquid, Frosted or Classic. Adjust opacity, blur and edge refraction, or turn off moving highlights. Hovering keeps the content in place.

The calendar now sits directly below your training totals without an outer border. Scrollbars appear while scrolling and fade two seconds after you stop. For a quieter interface, choose Reduced motion.

**Monthly review · English, light theme**

![Aftergym 1.2.0 in English with the borderless December calendar and workout totals](./images/calendar.png)

**训练详情 · 简体中文，深色主题**

![Aftergym 1.2.0 深色液态玻璃训练详情，展示动作、重量、次数、RIR 和手记](./images/details.png)

Both screenshots use fictional workouts. 两张截图均使用模拟数据。

## Install and start

1. Use Obsidian desktop 1.5.0 or later. Download `main.js`, `manifest.json` and `styles.css` from the [same release](https://github.com/hu2849901083-source/Aftergym/releases/latest).
2. Put them in `.obsidian/plugins/aftergym/` inside your vault. Reload Obsidian and enable Aftergym in Community plugins. Keep existing `data.json` and `seed.json` when upgrading.
3. Run **Open Aftergym** from the command palette or use the activity ribbon icon. Under **Settings → Appearance → Language**, choose Auto, English or 简体中文. Auto uses the app or browser locale. User text stays in its original language.
4. Click **+** to create a session. Search by exercise, title or note. Select a workout, choose **Edit**, then **Save locally**. Click outside to close. In week view, drag a workout to move it or drag its edges to adjust the range. In year view, click a month or a day.

Hover over RIR to read the effort hint. Embed vault media in your notes with `![[photo.jpg]]` or `![[clip.mp4]]`. Calendar covers prefer photos, then a frame from a playable video. JSON imports do not transfer the media files.

## Recommended setup · Android to OneDrive to Obsidian

**One way only.** The phone supplies training data. Aftergym reads a local file on your computer. It never signs in to Microsoft or sends edits to the phone.

1. Enable [openGym automatic backups](https://github.com/p3cStudio/opengym/blob/main/docs/DATA_IMPORTS.md#backups). Confirm that a completed workout produces `Documents/openGym/opengym-backup-YYYY-MM-DD.json` on Android.
2. In your personal OneDrive, create `Aftergym/openGym`. In [OneSync](https://metactrl.com/userguide/?app=onesync) or an equivalent Android folder sync tool, pair the phone folder with this folder. Choose **Upload only**, enable automatic uploads and run the first transfer manually. Review third-party permissions before connecting.
3. Sign in to the same personal OneDrive on Windows. Make the folder available offline. Check that the dated JSON is present under `%OneDriveConsumer%\Aftergym\openGym` or, if that variable is absent, `%USERPROFILE%\OneDrive\Aftergym\openGym`.
4. In **Settings → Sync**, choose **OneDrive**, click **Sync now** and check the count. Enable **Check every 30 seconds** for background checks while Obsidian is running. The interval starts on the computer. Phone uploads and OneDrive delivery can take longer.

**USB alternative.** Install Android platform tools, make `adb` available on PATH or set `AFTERGYM_ADB` to its executable and restart Obsidian. Enable USB debugging, authorize one Android device and choose **USB → Sync now**. Aftergym uses ADB to list and read the newest backup in `/sdcard/Documents/openGym/`. Automatic USB checks run at startup and while the view is open if enabled.

### What happens on import

- Aftergym reads the newest dated JSON, checks file stability for cloud copies and validates workout IDs and snapshot time. It skips unfinished workouts, duplicate snapshots and older backups. If existing openGym records have no overlap with the incoming profile, import stops.
- The workout ID identifies the note. A phone update refreshes exercise data while preserving local title, dates and tags changed from the previous source, plus the journal. Missing source records stay archived. Conflicting exercise edits are held for review. Back up both versions before reconciling them manually.
- An unchanged count can mean everything is up to date. If a new session is missing, first check the phone JSON, then the desktop copy, then the sync status. A successful local read cannot confirm the cloud connection.
- A fresh installation has no private exercise dictionary. Unrecognized built-in movements may appear as numbered exercises. Existing installations can reuse a local `seed.json`. Custom names from the backup are used when available.

## Privacy and backup

Manual use needs no online account. Optional sync reads outside the vault via the local OneDrive directory or ADB. Cloud transfer is handled by your chosen providers. The JSON can contain your entire openGym profile. Keep it private. Aftergym does not collect telemetry. External links open only when selected.

Back up **both** `Aftergym/Workouts/` and the plugin data files in `.obsidian/plugins/aftergym/`. The index, preferences and pending changes live in `data.json`. Notes alone cannot rebuild the index. Keep the filename, `aftergym` property and `## Journal` heading intact. Write personal notes below that heading.

## 中文说明

Aftergym 是 Obsidian 桌面端训练日志。每次训练对应一篇 Markdown 笔记，可以按周、月、年回顾训练天数、记录数、完成组数和公里数。

**强烈建议搭配 [openGym](https://github.com/p3cStudio/opengym) 使用。** 在健身房用手机记录重量、次数和 RIR，回到电脑后用 Aftergym 查看明细、整理手记和影像。也可以完全离线手动记录。

### 1.2.1 界面修复

训练详情与编辑共用透明标题栏，移除抽屉右侧的滚动条留白。回顾页和抽屉随滚动渐变模糊，回到顶部时恢复清晰。

### 1.2.0 新功能

在「设置 → 外观 → 界面材质」中选择液态玻璃、磨砂玻璃或经典。液态玻璃用于训练详情、菜单和横幅文字。可调节不透明度、背景模糊和边缘折射，也可以关闭动态高光。悬停时文字与卡片保持原位。

运动日历去掉了外围边框，日期格与统计卡片直接对齐。滚动条在滚动时出现，停止两秒后逐渐隐去。偏好简洁界面时，可将界面动效设为「减少动效」。

### 安装与使用

1. 使用 Obsidian 桌面版 1.5.0 或更高版本。从[同一个发布版本](https://github.com/hu2849901083-source/Aftergym/releases/latest)下载 `main.js`、`manifest.json`、`styles.css`，放入库内 `.obsidian/plugins/aftergym/`。升级时保留原有 `data.json` 和 `seed.json`。
2. 重载 Obsidian，在第三方插件中启用 Aftergym，运行「打开 Aftergym」或点击左侧活动图标。「设置 → 外观 → 语言」可选择自动、简体中文或英语，切换语言不会翻译用户内容。
3. 点击加号新建训练。点击记录打开右侧详情，悬停 RIR 查看解释。编辑后点「保存」，点击面板外部退出。周视图可拖动改期，年视图可点月份或日期查看详情。
4. 在手记中嵌入 `![[照片.jpg]]` 或 `![[视频.mp4]]`。日历优先使用照片，其次截取可播放视频的画面。JSON 备份不含媒体原件。

### 推荐的免 USB 同步

**手机 openGym → OneSync 仅上传 → 个人 OneDrive → 电脑本地文件夹 → Aftergym**

1. 在 openGym 开启[自动备份](https://github.com/p3cStudio/opengym/blob/main/docs/DATA_IMPORTS.md#backups)。完成训练后，确认安卓手机的 `Documents/openGym` 下有 `opengym-backup-YYYY-MM-DD.json`。
2. 在个人 OneDrive 中创建 `Aftergym/openGym`。使用 [OneSync](https://metactrl.com/userguide/?app=onesync) 等工具配对上述两个目录，核对第三方授权范围，选择「仅上传」，开启自动同步并手动同步一次。
3. Windows 登录同一个个人 OneDrive，建议将目标文件夹设为始终保留在此设备上。插件读取 `%OneDriveConsumer%\Aftergym\openGym`，环境变量不存在时使用 `%USERPROFILE%\OneDrive\Aftergym\openGym`。
4. 在「设置 → 同步」选择 OneDrive，点击「立即同步」核对数量。开启每 30 秒检查后，Obsidian 运行期间会自动检查电脑上的文件。手机上传和云盘下载另需时间。若记录未更新，依次核对手机备份、电脑副本和插件同步状态。

**USB 备用方案**　安装 Android 平台工具，将 adb 加入 PATH 或设置 `AFTERGYM_ADB` 指向可执行文件，重启 Obsidian。开启 USB 调试并授权一台安卓设备，在同步页选择 USB 后立即同步。插件通过 ADB 读取手机 `/sdcard/Documents/openGym/` 下最新备份。若启用自动检查，USB 模式在启动时和训练视图打开期间检查。

### 数据合并与隐私

- 单向导入已结束的训练。按训练 ID 合并，同一快照不重复导入。旧备份、重复 ID、与已有 openGym 记录完全不匹配的备份会被拦截。手机删除的记录保留在本地。
- 手机更新动作数据，本地改过的标题、日期、标签及手记会保留。动作正文冲突会进入待核对队列，建议先备份再手动核对。插件不会把修改写回手机。
- 新安装不附带私人动作字典，缺少名称的动作可能显示编号。旧版可沿用本地 `seed.json`，自定义动作优先使用备份提供的名称。
- 本地使用无需账号。可选同步会读取库外的 OneDrive 文件或通过 ADB 访问手机。插件不收集遥测数据，不直接登录微软。云盘和同步工具由你授权，完整备份可能包含个人资料，请勿公开。
- 换机请同时备份 `Aftergym/Workouts/` 与插件目录内的 `data.json`、已有的 `seed.json`。仅复制笔记无法恢复索引。请保留文件名、`aftergym` 属性和 `## Journal` 标题，将手记写在标题下方。

## Development

The shipped JavaScript and CSS are the source. No build step is required. Run `node test.cjs` with Node.js 20 or later. Tests use synthetic data. Developed with AI assistance. Independent project, unaffiliated with openGym, Microsoft or Obsidian.

[MIT License](./LICENSE)
