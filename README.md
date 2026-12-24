# 国旗图标 Loon Flag Icons

圆角方块 + 斜向渐变风格的各国国旗图标，共 272 个，256×256 PNG，适用于 Loon（iOS）等支持图标订阅的代理软件。白色徽记（港花、澳莲、台日、新月等）为深蓝黑，白色条纹与底色保留原色。

![预览](preview.png)

## Loon 订阅地址

```
https://raw.githubusercontent.com/myzhongqiang/loon-flag-icons/main/flags.json
```

在 Loon 里导入图标订阅后，搜索中文名、英文名或国家代码都可以，例如「香港」「Hong Kong」「HK」。英国 GB、UK 都有。

单张图标直链格式：`https://raw.githubusercontent.com/myzhongqiang/loon-flag-icons/main/flags/HK.png`（把 HK 换成国家代码）。

## 构建

图标由 `build.mjs` 从 [flag-icons](https://github.com/lipis/flag-icons)（MIT，见 LICENSE）的 1:1 国旗 SVG 渲染生成，推送后 GitHub Actions 自动重新构建并提交。

```
npm install
pip install pillow
npm run build
```
