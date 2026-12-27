<h1 align="center">情绪黑胶 · Emotion Vinyl</h1>

<p align="center">
  把一段声音或一页文字，刻成一张黑胶唱片海报。<br>
  Turn a sound or a page of writing into a vinyl record poster.
</p>

<p align="center">
  <a href="https://yixuanchen06.github.io/emotion-vinyl/"><img src="https://img.shields.io/badge/Live_Demo-Play-FFB347?style=flat" alt="在线演示 · Live demo"></a>
  <a href="https://github.com/YixuanChen06/emotion-vinyl/actions/workflows/deploy.yml"><img src="https://github.com/YixuanChen06/emotion-vinyl/actions/workflows/deploy.yml/badge.svg?branch=main" alt="部署状态 · GitHub Pages deployment"></a>
  <a href="./LICENSE"><img src="https://img.shields.io/badge/License-MIT-22D3EE?style=flat" alt="MIT 许可证 · MIT License"></a>
</p>

<p align="center">
  <a href="#中文">简体中文</a>　·　<a href="#english">English</a>　·　<a href="#开发--development">开发 / Development</a>
</p>

<p align="center">
  <a href="https://yixuanchen06.github.io/emotion-vinyl/"><img src="./emotion-vinyl.gif" width="680" alt="暮色潮汐 · 10 秒旋转演示 / Twilight Tide · 10-second vinyl loop"></a>
</p>

<details>
<summary>查看完整界面截图 · View the full interface</summary>

![情绪黑胶操作界面 / Emotion Vinyl workspace](./preview.png)

</details>

## 中文

[打开在线演示 ↗](https://yixuanchen06.github.io/emotion-vinyl/)，按空格播放《暮色潮汐》。这段 24 秒的鼓点、和弦与铃音由浏览器即时合成。沿着唱片从内向外移动鼠标，就能看到每圈对应的时间、能量和明亮度。

### 刻录你的第一张唱片

| 步骤 | 操作 |
| --- | --- |
| **01　选择素材** | 在「音频刻录」拖入 MP3、WAV、M4A 或 OGG，或切到「文本刻录」粘贴中英文段落。也可以试试内置示例。 |
| **02　探索刻纹** | 拖动底部波形跳转进度，开启唱针查看播放位置。文本模式会用 24 秒静默扫过全文，悬停可读原句和情绪分值。 |
| **03　设计唱片** | 从黑胶曜石、纸本画廊、青绿水墨、午夜极光中选一套配色。试试同心年轮、连续螺旋或声波绽放，再调整密度、振幅、标题、作者和编号。 |
| **04　导出 PNG** | 选择 **2400 × 3000** 竖版海报或 **2400 × 2400** 方形封面。导出时会按目标尺寸重绘，省去唱针和播放控件。 |

**隐私与兼容性**　音频和文字只在浏览器内存中处理，无需 API 密钥，也不会上传或自动保存。刷新前请先导出。音频格式支持取决于浏览器和系统，长音频完整解码需要更多内存。

<details>
<summary><strong>刻纹背后的数据与公式</strong></summary>

声音和文字共用 220 个切片，按时间或句序由内向外排列。密度滑杆控制绘制时的采样圈数（90–290），原始指纹保持不变。能量控制线宽和亮度，极性决定颜色，瞬态影响径向短刺。螺旋半径随转角线性增长，声波模式把能量映射到极坐标起伏。画布按设备像素比缩放，缓存刻纹，再叠加高光和标签。

**音频**　Web Audio 解码后综合首尾声道的平方幅度。下式中 `clamp` 把结果限制在 0 到 1。

- 分片能量为分片 RMS 除以全曲最大分片 RMS。摘要中的峰值取全曲最大瞬时合成幅度。
- 明亮度近似为 `clamp(差分 RMS / 原始 RMS × 采样率 / 4230)`。音频极性为 `1 − 2 × 明亮度`，用冷暖色表示频率分布。
- 瞬态为 `clamp(1.6 × 归一化能量增量 + 0.3 × 片内峰值)`。在 10 毫秒窗口中计算能量上升量，通过自相关寻找 33–100 个窗口内最强的周期来估计 BPM。弱节奏和倍频可能导致偏差。

**文本**　输入停止约 180 毫秒后，按中英文标点和换行切句，再用 `Intl.Segmenter` 分词。

- 正负词分别加减一分，邻近否定词翻转符号。情绪极性为 `tanh(0.8 × 得分)`。词典难以识别反讽和复杂语境。
- 感叹、疑问、破折号、转折和激昂词每次增加 0.45 张力，上限为 1。能量为 `clamp(0.56 × 句长 / 平均句长 + 0.27 × 张力)`。
- 短文在相邻句间插值句长，长文等距采样。摘要按全文计算，词汇密度 TTR 为不同词数除以总词数。

</details>

## English

[Open the live demo ↗](https://yixuanchen06.github.io/emotion-vinyl/) and press **Space** to play *Twilight Tide*. Your browser synthesizes 24 seconds of soft drums, chords and bells. Move from the center of the record toward the rim to read each groove’s timestamp, energy and brightness.

### Make your first record

The interface is in Simplified Chinese. The labels below match the controls on screen.

| Step | What to do |
| --- | --- |
| **01　Choose a source** | Drop an MP3, WAV, M4A or OGG into **音频刻录** (Audio), or switch to **文本刻录** (Text) and paste Chinese or English prose. Both modes include samples. |
| **02　Explore the grooves** | Drag the waveform to seek. Toggle **唱针** (Tonearm) to follow playback. In text mode, a silent 24-second sweep traces the passage. Hover to read a sentence and its sentiment score. |
| **03　Design the record** | Choose Obsidian, Paper Gallery, Jade Ink or Midnight Aurora. Try concentric rings, a continuous spiral or radial waves. Adjust density and amplitude, then edit the title, artist and catalog number. |
| **04　Export a PNG** | Select **导出海报 PNG** for a **2400 × 3000** poster or a **2400 × 2400** square cover. A separate canvas redraws the artwork at full resolution without the tonearm or controls. |

**Privacy and compatibility**　Your browser processes audio and text in memory. There are no uploads, API keys or automatic saves. Export before refreshing. Codec support varies by browser and operating system. Longer tracks require more memory to decode.

<details>
<summary><strong>How the data shapes the grooves</strong></summary>

Both modes produce 220 slices in chronological or sentence order, starting at the center. Density resamples the artwork into 90–290 turns while preserving the fingerprint. Energy controls line width and brightness, polarity selects color, and transients shape radial spikes. Spiral radius grows linearly with angle. Radial waves use energy to vary the contour. The canvas scales with device pixel ratio and layers highlights and a label over cached grooves.

**Audio**　Web Audio decodes the track. The analyzer averages squared amplitudes across the first and last channels. Here, `clamp` limits a value to the range 0–1.

- Slice energy is its RMS divided by the highest slice RMS. The peak statistic uses the largest instantaneous combined amplitude.
- Brightness is approximately `clamp(first-difference RMS / signal RMS × sample rate / 4230)`. Audio polarity is `1 − 2 × brightness`, a warm-to-cool representation of spectral balance.
- Transient strength is `clamp(1.6 × change in normalized energy + 0.3 × slice peak)`. The BPM estimate uses autocorrelation of energy increases in 10 ms windows, searching lags of 33–100 windows. Weak pulses and harmonics can skew the estimate.

**Text**　About 180 ms after typing stops, the analyzer splits sentences at Chinese or English punctuation and line breaks, then tokenizes with `Intl.Segmenter`.

- Positive and negative words add or subtract one point. Nearby negation reverses the sign. Polarity is `tanh(0.8 × score)`. A small lexicon can miss irony and context.
- Exclamations, questions, dashes, contrasts and emphatic words each add 0.45 to tension, capped at 1. Energy is `clamp(0.56 × sentence length / mean length + 0.27 × tension)`.
- Short passages interpolate sentence lengths. Longer passages use evenly spaced samples. Statistics cover the entire text. The type-token ratio (TTR) divides unique words by total words.

</details>

## 开发 / Development

**React · TypeScript · Vite · Tailwind CSS · Canvas 2D · Web Audio**

使用 Node.js 22.12 或更新的 22.x 版本。在项目根目录运行以下命令，打开终端显示的本地地址。  
Use Node.js 22.x (22.12 or later). Run these commands in the project root and open the local URL printed in the terminal.

```sh
npm ci
npm run dev
```

### 构建与预览 / Build and preview

```sh
npx tsc --noEmit && npm run build
npm run preview
```

### 部署 / GitHub Pages

在 **Settings → Pages → Build and deployment** 中将来源设为 **GitHub Actions**。推送到 `main` 或手动运行[部署情绪黑胶](./.github/workflows/deploy.yml)。工作流用锁定依赖完成类型检查与构建，随后发布 `dist`。Vite 的相对路径支持仓库子目录。

Under **Settings → Pages → Build and deployment**, choose **GitHub Actions** as the source. Push to `main` or run the [deployment workflow](./.github/workflows/deploy.yml) manually. It installs locked dependencies, checks types, builds the app and publishes `dist`. Vite uses relative paths so the site works under a repository subpath.

---

<p align="center"><a href="./LICENSE">MIT 许可证 · MIT License</a>　·　<a href="https://yixuanchen06.github.io/emotion-vinyl/">在线演示 · Live demo ↗</a></p>
