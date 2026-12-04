# 🐿️ 清欢的 Egern 仓库

<p align="center">
  <strong>Qinghuan's Egern Modules</strong>
  <br>
  专注实用 · 原生脚本 · 自动化体验
</p>

<p align="center">
  <a href="https://github.com/Bosenva/Egern">GitHub</a> ·
  <a href="https://github.com/Bosenva/Egern/tree/main/Module">模块目录</a> ·
    <a href="https://github.com/Bosenva/Egern/tree/main/Scripts">脚本目录</a> ·
  <a href="https://github.com/Bosenva/Egern/issues">问题反馈</a>
</p>

---

## 📖 项目简介

这里是清欢的 Egern 个人仓库。

主要收录日常自用的自动化模块，脚本，涵盖自动签到、积分领取、Cookie 抓取、余额监控等功能。

所有模块均基于 **Egern 原生脚本 API（ctx API）** 编写，尽可能保持轻量、独立和易于维护。

### 设计理念

- **原生开发**：使用 Egern 原生 API，充分发挥平台能力。
- **本地存储**：登录凭据保存在设备本地，不主动上传至第三方服务器。
- **独立控制**：功能开关、执行时间及相关参数均可独立配置。
- **通知克制**：减少无意义的重复通知，重要状态及时提醒。
- **持续维护**：根据实际使用情况不断优化和完善。

---

## 🗂️ 仓库结构

本仓库按用途分为两个文件夹：模块本体放在 `Module`，脚本文件放在 `Scripts`，模块通过链接引用脚本。

```
Egern/
├── Module/          # 模块本体（在 Egern 里导入的就是这里的 YAML）
│   ├── PMck.yaml
│   ├── NodeSeek.yaml
│   └── EmbyPulse.yaml
├── Scripts/         # 全部脚本（签到脚本 + Cookie 抓取脚本）
│   ├── pingme.js / pingmeCK.js
│   ├── wetalk.js / wetalkCK.js
│   ├── nodeseek.js / nodeseekCK.js
│   └── embypulse.js / embypulseCK.js
└── README.md
```
---

## 📌 更新说明

本仓库为个人持续维护项目。

模块功能、参数及兼容性可能根据实际情况调整，建议定期更新模块，以获取最新配置和功能优化。

具体变更请查看：

[GitHub Commits](https://github.com/Bosenva/Egern/commits/main)

---

## ⚠️ 免责声明

- 本项目仅供个人学习、研究及技术交流使用。
- 请遵守相关 App、网站及服务的使用规则。
- 请勿将个人 Cookie、Token 等敏感信息分享给他人。
- 使用者应自行承担使用本项目产生的相关风险。
- 如相关服务规则或接口发生变化，模块可能无法正常运行。

---

<p align="center">
  <strong>🐿️ Qinghuan's Egern Modules</strong>
  <br>
  <sub>Keep It Simple · Keep It Useful</sub>
  <br><br>
  如果这些模块对你有所帮助，欢迎 Star ⭐
</p>
