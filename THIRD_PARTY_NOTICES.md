# 第三方组件与修改说明

拾音 1.0，Copyright © 2026 zms。项目整体按 [GNU AGPL v3](LICENSE) 发布。以下组件保留各自的版权、许可和署名。

## Folia Android

拾音使用了 [whycfawa/folia-android](https://github.com/whycfawa/folia-android/tree/384a217d62ffe736b513978547838f441247e83d/src/nativeBridge) 的部分平台接口代码。该项目源自 [chthollyphile/folia-major](https://github.com/chthollyphile/folia-major)。拾音由独立开发者维护，未代表上游项目或音乐平台。

- **上游提交**　`384a217d62ffe736b513978547838f441247e83d`
- **原始许可和说明**　[GNU AGPL v3](accounts/vendor/folia-android/LICENSE) · [上游第三方说明](accounts/vendor/folia-android/THIRD-PARTY-NOTICES.md)
- **构建输入**　[原始接口与依赖](accounts/vendor/folia-android/src/nativeBridge/) · [适配入口](accounts/platforms.mjs) · [构建脚本](accounts/bundle.cjs)
- **安装包内说明**　[账号模块署名](accounts/NOTICE.txt)和许可证分别位于 `assets/account-NOTICE.txt`、`assets/account-AGPL-3.0.txt`。

### 拾音的改动

**2026-12-27 · zms**　选取扫码登录、账号资料、歌单与歌曲读取，以及按当前账号权限请求播放地址的相关功能。通过独立 WebView、Android 网络桥接和本机会话存储适配播放器。调整 QQ 音乐登录进度和长数字账号 ID 的处理，补充歌单封面，移除外部二维码生成回退和诊断记录。适配规则见 [QQ 音乐登录](accounts/qq-adapter.cjs)和[平台播放](accounts/playback-adapter.cjs)。

**2026-12-31 · zms**　发布拾音 1.0 源码，去除内置音源脚本，加入首次使用声明和手动导入入口。将生成账号模块所需的上游文件、依赖与构建脚本纳入同一目录。保留上游模块类型设置，将其项目清单精简为本地构建所需的字段。构建时只打包入口引用的代码，原始输入目录不会整体写入 APK。

上游特别致谢 [MakcRe/KuGouMusicApi](https://github.com/MakcRe/KuGouMusicApi)、[yakult-green-tea/qq-music-api](https://github.com/yakult-green-tea/qq-music-api) 和 [NeteaseCloudMusicApiEnhanced/api-enhanced](https://github.com/NeteaseCloudMusicApiEnhanced/api-enhanced)。上游说明中列出的完整应用依赖与拾音实际使用的子集有所不同。

## 其他分发组件

| 组件 | 用途与对应源码 | 许可及版权声明 |
| --- | --- | --- |
| [Lucide](https://github.com/lucide-icons/lucide) / Feather | [界面图标的矢量数据](ui/assets/icons.json) | [ISC 与部分图标适用的 MIT](ui/assets/Lucide-LICENSE.txt) |
| [qrcode](https://github.com/soldair/node-qrcode) 1.5.4 | [二维码核心模块](accounts/vendor/qrcode/lib/core/) | [MIT](accounts/qrcode-LICENSE.txt) |
| [dijkstrajs](https://github.com/tcort/dijkstrajs) 1.0.3 | [二维码分段所需的最短路径实现](accounts/vendor/dijkstrajs/dijkstra.js) | [MIT](accounts/dijkstra-LICENSE.txt) |
| [crypto-es](https://github.com/entronad/crypto-es) / CryptoJS | [Folia 上游随附的模块](accounts/vendor/folia-android/src/nativeBridge/vendor/crypto-es.mjs) | [MIT 及原作者署名](accounts/crypto-LICENSE.txt) |

qrcode 和 dijkstrajs 的源码取自对应版本的 npm 包。APK 保留 `assets/Lucide-LICENSE.txt`、`assets/account-qrcode-LICENSE.txt`、`assets/account-dijkstra-LICENSE.txt` 和 `assets/account-crypto-LICENSE.txt`。esbuild 是可选的账号模块构建工具，Playwright 是开发用界面检查工具，两者均不随应用安装。

## 内容和数据

项目的开源许可仅涉及相应代码及资源。音乐、录音、歌词、封面、商标、平台服务以及用户自行导入的脚本和文件，分别受其权利人授权及适用条款约束。演示截图使用本地模拟数据。
