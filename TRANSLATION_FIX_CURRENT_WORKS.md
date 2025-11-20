# Current Works 翻译修复总结

## 问题描述

**症状**：切换到英文时，Current Works（投票）部分的作品标题、描述和作者姓名未翻译为英文，保持中文显示。

**根本原因**：前端组件在调用 `/api/works` API 时，没有传递 `locale` 参数，导致后端无法知道需要翻译内容。

## 修复方案

### 1. 问题分析

API 端点 `app/api/works/route.ts` 已经支持翻译功能：

```typescript
// 获取当前语言
const locale = (searchParams.get("locale") || "zh") as Locale;

// 如果是英文环境，翻译作品标题、描述和作者信息
if (locale === 'en') {
  // 翻译作品标题和描述
  worksToReturn = await translateObjects(formattedWorks, ['title', 'description'], 'zh', locale);
  
  // 翻译每个作品的作者姓名
  worksToReturn = await Promise.all(
    worksToReturn.map(async (work) => {
      if (work.authors && work.authors.length > 0) {
        const translatedAuthors = await translateObjects(
          work.authors,
          ['name'],
          'zh',
          locale
        );
        return { ...work, authors: translatedAuthors };
      }
      return work;
    })
  );
}
```

但是前端组件没有传递 `locale` 参数：

```typescript
// ❌ 错误：没有传递 locale
const response = await fetch(`/api/works?${searchParams.toString()}`)
```

### 2. 修复内容

#### 文件 1: `app/components/voting-section.tsx`

**修改位置 1**: `fetchAllWorksForRanking` 函数（获取排行榜数据）

```typescript
// 添加 locale 参数
searchParams.set('locale', locale);
```

**修改位置 2**: `fetchWorks` 函数（获取作品列表）

```typescript
// 添加 locale 参数
searchParams.set('locale', locale);
```

**修改位置 3**: `fetchCategoryWorkCounts` 函数（获取分类统计）

```typescript
// 添加 locale 参数
searchParams.set('locale', locale);
```

#### 文件 2: `app/components/main-homepage.tsx`

**修改内容**：将 `fetch` 改为 `fetchWithLocale`（自动添加 locale 参数）

```typescript
// ✅ 修改前
const { t } = useLanguage()
const votingResponse = await fetch('/api/works?isActive=1&status=approved&limit=1')

// ✅ 修改后
const { t, fetchWithLocale } = useLanguage()
const data = await fetchWithLocale<{ works: any[], total: number }>('/api/works?isActive=1&status=approved&limit=1')
```

### 3. 已正确使用的组件

以下组件已经正确使用 `fetchWithLocale`，无需修复：

- **`app/components/past-works-gallery.tsx`** - 使用 `fetchWithLocale`，自动添加 locale
- **`app/components/about-section.tsx`** - 使用 `fetchWithLocale`
- **`app/components/organizers-section.tsx`** - 使用 `fetchWithLocale`

## 测试验证

修复后，切换到英文时：

1. **作品标题** - 应显示英文翻译
2. **作品描述** - 应显示英文翻译
3. **作者姓名** - 应显示英文翻译（如 "杨晞文" → "Yang Xiwen"）
4. **排行榜** - 应显示英文翻译的作品信息
5. **分类统计** - 应正确获取数据（不影响翻译，但需要保持 locale 一致性）

## 翻译引擎

项目使用多引擎翻译系统，支持 10 个翻译引擎（6 个免费，4 个付费）：

**免费引擎**（无需 API 密钥）：
1. Google Translate
2. Bing Translator
3. DeepL（免费版）
4. MyMemory
5. LibreTranslate
6. Reverso

**付费引擎**（需要 API 密钥）：
7. Tencent Cloud
8. Papago（Naver）
9. Youdao
10. Baidu

引擎配置在 `lib/translation-engines.ts`，支持故障转移机制。

## 相关文档

- `MULTI_ENGINE_TRANSLATION_SUMMARY.md` - 多引擎翻译系统总结
- `docs/TRANSLATION_FIX_AUTHOR_NAMES.md` - 作者姓名翻译修复
- `TRANSLATION_EXTENSION_README.md` - Prisma 翻译扩展文档
- `lib/i18n/language-context.tsx` - 语言上下文和 `fetchWithLocale` 实现

## 修复日期

2025-11-20
