# GemTable 双人牌桌

在 Windows x64 上运行 [双人牌桌.exe](outputs/双人牌桌.exe)。需要 Microsoft Edge WebView2 Runtime，启动后自动全屏，Esc 返回窗口。左、右玩家共用鼠标，预留牌公开。退出时对局结束。

![实机画面](outputs/牌桌预览.png)

## 音乐
顶部可以选曲、播放、暂停、切换下一首、切换单曲与列表循环、调整音量。四段录音均可离线播放。设置保存在本机的 %LOCALAPPDATA%\GemTable\music.txt。

曲目来自 Kimiko Ishizaka 演奏的 [Open Goldberg Variations](https://commons.wikimedia.org/wiki/Category:Open_Goldberg_Variations)，巴赫 BWV 988，咏叹调及第 7、13、19 变奏。[逐曲来源与 CC0 声明](src/desktop/MUSIC.txt)。

## 构建与测试
在 Windows x64、.NET Framework 4.8、PowerShell 7 环境中进入 src 目录，运行 ./build.ps1。然后运行 ../outputs/双人牌桌.exe --test。检查 %LOCALAPPDATA%\GemTable 中的 check.txt 和 check.png。测试以静音模式运行，验证播放进度、切歌、暂停、循环、回合切换与窗口切换。

使用 [Srivar-Burla/splendor](https://github.com/Srivar-Burla/splendor) 的 MIT 代码，附原许可。项目为非官方同屏桌面适配，插画为原创生成素材。内含 Python 3.13.12 嵌入版、WebView2 SDK 1.0.2903.40 及其许可。桌面端仅监听本机随机端口，首次启动解包到 %LOCALAPPDATA%\GemTable。
