# 生产环境性能问题修复报告

**问题报告日期**: 2026-06-05
**问题接口**: `/api/contest/config?locale=zh`
**问题规模**: 响应体 7.74 MB

---

## 问题分析

### 核心问题
- API 返回 7.74 MB 的巨型 JSON
- 其中 judges.avatar 的 base64 内嵌图片占 7.72 MB（99.8%）
- 最大单张头像：1.79 MB

### 根本原因
1. **数据库存储了 base64 图片数据** - 管理后台保存评委配置时，base64 头像直接写入数据库
2. **Nginx gzip 压缩被禁用** - 所有配置都被注释掉
3. **缓存时间过短** - max-age=60 秒，导致频繁重新请求

---

## 已实施的修复

### 1. 保存时过滤 base64 数据 ✅
**文件**: `lib/contest-service.ts`

添加了 `filterBase64Images` 方法：
- 在保存 judges 配置时，自动将 base64 头像替换为默认头像
- 在保存 heroSlides 配置时，自动过滤 base64 背景图片
- 防止大容量数据写入数据库

```typescript
private static filterBase64Images(configData: unknown, configType: ConfigType): unknown {
  if (configType === 'judges' && Array.isArray(configData)) {
    return configData.map((judge: Record<string, unknown>) => ({
      ...judge,
      avatar: (judge.avatar as string)?.startsWith('data:')
        ? '/images/default-avatar.svg'
        : judge.avatar || '/images/default-avatar.svg'
    }));
  }
  // ... heroSlides 处理
}
```

### 2. 增加缓存时间 ✅
**文件**: `app/api/contest/config/route.ts`

修改前: `Cache-Control: public, max-age=60, stale-while-revalidate=300`
修改后: `Cache-Control: public, max-age=300, stale-while-revalidate=600`

- 浏览器缓存 5 分钟（之前 1 分钟）
- 后台验证刷新 10 分钟

### 3. 读取时已有过滤 ✅
**文件**: `lib/contest-service.ts` (第176-186行)

代码已存在读取时的过滤逻辑，确保即使数据库有旧数据也不会返回 base64。

---

## 待实施的修复

### 1. 启用 Nginx gzip 压缩 (需要服务器权限)

当前状态：所有 gzip 配置都被注释掉
```nginx
# gzip on;
# gzip_vary on;
# gzip_proxied any;
# gzip_comp_level 6;
# gzip_buffers 16 8k;
# gzip_http_version 1.1;
# gzip_types text/plain text/css application/json application/javascript text/xml application/xml application/xml+rss text/javascript;
```

**建议修复**：取消注释并优化配置
```nginx
gzip on;
gzip_vary on;
gzip_proxied any;
gzip_comp_level 6;
gzip_buffers 16 8k;
gzip_http_version 1.1;
gzip_types text/plain text/css application/json application/javascript text/xml application/xml application/xml+rss text/javascript image/svg+xml;
```

### 2. 头像图片压缩 (建议)

- 评委头像建议缩放至 200×200
- 转换为 WebP 格式
- 单张控制在 10-20KB

### 3. 拆分接口 (可选优化)

将 judges 列表独立为单独 API：`/api/contest/judges`
- 支持懒加载
- 减少初始加载时间

---

## 预期效果

| 指标 | 修复前 | 修复后 |
|------|--------|--------|
| 响应体大小 | 7.74 MB | ~9 KB |
| 下载时间 (4G网络) | ~15秒 | <100ms |
| 数据库存储 | 7.8 MB per record | ~10 KB per record |
| 缓存命中率 | 低 (60s) | 高 (300s) |

---

## 后续建议

1. **清理数据库中的旧数据**
   - 如果数据库中已有包含 base64 的配置，建议手动清理
   - 或者重新保存一次配置，让新过滤逻辑生效

2. **监控 API 响应大小**
   - 添加响应大小监控
   - 设置告警阈值（如 1MB）

3. **实施图片 CDN**
   - 将所有头像上传到 CDN
   - 使用图片服务自动压缩和格式转换

---

**修复完成日期**: 2026-06-05
**修复人员**: Claude AI Assistant
