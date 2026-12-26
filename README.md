# Jeremy’s Blog

Astro 静态博客。首页、文章、分类、标签、归档、分页、RSS 和 Sitemap 在构建时生成。Vue 搜索框首次打开时加载 search.json，按标题、分类、标签和正文匹配多个关键词。

## 本地预览

使用 Node.js 24 和 npm。首次执行 `npm ci`，再运行 `npm run dev`。默认读取根目录的 `posts/`，其中所有文件均被 main 忽略。新克隆的 main 没有样例文章，仍可构建空站。不要用 git add -f 提交样例。

- `npm run check` 检查 Astro 和 TypeScript。
- `npm run build` 生成 dist。
- `npm run verify` 检查构建结果、文章路径和以 / 开头的站内链接。
- `npm run preview` 预览刚构建的静态站。

## 正式内容和部署

主题仓库只存代码。本地样例放在忽略的 posts/，正式内容在同级独立私库 blog-contents。PowerShell 联调时先设置 `$env:BLOG_POSTS='../blog-contents/posts'`，然后执行 npm run check、npm run build、npm run verify。部署使用 Node 24，推送任一源仓库的 main 都向同一账号的 blog-deploy 发送工作流请求。配置见该库 README。

文章路径为 posts/YYYY/ID.md。必填 id、title、date（带 +08:00 的完整时间）、category（码字、折腾、杂谈）、tags 数组、draft 布尔值。同步更新 next-id.txt。评论区接近视口时自动加载 Artalk，站点名为 `Jeremy Blog`，服务地址为 `https://blog-comments.jeremyjone.com`。评论按永久 ID 关联，pageKey 使用 `/posts/数字ID/`，保留末尾斜杠。迁移时将原 Giscus 的 `jeremyjone-post-数字ID` 转为上述路径，核对回复关系后再发布。评论数据由 Artalk 保存，主题构建不读取评论。联调时需允许预览来源跨域访问，切勿将 OAuth 密钥写入前端。封面优先使用 cover，缺省按主标签选择本地插画，无标签时按分类选择。

## 样式入口

- src/layouts/Shell.astro 管理站点标题、导航、主题和元数据。
- src/components/Feed.astro 管理首页山景、时间列表、邮票式封面、网格和分类菜单。
- src/styles/site.css 定义配色、版式及移动端规则。
- src/pages/posts/[id].astro 与 src/styles/reader.css 管理阅读页。
- public/coast.webp 为首页海岸插画，public/valley.webp 为备用山景，public/art/ 下有 6 个矢量封面。
- public/logo.svg 和 public/favicon.ico 复用个人主页标志。导航、题字落款与页脚均引用同一个手写 J。
- public/fonts/brush.woff2 为 Ma Shan Zheng 的本地标题字形子集，授权见同目录的 OFL-MaShanZheng.txt。更改题字需一并更新字形子集。

## 标签字典

只在文章 Frontmatter 写 `tags: [Canvas, JavaScript]` 即可。顺序决定主次，首项为主标签。同一篇文章按首次出现去重。标签名称自动清理空白并忽略大小写，默认沿用最早公开文章的拼写。分类独立使用 category，不会混入 tags。

如需合并缩写，在 blog-contents 的 posts/tags.json 可选地填写 `{"JavaScript":["JS"],"C#":["cs","csharp"]}`。键为标准展示名，值为别名数组。别名冲突会中止构建。不要把相关但含义不同的技术设为别名。

每次构建从公开文章生成 /tags.json，含标签名、地址、关联分类、文章 ID 和主标签文章 ID。无文章引用的标签自动从公开索引消失。构建不会改写源文章或手动别名表。更改别名后需重新构建。

## 主题开发与发布

- develop 用于日常开发，普通 push 不请求打包。在这个分支手动运行也会跳过通知。
- main 作为发布分支，合并或直接推送会请求私有 blog-deploy 打包。
- 推送任意标签代表明确发布该版本，例如 git tag -a v1.0.0 -m "首版" 后运行 git push origin v1.0.0。只给可信发布提交打标签。已有标签对应的 GitHub Release 无需重复打包。
- 手动运行时进入 Actions → Request blog build → Run workflow，选 main。theme_tag 留空使用 main，填标签名会重新请求该版本。标签仅控制本次构建，常规内容更新继续读取 main。
- 失败时可以在详情页重跑。若 main 已前进，重新发起 Run workflow，以便校验新 SHA。通知成功后去 blog-deploy 的 Package blog 查看产物和验收结果。当前不连接服务器。
- 主题只需 DEPLOY_TRIGGER，使用仅授权 blog-deploy 的 Actions 读写令牌。无需分配内容库读取权限。
