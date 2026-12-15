# Did You Eat Today? — KRUEGER'S FOOD CORNER

独立静态网页小游戏。中文界面，首发角色 Sebastian Josef Krueger。

## 结构
- `index.html`：网页入口
- `css/main.css`：手机优先界面
- `js/app.js`：三层选择与随机抽取逻辑
- `data/food_catalog.json`：第1层餐次、第2层分类、第3层食物
- `characters/`：角色注册表、角色资料、评论文件
- `updates/`：后续增量更新说明

## 已实现
- 第1层：早餐、午餐、晚餐、夜宵
- 第2层：按餐次显示食物分类；额外提供「让 Krueger 挑选吧」
- 第3层：从所选分类随机抽取具体食物
- 可重新抽取；不保存抽取历史
- 「让 Krueger 挑选吧」会在当前餐次可用类别中随机选类别，再抽食物
- Sebastian 显示奥地利家乡类别；其他角色可在注册表中配置自己的家乡食物类别
- 不连接主程序、不读取聊天记忆/关系数据

## 本地预览
网页需要通过本地静态服务器打开（不要直接双击 index.html）：
`python -m http.server 8000`
然后访问 `http://localhost:8000`

## GitHub Pages
1. 将解压后的全部文件上传到仓库根目录。
2. Settings → Pages。
3. Build and deployment 选择 Deploy from a branch。
4. Branch 选 main，目录选 /(root)，保存。
5. 等待 GitHub Pages 完成发布。

## 后续加入评论
将审核后的评论填入 `characters/sebastian/comments.json`，并在 `js/app.js` 中添加按食物类别匹配的评论读取逻辑。当前未擅自创作或预置 Krueger 台词。

## 食物数据审核提示
`data/food_catalog.json` 当前收录来自已上传的《三图合并去重审核稿》的可解析菜名，并执行精确重名去重与禁忌项过滤。请在正式上线前继续逐项核对菜名；OCR/文档原稿中的疑似错字没有擅自修正。


## V1.1 更新
- 已删除角色名称下方的简介行。
- Sebastian 已加入按食物分类匹配的 32 条中英双语专属评论。
- 加入自制餐厅氛围 SVG 背景、半透明卡片和按钮动效。
- 不保存抽取历史；重新抽取仍可无限进行。


## V1.2 视觉美化更新
- 视觉方向：A「翡翠金殿 × 暗红酒窖」。
- 新增餐厅氛围背景、金色装饰线、酒红评论卡片及响应式双栏布局。
- 保留原有随机抽取功能、Krueger 挑选按钮、重新抽取和不保存历史的规则。
- 保留 764 种食物、16 个分类及 32 条 Sebastian 中英双语专属评论。
- 角色形象仍使用字母徽记，不擅自替换为未经用户认可的头像。
