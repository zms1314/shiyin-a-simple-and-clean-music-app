# 从源码构建拾音

拾音 1.0 的 Android 包名为 `com.shiyin.player.imported`，版本码为 `79`，最低支持 Android 8.0（API 26），目标 API 为 36。仓库使用 PowerShell 直接调用 Android SDK 工具，普通打包不需要 Gradle、第三方音源或平台账号。

## 准备环境

在 Windows 上安装以下工具。

| 工具 | 配置 |
| --- | --- |
| PowerShell | 推荐 PowerShell 7，在仓库根目录打开终端。 |
| JDK 17 | 让 `JAVA_HOME` 指向 JDK 根目录，或者将包含 `javac.exe` 的目录加入 PATH。 |
| Node.js | 推荐 Node.js 22 或 24，确认终端能执行 `node --version`。 |
| Android SDK | 在 SDK Manager 中安装 Android SDK Platform 36 和 Android SDK Build-Tools 36.0.0。 |

构建脚本优先读取 `-SdkRoot`，然后读取 `ANDROID_HOME` 或 `ANDROID_SDK_ROOT`。也可以使用 Windows 下 Android Studio 的默认 SDK 目录。

## 生成本机安装包

```powershell
.\build.ps1
```

如果 SDK 安装在其他位置，请显式指定根目录。例如使用默认 Android Studio 目录时可以这样运行。

```powershell
.\build.ps1 -SdkRoot "$env:LOCALAPPDATA\Android\Sdk"
```

输出文件为 `build/Shiyin-1.0-local.apk`。脚本从 [AndroidManifest.xml](../AndroidManifest.xml) 读取版本号，每次构建使用独立的中间目录。可通过 `-OutputDir` 改变输出位置。

第一次本机构建会在仓库之外的 `%LOCALAPPDATA%\ShiYinBuild\local-signing` 生成本机密钥和受当前 Windows 用户保护的密码文件。请勿公开这个目录。不同密钥签名的同包名 APK 不能直接互相覆盖，切换安装来源前请先备份本地数据。

### 构建流程

1. [prepare.cjs](../prepare.cjs) 将播放器页面、脚本、图标和许可文件打包成 WebView 资源，并检查脚本语法。
2. [build.ps1](../build.ps1) 限定打包资源，调用 AAPT2 编译资源，使用 JDK 与 D8 生成应用代码，再运行 zipalign。
3. 默认使用本机签名，并检查签名和对齐。要在单独的环境中签名，可以输出未签名文件。

```powershell
.\build.ps1 -Unsigned
```

结果为 `build/Shiyin-1.0-unsigned.apk`，签名后才能安装。公开发布请使用自己妥善保管的发行密钥，保持后续版本签名一致。签名方式见 [Android 官方 apksigner 文档](https://developer.android.com/tools/apksigner)。

## 重新生成账号模块（可选）

日常打包直接读取 [folia-accounts.js](../accounts/folia-accounts.js)。修改账号适配或上游接口代码后才需要重新生成。构建用到的 Folia Android、qrcode 和 dijkstrajs 源码已放在 [accounts/vendor](../accounts/vendor/) 下。

在项目根目录用 pnpm 安装锁定的构建依赖，然后比对生成结果。下列命令在内存中生成代码并与仓库文件比较，不会覆盖现有文件。

```powershell
Push-Location accounts
try {
    pnpm install --frozen-lockfile
    node bundle.cjs --check
} finally {
    Pop-Location
}
```

要写回更新后的模块，在项目根目录运行 `node accounts/bundle.cjs`。先检查差异和[第三方许可](../THIRD_PARTY_NOTICES.md)，再重新打包。无需额外克隆 Folia 仓库。

## 可选的界面用例

[tests](../tests/) 中的用例通过 Playwright 和 Chromium 加载打包页面，使用模拟数据。运行需要在本机另行安装 `playwright-core` 及配套 Chromium。可在根目录运行以下命令，依赖目录不会提交到 Git。

```powershell
npm install --no-save --package-lock=false playwright-core
.\node_modules\.bin\playwright-core.cmd install chromium
node tests/import-only.cjs
node tests/lists.cjs
node tests/accounts.cjs
node tests/lyric-motion.cjs
node tests/colors.cjs
node tests/tablet.cjs
```

账号用例会一并加载 `qq-login.cjs`。这些用例不能代替真机上的系统文件选择、蓝牙、后台播放和真实平台授权验证。

## 发布源码和 APK

- 在发布前检查版本号、版本码、第三方许可及对应源码。将准备发布的源码固定到同一版标签，例如 `v1.0`。
- 通过网络提供 APK 时，在同一个发布页面免费提供生成该 APK 的完整对应源码或明确的源码下载入口。请包含构建脚本、修改记录和第三方声明。参见 [GNU AGPL v3 第 5、6 节](../LICENSE)。
- 只提交公开源码和必要文档。不要提交私钥、签名密码、个人配置、设备截图、真实账号会话、日志、私人歌单或用户导入的脚本。
- 发布前确认 Git 的提交姓名和邮箱。需要隐藏私人邮箱时可使用 GitHub 提供的 [noreply 地址](https://docs.github.com/en/account-and-profile/how-tos/email-preferences/setting-your-commit-email-address)。

[返回 README](../README.md)
