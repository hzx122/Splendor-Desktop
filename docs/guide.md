# 同屏牌桌使用说明

![双人开局](screenshots/2.png)

## 牌桌操作

- 每人每回合只进行一项主要动作。拿宝石后会换手，下次轮到你才能购买。点击宝石池可拿宝石，点击公共牌可购买或预留。牌堆支持盲抽预留。
- 三色可拿时必须选三种不同颜色。库存不足三色时可拿一或两色。同色拿两枚要求该色至少剩四枚。黄金不能直接拿取。
- 预留最多三张，尚有黄金时领一枚。总数超过十枚时自选退还，允许退还刚拿的。确认退还前可取消整次拿取。
- 预留牌默认盖住。点击查看后可购买或盖回，换手会自动盖回。共用屏幕时请其他人暂时移开视线。
- 购买时先计算永久折扣，自动用黄金补差额，有多余黄金可指定替换。满足多位贵族的条件时选一位。
- 达到 15 分后打完当前轮，同分比较已购卡数，较少者获胜，再平则共享胜利。规则依据为 [2024 基础版说明书](https://cdn.svc.asmodee.net/production-asmodeeca/uploads/2022/01/SCSPL01EN_SPLENDOR_RULES_LIGHT.pdf)。
- 多人局左侧点击玩家名展开详情，右侧是当前玩家。提示、音效、动效独立开关。音效预先解码，动画不拦截点击。
- 顶部可选曲、暂停、切歌、切换循环方式和调整音量。曲目来自 Kimiko Ishizaka 演奏的 [Open Goldberg Variations](https://commons.wikimedia.org/wiki/Category:Open_Goldberg_Variations)。[逐曲来源与 CC0 声明](../src/desktop/MUSIC.txt)。

## 构建与测试

在 Windows x64、.NET Framework 4.8、PowerShell 7 环境中进入 src 目录，运行 ./build.ps1。使用 ./desktop/runtime/python.exe -B -X utf8 verify.py 检查规则。设置环境变量 GEM_TEST_N 为 2、3 或 4，然后运行 ../outputs/璀璨宝石桌面版.exe --test。检查 %LOCALAPPDATA%\GemTable 中的 check.txt 和 check.png。测试静音运行。

使用 [Srivar-Burla/splendor](https://github.com/Srivar-Burla/splendor) 的 MIT 代码，附原许可。项目为非官方桌面适配，插画和音效为生成素材。内含 Python 3.13.12 嵌入版、WebView2 SDK 1.0.2903.40 及其许可。桌面端仅监听本机随机端口，首次启动解包到 %LOCALAPPDATA%\GemTable。
盘面价格说明：当前玩家由金色回合条和绿色「行动中」标记。卡牌「原价」是基础费用，「应付」是扣除已购卡折扣的费用。差额已计手中宝石和黄金。预留牌盖住时只提示差额，点击查看两行价格。
旁白使用本机 [Qwen3-TTS 0.6B CustomVoice](https://huggingface.co/Qwen/Qwen3-TTS-12Hz-0.6B-CustomVoice) 的 Uncle_Fu 预设音色，使用 [Q8 GGUF](https://huggingface.co/delebash/Qwen3-TTS-12Hz-0.6B-CustomVoice-GGUF) 和 audio.cpp v0.9.0 在本机生成 171 条录音，无需 API Key。牌桌提示栏可以选择关闭、精简或完整，旁白音量独立保存。默认精简模式，每次行动只说一句，结算时优先播报结果。保留已保存的偏好。完整模式下，点选时播报选色、购牌差额、黄金抵扣及退还进度。确认后按顺序播报行动、奖励和胜负，盲抽不透露牌面。快速操作会跳过过时的提示。
