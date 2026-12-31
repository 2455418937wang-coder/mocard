# 墨卡 MoCard — 5 分钟上线收款操作清单

所有代码、测试、加密卡密批处理（各 500 枚，保存在 `.secrets/batches/`，已严格忽略不入库）和宣传图组已全部在本地准备完毕。你只需按以下 3 步完成账号登录与上架即可正式上线变现：

---

## 第一步：登录 GitHub（1 分钟）
在终端运行：
```powershell
gh auth login
```
按提示选择 `GitHub.com` -> `HTTPS` -> `Login with a web browser`，在浏览器完成授权。

---

## 第二步：上架收款商品并拿到购买链接（3 分钟）

### 国内渠道（推荐「爱发电」或「面包多」，定价 ¥19.9）
1. 登录你的 **爱发电** 或 **面包多** 账号，新建一个「数字商品 / 发电方案」：
   - 标题、详情文案直接复制：[domestic-zh.md](store-listings/domestic-zh.md)
   - 封面图上传：`launch-kit/assets/domestic-cover-zh.png`
   - 详情配图上传：`launch-kit/assets/ui-showcase-zh.png`、`launch-kit/assets/xhs-promo-01.png`
2. 开启**「自动发货 / 虚拟卡密」**，将 `.secrets/batches/domestic-keys-500.txt` 里的卡密粘贴进去（每行一个）。
3. 复制商品购买链接备用。

### 海外渠道（Gumroad，定价 $9）
1. 登录 **Gumroad** -> `New Product` -> `Digital Product`，定价 `$9`：
   - 标题、简介、Tags 直接复制：[gumroad-en.md](store-listings/gumroad-en.md)
   - 封面图上传：`launch-kit/assets/gumroad-cover-en.png`
   - 画廊配图上传：`launch-kit/assets/ui-showcase-en.png`
2. 在 Gumroad `Content` 里开启 **License Keys**（或上传 `.secrets/batches/gumroad-keys-500.txt` 作为自定义 Key 列表，每行一个）。
3. 点击 Publish，复制你的 Gumroad 商品链接备用。

---

## 第三步：把两个链接发给我，我帮你自动上线
把以下信息发给我：
1. 你已登录 GitHub（或告诉我你的 GitHub 用户名）
2. 国内商品链接（爱发电 / 面包多）
3. 海外商品链接（Gumroad）

我会自动把链接写入 `src/config/commerce.ts`、重新构建测试、推送代码到 GitHub 并开启 GitHub Pages 免费全球部署，给你返回可直接发帖引流的线上网址！
