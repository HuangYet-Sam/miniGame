# 错误消息快速参考

## 🎯 常见错误转换对照表

| 原始错误 | 友好消息 | 场景 |
|---------|---------|------|
| `API request failed: 401` | 请先登录后再投票 | 投票时未登录 |
| `API request failed: 401` | 请先登录后再进行此操作 | 其他场景未登录 |
| `API request failed: 429` | 投票过于频繁，请等待1分钟后再试 | 投票频率限制 |
| `API request failed: 429` | 操作过于频繁，请稍后再试 | 其他频率限制 |
| `API request failed: 403` | 投票功能暂时关闭 | 投票功能关闭 |
| `API request failed: 403` | 您没有权限执行此操作 | 权限不足 |
| `API request failed: 404` | 作品不存在 | 投票时作品不存在 |
| `API request failed: 404` | 请求的资源不存在 | 其他资源不存在 |
| `API request failed: 500` | 服务器出错了，请稍后重试 | 服务器错误 |
| `Failed to fetch` | 网络请求失败，请稍后重试 | 网络错误 |
| `Network timeout` | 网络请求超时，请检查网络连接 | 超时 |

## 💡 使用示例

### 基础用法
```typescript
import { getFriendlyErrorMessage } from '@/lib/i18n/error-messages';

try {
  await someApiCall();
} catch (error) {
  const message = getFriendlyErrorMessage(error);
  toast.error(message);
}
```

### 使用 fetchWithLocale（自动转换）
```typescript
import { useLanguage } from '@/lib/i18n/language-context';

const { fetchWithLocale } = useLanguage();

try {
  const data = await fetchWithLocale('/api/vote', {
    method: 'POST',
    body: JSON.stringify({ workId: 1 })
  });
} catch (error) {
  // error.message 已经是友好消息
  toast.error(error.message);
}
```

### 解析 API 响应错误
```typescript
import { parseApiError } from '@/lib/i18n/error-messages';

const response = await fetch('/api/some-endpoint');
if (!response.ok) {
  const friendlyError = await parseApiError(response);
  throw new Error(friendlyError);
}
```

## 🔍 后端需配合的地方

### 返回中文错误消息
```typescript
// 后端 API 返回
return NextResponse.json(
  { error: '今日投票次数已达上限，请明天再来投票' },
  { status: 429 }
);

// 前端会直接显示这个消息，不再转换
```

### 推荐的后端错误格式
```typescript
{
  "error": "用户友好的中文错误消息",
  "code": "ERROR_CODE",  // 可选，用于程序判断
  "details": {}          // 可选，调试信息
}
```

## ⚠️ 注意事项

1. ✅ **优先使用后端返回的中文消息**
2. ✅ **投票相关错误有特殊处理**
3. ✅ **保持错误消息简洁明了**
4. ✅ **提供操作建议而非仅仅报错**
5. ❌ **不要向用户暴露技术细节**
6. ❌ **不要使用英文错误消息**
7. ❌ **不要使用状态码作为消息**

## 📝 添加新错误类型

在 `lib/i18n/error-messages.ts` 中添加：

```typescript
export const errorMessages = {
  // ... 现有错误
  
  // 添加新的错误类型
  yourNewError: {
    scenario1: '友好的错误消息1',
    scenario2: '友好的错误消息2',
  }
};
```
