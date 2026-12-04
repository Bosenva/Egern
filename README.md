# 🐿️ 清欢的 Egern 模块库

<p align="center">
  <strong>Qinghuan's Egern Modules</strong>
  <br>
  专注实用 · 原生脚本 · 自动化体验
</p>

<p align="center">
  <a href="https://github.com/Bosenva/Egern">GitHub</a> ·
  <a href="https://github.com/Bosenva/Egern/tree/main/Module">模块目录</a> ·
  <a href="https://github.com/Bosenva/Egern/issues">问题反馈</a>
</p>

---

## 📖 项目简介

这里是清欢的 Egern 个人模块仓库。

主要收录日常自用的自动化模块，涵盖自动签到、积分领取、Cookie 抓取、余额监控等功能。

所有模块均基于 **Egern 原生脚本 API（ctx API）** 编写，不依赖 Surge 脚本语法，尽可能保持轻量、独立和易于维护。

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
│   ├── EmbyPulse.yaml
│   └── nodeseek.png    # NodeSeek 模块图标
├── Scripts/         # 全部脚本（签到脚本 + Cookie 抓取脚本）
│   ├── pingme.js / pingmeCK.js
│   ├── wetalk.js / wetalkCK.js
│   ├── nodeseek.js / nodeseekCK.js
│   └── embypulse.js / embypulseCK.js
└── README.md
```

---

## 📦 模块列表

### 01. PMck · PingMe / WeTalk

<sub>自动签到 · 视频奖励 · Coins 余额监控</sub>

一个模块同时支持 PingMe 和 WeTalk，两个 App 独立运行、互不干扰。

**主要功能**
- 自动抓取登录参数。
- 按设定间隔（3~6 小时）自动签到。
- 自动观看视频领取 Coins。
- 实时记录余额变化。
- 视频收益独立记录，方便核对账目。

**可配置项目**
- Cookie 抓取开关。
- 策略组选择。
- PingMe 独立开关及执行间隔。
- WeTalk 独立开关及执行间隔。
- 最大视频执行次数。

**模块地址**

[PMck.yaml](https://raw.githubusercontent.com/Bosenva/Egern/main/Module/PMck.yaml)

---

### 02. NodeSeek · 每日签到

<sub>论坛签到 · 鸡腿领取 · 随机奖励</sub>

NodeSeek 论坛自动签到模块，支持 Cookie 自动抓取及自定义签到时间。

**主要功能**
- Safari Cookie 自动抓取。
- 每日定时签到。
- 随机鸡腿模式。
- 签到结果通知。

**可配置项目**
- Cookie 抓取开关。
- 自动签到开关。
- 自定义 Cron 执行时间。
- 随机鸡腿开关。

随机模式开启时，随机领取 1～10 个鸡腿；关闭时固定领取 5 个。

**默认签到时间**

`0 8 * * *`

**模块地址**

[NodeSeek.yaml](https://raw.githubusercontent.com/Bosenva/Egern/main/Module/NodeSeek.yaml)

---

### 03. EmbyPulse · 社区签到

<sub>乐蛙 · 乐观 · 每日积分领取</sub>

一个模块同时支持两个 EmbyPulse 社区站点，分别管理签到任务及运行设置。

**支持站点**
- 🐸 乐蛙：ue2.taotu.ink
- 😊 乐观：embyyh.dijia.de

**主要功能**
- 每日自动签到。
- 独立站点配置。
- 随机时间签到。
- 签到奖励及余额通知。
- 已签到状态识别。

**可配置项目**

每个站点均可独立设置：
- 自动签到开关。
- 自定义 Cron 签到时间。
- 随机签到时段。

随机签到支持关闭随机或选择指定时间区间，在选定时段内随机执行。

**模块地址**

[EmbyPulse.yaml](https://raw.githubusercontent.com/Bosenva/Egern/main/Module/EmbyPulse.yaml)

---

## 🚀 安装与使用

### 安装模块

1. 复制上方对应模块的 Raw 地址。
2. 打开 Egern。
3. 进入「模块」并添加模块。
4. 粘贴模块链接并完成添加。
5. 启用模块，确认 MITM 已开启。

### Cookie 获取

首次使用需要获取对应 App 或网站的登录凭据：

1. 进入模块设置，开启 Cookie 抓取。
2. 使用 Safari 打开对应网站，或者打开对应 App 并进入相关页面。
3. 触发一次网络请求。
4. 收到 Cookie 保存成功的通知后，关闭抓取开关。
5. 根据需要设置签到时间及功能开关。

完成以上步骤后，模块即可按照设置自动运行。

---

## 🔔 通知机制

尽量减少不必要的通知，让每一条通知都有实际意义。

- 签到成功：推送执行结果。
- 任务完成：适当汇总结果。
- 余额变化：展示实际数值及变化量。
- 登录失效：提醒重新获取登录凭据。
- 未获取到登录态：静默跳过，避免无效提醒。

---

## ❓ 常见问题

**Q：Cookie 失效怎么办？**

重新开启 Cookie 抓取，使用对应 App 或 Safari 访问一次相关页面，完成重新获取即可。

**Q：Egern 运行记录中为什么有空白记录？**

部分模块采用定时自检机制，每分钟检查是否达到设定的执行时间。未到执行时间时会直接退出，属于正常现象。

**Q：修改签到时间后没有生效？**

检查模块设置是否保存，必要时在 Egern 中更新模块并重新检查配置。

**Q：为什么没有收到签到通知？**

请检查模块开关、登录状态、MITM 配置以及对应服务是否正常。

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
