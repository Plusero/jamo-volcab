# Dutch Vocab 荷兰语背单词

[English](README.md) · **简体中文**

用中文或英文学习荷兰语的背单词网页：先回忆、再揭晓、按记忆情况评分，FSRS 自动安排复习。学习记录只保存在你自己的浏览器里，没有账号，也没有服务器。

首次使用时，应用会根据浏览器偏好选择中文或英文。你可以用荷兰语或当前界面语言查词，查看对应的释义和例句译文。在「设置 → 语言 / Language」切换语言，学习进度和备注都会保留。

- [打开 Dutch Vocab](https://plusero.github.io/jamo-volcab/)
- 词库：覆盖 NT2Lex 的 A1–C1 完整参考清单；中英文释义、例句和译文仍需审校，当前数量及审校状态见 [docs/PROGRESS.md](docs/PROGRESS.md)
- [来源与致谢](#credits) · 应用内见「设置 → 关于」。

---

## 日常使用

### 学习

1. 打开「今日」，可以看到待复习数、今天还能学的新词数，以及今天已复习了多少。
2. 点「开始学习」。先看荷兰语，**在心里回忆意思**，然后点「显示答案」。
3. 按实际情况评分：

| 按钮 | 什么时候选 |
|---|---|
| 忘记 | 揭晓前没想起来。**揭晓后才觉得眼熟，也选这个** |
| 模糊 | 想起来了，但很吃力 |
| 认识 | 正常想起来了 |
| 轻松 | 一下就想起来（默认隐藏，在「设置」里开启） |

4. 评了「忘记」的卡很快会再出现：新词约 1 分钟后，已经学会的词最长 1 天后。其中当天稍后到期的，会计入「今日」页上的「稍后还有 X 张」。

其他操作：

- **已掌握**：只在新词上显示。这个词以后不再出现，也不占当天的新词额度。想重新学时，在「词库」里打开它，点「放回新词」。
- **撤销**：撤回上一次评分或上一次「已掌握」。
- **跳过**：这一轮先不看这张卡，不影响它的复习安排。
- **暂停**：这张卡以后不再出现。可以在词条详情里恢复。
- **详情**：查看这个词的全部词义、词形、例句，也可以写备注、加收藏。

电脑上的快捷键：`空格` 显示答案，`1` `2` `3`（`4`）评分。

学习卡片、词库列表和词条详情会显示「教材词频排名」：将 NT2Lex 全部原始词条按 `SFI@TOTAL` 从高到低排列后的名次，数字越小，教材中越常见。相同分数按原始行顺序排列；合并词条取最高名次。未匹配到的显示「暂无」。计算规则见 [内容来源](docs/CONTENT_SOURCES.md#教材词频排名)。

CEFR 等级使用 NT2Lex 中首次出现的等级，在学习卡片的词性旁、词库列表和详情页标题下直接显示。若该等级的 F、D 证据未通过复核，会标记「待复核」或「证据不足」；建议等级不会自动采用。可在详情页展开「CEFR 分级依据」查看原始数据。默认的 F ≥ 2、D > 0 是工程启发式阈值，并非官方验证标准；配置与计算规则见 [内容来源](docs/CONTENT_SOURCES.md#cefr-首次出现与可靠性复核)。

### 选择起始等级

第一次学习前可以在「今日」页选择，之后随时可以在「设置 → 学习」里修改。起始等级只决定出现哪些新词，已经在学的词照常复习。

| 等级 | 新词范围 |
|---|---|
| A0 | 全部词，最常用的在前 |
| A1 | 先学 A1 的词，再逐级往上；跳过 de、zijn、en 等约 200 个最常用的词 |
| A2、B1、B2、C1 | 先学该等级的词，再逐级往上；跳过更低等级的词 |

**CEFR 等级标签决定你会学到哪些词，词频只决定同一等级内的先后顺序。** 两者都来自 NT2Lex，但互相独立：

| | 含义 | 在这里的作用 |
|---|---|---|
| CEFR 等级标签 | 教材中出现过这个词的最低等级 | 决定出现哪些新词 |
| 词频 | 这个词在教材中出现得有多频繁 | 同一等级内，常用的词排在前面 |

两者不一定一致。例如 de koning 的词频排第 140 名，但它没有在 A1 教材中出现过，所以标签是 A2。如果从 B1 开始，它就不会作为新词出现。

- **选项里的词频范围**：显示教材词频排名，1 为最常用。A1 起取该等级中间一半的词，所以各等级会有重叠。它只说明这些词大概有多常用，不决定你会学到哪些词。
- **A0 和 A1**：NT2Lex 没有 A0，所以只有这里用词频来决定学哪些词。A1 会跳过标签为 A1、且词频排名在前 200 的词；A0 包含这些词，选项里显示的就是它们的排名范围。
- **标签不一定准**：约 59% 的词条标有「证据不足」，所以有些词会比所选等级简单或难。太简单的点「已掌握」，太难的可以「跳过」或「暂停」。

具体规则见 [内容来源](docs/CONTENT_SOURCES.md#起始等级与新词顺序)。

### 每天学多少

在「设置 → 学习」里调整，默认每日目标 60 张、新词上限 20 个。新词数会随复习量自动减少：复习越多，新词越少。当天第一次打开时额度就定下来了，之后刷新页面不会变。学习日按设置中的时区在凌晨 4 点切换。

### 查词和发音

揭晓答案后、以及词条详情页里都有查词按钮：

- **Google 翻译**：查这个词，或者翻译例句。
- **DeepL 翻译**：选择「DeepL 单词」或「DeepL 例句」，打开带有原文的翻译页面，目标语言跟随界面设置。
- **问 ChatGPT / Claude**：点击图标，通过带有提问的链接打开聊天页面，自动带入当前词条和荷兰语例句。
- **问 Gemini / 千问 / 豆包**（千问和豆包仅在中文界面显示）：点击图标会复制包含当前词条和例句的提问并打开对应网页，需在输入框中手动粘贴；按钮会明确标注「需粘贴」。
- **Van Dale（需登录）**：Van Dale 的免费在线词典已经停止服务，这个按钮打开的是需要订阅的 Van Dale Online。进入后输入词条搜索。
- **Verbix（仅动词）**：打开当前荷兰语动词的变位页面。
- **🔊 发音**：在「设置 → 发音」选择 Google 在线发音或设备语音，单词和例句共用该选择。默认使用设备语音，可选择本机的荷兰语声音；iPhone 开启静音模式时设备语音不会发声。在线发音在点击时将当前荷兰语文本发送给 Google 合成并直接播放，无需预先生成音频，也不受 iPhone 静音模式影响；它需要联网，使用的 Google 翻译兼容接口可能限流或失效。两种方式都支持正常和慢速，选择会随备份保存。

---

## 备份与恢复（重要）

学习记录只存在当前浏览器里。清除浏览器数据、换手机、换浏览器都会让记录消失。**请定期导出备份**；超过 7 天没导出，「今日」页会提醒你。

### 导出

「设置 → 数据 → 导出备份」。

- iPhone：会弹出分享菜单，选「存储到文件」，保存到 iCloud Drive 或本机。
- 电脑：直接下载一个 `dutch-vocab-backup-时间.json` 文件。

备份文件只包含你的学习记录（进度、复习历史、备注、设置），不包含词库，所以很小。

### 导入

「设置 → 数据 → 导入备份」，选择备份文件。确认框里会显示备份时间和卡片数量。

> ⚠️ 导入会**覆盖本机现有的全部学习数据**，不会合并。如果本机也有新进度，请先导出一份。

如果文件损坏或格式不对，导入会直接报错，本机原有的数据不受影响。

### 换设备

同一时间只在一台设备上学习。要换设备时：

1. 在旧设备上导出备份。
2. 在新设备上打开网站，导入这份备份。
3. 之后就在新设备上学。

两台设备各自学过之后再导入，后导入的会覆盖先学的，**不会合并**。

---

## 在 iPhone 上使用

1. 用 Safari 打开 [Dutch Vocab](https://plusero.github.io/jamo-volcab/)。
2. 点分享按钮 → 「添加到主屏幕」。
3. 以后从主屏幕图标打开，体验接近原生 App，断网也能学习。

注意：**Safari 标签页和主屏幕图标里的数据可能是分开的。** 如果你先在 Safari 里学过，再添加到主屏幕，请在 Safari 里导出备份，然后在主屏幕版里导入。

**使用默认的设备语音时，请关闭 iPhone 的静音模式才能听到发音。** 在线发音不受静音模式影响。

## 更新应用

部署新版本后，应用底部会出现「有新版本」提示。点「更新」会立即刷新；点「稍后」，下次打开时再更新。更新不会影响学习记录。

## 出错了怎么办

| 情况 | 处理 |
|---|---|
| 出现「出错了」页面 | 先点「导出备份」保存一份，再点「刷新」。大多数问题刷新后就好了。如果反复出现，记下错误信息。 |
| 学习记录不见了 | 浏览器数据可能被清除了，或者你打开的是另一个浏览器、另一种模式（例如无痕模式、主屏幕版）。用最近的备份导入恢复。 |
| 无痕或隐私模式 | 关掉页面后记录可能不会保留，请用正常模式学习。 |
| 发音无声或失败 | 在「设置 → 发音」试听两种方式。在线方式检查网络及错误提示；设备语音需有可用的荷兰语声音。iPhone 上设备语音无声时，先关闭静音模式（侧边开关或操作按钮），或改用在线发音。 |

---

## 部署（维护者）

网站托管在 GitHub Pages，由 [.github/workflows/deploy.yml](.github/workflows/deploy.yml) 自动构建和发布。

**第一次部署**

1. 在 GitHub 仓库里打开 Settings → Pages，把 Source 设为 **GitHub Actions**。
2. 把代码推送到 `main` 分支。
3. 在 Actions 页面等 workflow 跑完。它会依次做类型检查、lint、测试和词库校验，再构建并发布。
4. 网址是 `https://<owner>.github.io/<仓库名>/`。

**之后**：每次推送到 `main` 都会自动发布。PR 只跑检查，不发布。

站点的子路径来自仓库名（workflow 里的 `BASE_PATH`）。如果使用自定义域名或 `<owner>.github.io` 根站点，把 `BASE_PATH` 改成 `/`。

> GitHub Pages 的站点是公开的，任何人都能打开。但每个人的学习记录只存在各自的浏览器里，别人看不到你的记录。

## 本地开发（维护者）

需要 Node.js 24。

```bash
npm ci                    # 安装依赖
npm run content:build     # 生成 vocab.json 和 vocab-en.json（第一次运行前必须执行）
npm run dev               # 开发服务器 → http://localhost:5173/dutch-vocab/

npm run typecheck         # 类型检查
npm run lint
npm test                  # 单元测试
npm run test:integration  # 集成测试（学习流程、备份）
npx playwright install chromium     # 第一次运行 E2E 前执行
npx playwright test --project=desktop-chrome   # E2E：学习 → 刷新 → 导出 → 导入
```

代码约定见 [实施计划](docs/Dutch_Vocabulary_App_Implementation_Plan.md) 第 1–2 节，要点是「let it crash」：只在导入文件、构建词库这两个边界做校验，不写防御性的 try/catch，所有错误统一交给顶层错误页处理。

## 词库维护（维护者）

词库源文件在 `content/curated/*.json`，构建时合并成 `public/vocabulary/vocab.json`。英文释义在 `content/translations/en/*.json`（与 curated 同名，按 sense ID 索引），构建成 `public/vocabulary/vocab-en.json`，应用仅在选择英文时解析英文词库。离线缓存包含两份文件。

### 继续编写下一批

```bash
npm run content:batches -- 6000   # 按词频取前 6000 项，把还没做的写成 content/work/batch-NNN.json
```

按[编写指南](content/work/GUIDE.md)处理每个批次，也可以交给 AI 助手。每批产出两个文件。

- `content/curated/batch-NNN.json` 保存词条和词义。
- `content/coverage/ledger/batch-NNN.jsonl` 为每个参考项记录一行，标为 `included` 或 `excluded`，并写明排除理由。

新增或修改词义后，要同时更新 `content/translations/en/` 里对应的英文。填写 `gloss`（释义）、`examples`（与荷兰语例句一一对应的英文译文）和 `collocations`（有搭配时，保留荷兰语部分，后面换成英文）。缺少英文、条数不一致或残留中文时，`content:validate` 和 `content:build` 都会报错。

```bash
npm run content:validate          # 结构和必需字段检查
npm run content:coverage          # 生成 content/coverage/coverage-report.md 和 missing-items.csv
npm run content:coverage -- --all --strict # A1–C1 全量覆盖与账本检查
npm run content:build             # 生成 vocab.json 和 vocab-en.json（新词顺序按词频自动排序）
```

### 人工审核与修改

- 审核过的词义，把 `review` 从 `"draft"` 改成 `"reviewed"`。`review` 只记录中文的审校状态；英文释义与例句译文由 AI 根据荷兰语词条和例句生成，同样是未经人工审校的草稿。
- 可以随时修改释义、例句和词形，学习进度不受影响。
- **不要改 `id`**，也**不要删除已发布的词义**。学习记录是按词义 ID 关联的。不想要的词义，加上 `"retired": true`。
- 要在参考清单之外加词，放在 `content/curated/extra.json` 里，不计入覆盖率。

<a id="credits"></a>

## 来源与致谢

**词表与分级**　感谢 Anaïs Tack、Thomas François、Piet Desmet 和 Cédrick Fairon 提供 [NT2Lex](https://cental.uclouvain.be/cefrlex/nt2lex/download/)（[2018 年论文](https://doi.org/10.18653/v1/W18-0514)）。本项目规范化、合并和筛选了 CGN v01 词条，计算教材词频排名和 CEFR 等级。原始数据及这些改编数据均按 [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/) 共享，须署名、限非商业用途、相同方式共享。

**释义与例句**　项目使用 OpenAI 的 GPT-6 Luna 扩编中文词卡和荷兰语例句，并借助 AI 从荷兰语编写英文释义和译文。这些草稿仍需人工审校。查词按钮链接的第三方服务只在用户选择时打开。

**复习与发音**　感谢 Jarrett Ye 和 [Open Spaced Repetition](https://github.com/open-spaced-repetition) 社区开发 [FSRS](https://github.com/open-spaced-repetition/free-spaced-repetition-scheduler)。本项目使用 [ts-fsrs](https://github.com/open-spaced-repetition/ts-fsrs) 调度复习。设备发音使用浏览器的 Web Speech API，在线发音使用 [Google 翻译](https://translate.google.com/)。

**软件与图标**　应用使用 React、React Router、Dexie、Zod、TypeScript、Vite、vite-plugin-pwa 和 Workbox。应用图标由 Pillow 绘制。品牌图标来源见[第三方声明](public/third-party-licenses.txt)，包括 Simple Icons、LobeHub 和豆包官方头像。生产构建会将打包依赖的许可证写入 `dependency-licenses.txt`。

两版 NT2Lex 的完整引用、处理规则与许可范围见[内容来源](docs/CONTENT_SOURCES.md)。原始 TSV 不放进仓库，运行 `npm run content:fetch` 可下载并校验哈希。完整参考清单见 `content/manifests/reference-set-all-v1.json`，原 B1 清单继续保留。每个参考项的收录词义或排除原因均记录在覆盖账本中。

## 目录

```text
src/domain/        纯 TS：类型、学习日、调度（ts-fsrs）、每日计划
src/application/   学习、备份、词库、备注、设置
src/data/db.ts     IndexedDB（Dexie）：cards、reviewLogs、dayPlans、notes、settings
src/features/      各页面
src/i18n/          界面文案（中文、英文）
src/platform/      查词链接、语音、文件分享
content/           词库源文件、英文释义、参考清单、覆盖账本
scripts/           词库脚本（fetch / normalize / batches / validate / coverage / build）
tests/             unit、integration、e2e
docs/              实施计划、进度、内容来源
```
