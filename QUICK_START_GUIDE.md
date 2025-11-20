# 快速使用指南

## 🚀 解决排行榜不可见问题

如果你发现投票页面的排行榜不显示，请按以下步骤操作：

### 方式一：使用脚本（推荐）⭐

打开终端，在项目根目录运行：

```bash
node scripts/enable-realtime-results.js
```

你会看到类似输出：
```
🔄 正在启用实时投票结果显示...

📊 当前设置状态:
   - settingKey: showRealTimeResults
   - settingValue: false
   - 当前状态: ❌ 已禁用

✅ 实时投票结果显示已启用！

🎯 现在以下功能将可见:
   ✓ 作品投票排行榜
   ✓ 作品投票数显示
   ✓ 总投票数统计
   ✓ 参与人数统计

💡 提示: 刷新页面即可看到变化
```

### 方式二：通过管理后台

1. 访问管理后台：`http://localhost:3000/admin`
2. 登录管理员账户
3. 点击左侧菜单 "投票管理"
4. 找到 "实时显示投票结果" 开关
5. 将开关切换到 "开启" 状态
6. 点击 "保存设置"
7. 刷新投票页面

---

## 📅 验证动态年份功能

### 前端验证

1. 访问往届作品页面（通常在导航栏"作品展示"或"Gallery"）
2. 查看年份下拉菜单
3. 应该能看到数据库中实际存在的年份选项
4. 选择不同年份，作品列表应该自动过滤

### 后端验证

可以直接测试 API：

```bash
# 获取所有可用年份
curl "http://localhost:3000/api/works?getYears=true&isActive=0&status=approved"

# 预期返回格式：
# {
#   "years": ["2025", "2024", "2023"]
# }
```

---

## 🔍 验证导航栏间隙修复

在不同设备上检查：

### 移动端（< 768px）
- 导航栏高度：3.5rem (56px)
- 轮播图高度：`calc(100vh - 3.5rem)`
- 应该无缝衔接

### 平板（768px - 1024px）
- 导航栏高度：4rem (64px)
- 轮播图高度：`calc(100vh - 4rem)`
- 应该无缝衔接

### 桌面（> 1024px）
- 导航栏高度：4.5rem (72px)
- 轮播图高度：`calc(100vh - 4.5rem)`
- 应该无缝衔接

---

## 🛠️ 故障排查

### 排行榜不显示

**症状**: 投票页面看不到排行榜

**解决步骤**:
1. 运行启用脚本：`node scripts/enable-realtime-results.js`
2. 检查数据库中是否有作品数据
3. 确认作品状态为 `approved` 且 `isActive = true`
4. 清除浏览器缓存并刷新

**检查命令**:
```bash
# 检查数据库设置
node -e "const {PrismaClient}=require('@prisma/client');const p=new PrismaClient();p.systemSettings.findUnique({where:{settingKey:'showRealTimeResults'}}).then(s=>console.log(s)).finally(()=>p.$disconnect())"
```

### 年份选项为空

**症状**: 年份下拉菜单只显示"全部年份"

**解决步骤**:
1. 检查数据库中是否有作品
2. 确认作品有 `year` 字段且不为空
3. 检查浏览器控制台错误
4. 检查 Network 面板 API 请求

**检查命令**:
```bash
# 检查作品年份数据
node -e "const {PrismaClient}=require('@prisma/client');const p=new PrismaClient();p.work.findMany({select:{year:true},distinct:['year']}).then(w=>console.log(w.map(x=>x.year))).finally(()=>p.$disconnect())"
```

### 导航栏和轮播图有间隙

**症状**: 导航栏下方有白色空隙

**解决步骤**:
1. 硬刷新浏览器（Ctrl+Shift+R 或 Cmd+Shift+R）
2. 检查是否有自定义 CSS 覆盖
3. 使用浏览器开发工具检查元素高度
4. 确认已更新到最新代码

**检查方法**:
```
1. F12 打开开发者工具
2. 选择元素检查器
3. 点击导航栏，查看 computed height
4. 点击轮播图，查看 computed height
5. 两者相加应该等于 100vh
```

---

## 📊 功能验证清单

完成以下清单确保所有功能正常：

### ✅ 排行榜功能
- [ ] 投票页面显示排行榜（左侧或顶部）
- [ ] 显示前6名作品
- [ ] 显示作品名称、作者、分类
- [ ] 显示投票数
- [ ] 显示排名徽章（冠军、奖牌、星星）

### ✅ 投票统计
- [ ] 显示总投票数
- [ ] 显示参与人数
- [ ] 显示参赛作品数
- [ ] 显示剩余时间

### ✅ 年份筛选
- [ ] 往届作品页面显示年份下拉菜单
- [ ] 年份选项包含"全部年份"
- [ ] 年份选项自动从数据库生成
- [ ] 年份按降序排列（最新在前）
- [ ] 选择年份后作品正确过滤

### ✅ 视觉效果
- [ ] 导航栏和轮播图无间隙
- [ ] 移动端布局正常
- [ ] 平板布局正常
- [ ] 桌面布局正常
- [ ] 过渡动画流畅

---

## 🔗 相关文档

- [完整改进总结](./IMPROVEMENTS_SUMMARY.md)
- [投票配置指南](./VOTING_RULES_GUIDE.md)
- [项目审计报告](./PROJECT_AUDIT_REPORT.md)

---

## 💡 提示

### 开发环境
```bash
# 启动开发服务器
npm run dev

# 访问应用
http://localhost:3000

# 访问管理后台
http://localhost:3000/admin
```

### 生产环境
```bash
# 构建应用
npm run build

# 启动生产服务器
npm start
```

### 数据库操作
```bash
# 推送 schema 变更
npx prisma db push

# 查看数据库
npx prisma studio

# 运行种子数据
npm run seed
```

---

## 📞 获取帮助

如果遇到问题：

1. 查看浏览器控制台错误
2. 查看服务器日志
3. 检查数据库数据
4. 参考 [PROJECT_AUDIT_REPORT.md](./PROJECT_AUDIT_REPORT.md)

---

*祝使用愉快！* 🎉
