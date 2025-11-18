# 环境变量配置说明

本文档说明了项目中使用的环境变量配置，特别是认证相关的配置。

## 认证配置

### COOKIE_DOMAIN

用于配置NextAuth cookies的域名。这个配置对于退出登录功能至关重要。

**配置规则：**

- **本地开发环境**：通常不需要设置，留空即可
  ```bash
  # COOKIE_DOMAIN=localhost  # 注释掉或不设置
  ```

- **生产环境**：必须设置为实际的域名
  ```bash
  COOKIE_DOMAIN=minigame.gdhsc.edu.cn
  ```

- **测试环境**：设置为测试域名
  ```bash
  COOKIE_DOMAIN=test.minigame.gdhsc.edu.cn
  ```

### 为什么需要COOKIE_DOMAIN？

1. **跨子域名共享**：如果应用部署在子域名上，需要正确的域名配置才能清除cookies
2. **安全性**：确保cookies只在指定域名下有效
3. **退出登录**：正确的域名配置是退出登录功能正常工作的关键

### 其他认证相关环境变量

```bash
# NextAuth 密钥（必须）
NEXTAUTH_SECRET=your-secret-key

# 应用URL（必须）
NEXTAUTH_URL=https://your-domain.com

# Auth.js v5 兼容（推荐）
AUTH_SECRET=your-secret-key
AUTH_URL=https://your-domain.com

# Cookie域名（可选，但推荐在生产环境设置）
COOKIE_DOMAIN=your-domain.com
```

## 环境配置文件

### .env.local (本地开发)
```bash
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your-local-secret
# COOKIE_DOMAIN=localhost  # 本地开发通常不需要
```

### .env.production (生产环境)
```bash
NEXTAUTH_URL=https://minigame.gdhsc.edu.cn
NEXTAUTH_SECRET=your-production-secret
COOKIE_DOMAIN=minigame.gdhsc.edu.cn  # 生产环境必须设置
```

## 故障排除

### 退出登录不工作

1. 检查 `COOKIE_DOMAIN` 是否正确设置
2. 确保域名与实际访问的域名一致
3. 检查浏览器开发者工具中的cookies是否被正确清除

### Cookie设置失败

1. 确保在HTTPS环境下使用secure cookies
2. 检查域名格式是否正确（不要包含协议前缀）
3. 验证SameSite和HttpOnly设置

## 最佳实践

1. **使用环境变量**：不要在代码中硬编码域名
2. **分环境配置**：为不同环境使用不同的配置文件
3. **安全性**：生产环境的密钥要足够复杂且保密
4. **文档化**：为团队成员提供清晰的配置说明