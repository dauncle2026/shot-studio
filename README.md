# 达叔的镜头设计

一个开箱即用的交互式 3D 镜头设计与 AI 绘图提示词生成工具。支持在 3D 空间中实时调整机位、焦段、景别、构图与横滚角，并自动生成中英文镜头提示词，也可一键保存取景参考图。

## 直接使用（无需安装）

项目根目录的 `index.html` 已经将所有代码、Three.js、3D 模型与贴图打包为**单文件版本**：

- **本地离线使用**：下载 `index.html`，双击用浏览器打开即可运行。
- **在线体验**：直接开启本仓库的 GitHub Pages，即可在浏览器中访问。

## 本地开发与打包

如果你想修改源码并重新生成单文件 `index.html`（需要 Node.js 18+）：

```bash
npm install
npm run build
```

打包完成后会更新根目录的 `index.html`。

## 开源协议与致谢

- 本项目代码采用 [MIT License](./LICENSE) 开源。
- 3D 渲染基于 [Three.js](https://threejs.org/)（MIT License）。
- 示意人物模型基于 [Microsoft Rocketbox](https://github.com/microsoft/Microsoft-Rocketbox) `Male_Adult_02` 修改，遵循其原始许可协议（见 `assets/Rocketbox-LICENSE.txt`）。
