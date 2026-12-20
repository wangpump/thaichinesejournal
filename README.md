# thaichinesejournal
Official Website of Thai Chinese Journal

## 双域名自动发布

- 唯一内容来源：本仓库的 `main` 分支，继续通过 GitHub Pages 发布到 `https://thaichinesejournal.org/`。
- `.github/workflows/sync-com.yml` 在每次推送到 `main` 后，将最新内容同步到 `wangpump/thaichinesejournal-com` 的 `main` 分支，由目标仓库的 GitHub Pages 发布到 `https://thaichinesejournal.com/`。
- 同步使用镜像仓库专用的 SSH 部署密钥，无需续期个人访问令牌。公钥保存在目标仓库的 Settings → Deploy keys，并启用 Allow write access。私钥保存在主仓库 Settings → Secrets and variables → Actions 的 `COM_SYNC_DEPLOY_KEY` 中。请勿将私钥提交到仓库。
- 更换密钥时，先在镜像仓库添加新公钥，再更新主仓库的私钥。手动运行 Sync COM website 并确认推送成功后，删除旧公钥。
- 两个仓库的 Pages 均使用 `main` 分支根目录发布。目标仓库保留 `.com` 域名，源仓库的 `CNAME` 不变；同步不会复制 `.git` 或 `.github`，避免复制凭据及循环触发同步。
- 目标仓库仅用于发布，请在本仓库修改网页、图片和 PDF。同步会覆盖目标仓库的对应文件，并删除源仓库已删除的发布文件；不会强制推送或重写目标提交历史。
- 首次推送工作流后，在本仓库 Actions → Sync COM website 查看结果。也可选择 Run workflow（`main` 分支）手动重试；无内容差异时不会创建提交。
- 同步完成后，目标仓库还需完成 Pages 构建、DNS 生效和 HTTPS 证书签发。两个网站更新可能相差几分钟；源站发布不依赖同步是否成功。

## 访客页面自动更新

新建网页时在 `</head>` 前加入 `<script defer src="site-update.js?v=2"></script>`。两个域名各自使用本站 GitHub Pages 返回的 Last-Modified 时间判断版本。更新正文时无需修改版本号。修改脚本本身时，请同步更新各页脚本地址的版本参数。

手机浏览器可能暂停后台标签页。页面进入后台或断网时会取消未完成的检查，返回前台、重新获得焦点或联网时会再次检查。验收时可在发布前打开两站页面，发布后对比同一标签页中首页链接的版本参数，无需手动刷新。

页面打开、回到前台、从浏览器历史恢复或重新联网时会检查版本。前台页面每分钟再检查一次。检测到更新时，浏览器自动重新加载并尝试恢复阅读位置。网络异常时保留当前页面。已打开的独立 PDF 和本地文件不参与检测。
