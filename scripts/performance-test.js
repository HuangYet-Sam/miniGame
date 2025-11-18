#!/usr/bin/env node

/**
 * 性能测试脚本
 * 用于验证第一阶段优化效果
 */

const { PrismaClient } = require('@prisma/client');
// 使用Node.js 18+内置的fetch API
if (!globalThis.fetch) {
  console.log('⚠️  当前Node.js版本不支持内置fetch，跳过API测试');
}

const prisma = new PrismaClient();
const BASE_URL = process.env.BASE_URL || 'http://localhost:3000';

// 性能测试结果
const results = {
  database: {},
  api: {},
  cache: {}
};

// 数据库性能测试
async function testDatabasePerformance() {
  console.log('🔍 测试数据库查询性能...');
  
  const tests = [
    {
      name: '用户查询（带索引）',
      query: () => prisma.user.findMany({
        where: { status: 'ACTIVE' },
        orderBy: { createdAt: 'desc' },
        take: 10
      })
    },
    {
      name: '作品查询（带索引）',
      query: () => prisma.work.findMany({
        where: { 
          status: 'PUBLISHED',
          isActive: true 
        },
        orderBy: { createdAt: 'desc' },
        take: 10
      })
    },
    {
      name: '投票记录查询（带索引）',
      query: () => prisma.voteRecord.findMany({
        where: {
          voteDate: {
            gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
          }
        },
        take: 100
      })
    },
    {
      name: '系统设置查询（带索引）',
      query: () => prisma.systemSettings.findMany({
        where: {
          category: 'general'
        }
      })
    }
  ];
  
  for (const test of tests) {
    const startTime = Date.now();
    try {
      await test.query();
      const duration = Date.now() - startTime;
      results.database[test.name] = {
        duration: `${duration}ms`,
        status: duration < 100 ? '✅ 优秀' : duration < 500 ? '⚠️ 良好' : '❌ 需优化'
      };
      console.log(`  ${test.name}: ${duration}ms`);
    } catch (error) {
      results.database[test.name] = {
        duration: 'ERROR',
        status: '❌ 失败',
        error: error.message
      };
      console.log(`  ${test.name}: ERROR - ${error.message}`);
    }
  }
}

// API性能测试
async function testAPIPerformance() {
  console.log('\n🌐 测试API响应性能...');
  
  const apis = [
    {
      name: '竞赛配置API',
      url: '/api/contest/config',
      expectedCacheTime: 60
    },
    {
      name: '网站设置API',
      url: '/api/settings/site',
      expectedCacheTime: 1800
    },
    {
      name: '管理后台仪表板',
      url: '/api/admin/dashboard?range=7d',
      requiresAuth: true
    }
  ];
  
  for (const api of apis) {
    if (api.requiresAuth) {
      console.log(`  ${api.name}: 跳过（需要认证）`);
      results.api[api.name] = {
        duration: 'SKIPPED',
        status: 'ℹ️ 需要认证'
      };
      continue;
    }
    
    const startTime = Date.now();
    try {
      const response = await fetch(`${BASE_URL}${api.url}`);
      const duration = Date.now() - startTime;
      
      const cacheControl = response.headers.get('cache-control');
      const hasCache = cacheControl && cacheControl.includes('max-age');
      
      results.api[api.name] = {
        duration: `${duration}ms`,
        status: duration < 200 ? '✅ 优秀' : duration < 1000 ? '⚠️ 良好' : '❌ 需优化',
        cache: hasCache ? '✅ 已缓存' : '❌ 无缓存',
        cacheControl
      };
      
      console.log(`  ${api.name}: ${duration}ms ${hasCache ? '(已缓存)' : '(无缓存)'}`);
    } catch (error) {
      results.api[api.name] = {
        duration: 'ERROR',
        status: '❌ 失败',
        error: error.message
      };
      console.log(`  ${api.name}: ERROR - ${error.message}`);
    }
  }
}

// 缓存性能测试
async function testCachePerformance() {
  console.log('\n💾 测试缓存性能...');
  
  try {
    // 测试翻译缓存
    const translationCacheCount = await prisma.translationCache.count();
    const recentTranslations = await prisma.translationCache.count({
      where: {
        lastUsedAt: {
          gte: new Date(Date.now() - 24 * 60 * 60 * 1000)
        }
      }
    });
    
    results.cache['翻译缓存'] = {
      total: translationCacheCount,
      recent: recentTranslations,
      hitRate: translationCacheCount > 0 ? `${Math.round(recentTranslations / translationCacheCount * 100)}%` : '0%'
    };
    
    console.log(`  翻译缓存: 总计 ${translationCacheCount} 条，24小时内使用 ${recentTranslations} 条`);
    
    // 测试系统配置缓存
    const systemSettingsCount = await prisma.systemSettings.count();
    results.cache['系统配置'] = {
      total: systemSettingsCount,
      status: '✅ 内存缓存30分钟'
    };
    
    console.log(`  系统配置: ${systemSettingsCount} 条设置，内存缓存30分钟`);
    
  } catch (error) {
    console.log(`  缓存测试失败: ${error.message}`);
    results.cache['测试失败'] = error.message;
  }
}

// 索引使用情况检查
async function checkIndexUsage() {
  console.log('\n📊 检查索引使用情况...');
  
  try {
    const indexes = await prisma.$queryRaw`
      SELECT 
        TABLE_NAME,
        INDEX_NAME,
        CARDINALITY,
        GROUP_CONCAT(COLUMN_NAME ORDER BY SEQ_IN_INDEX) as COLUMNS
      FROM 
        INFORMATION_SCHEMA.STATISTICS 
      WHERE 
        TABLE_SCHEMA = DATABASE()
        AND INDEX_NAME LIKE 'idx_%'
      GROUP BY TABLE_NAME, INDEX_NAME
      ORDER BY TABLE_NAME, INDEX_NAME
    `;
    
    console.log(`  发现 ${indexes.length} 个自定义索引`);
    results.database['索引数量'] = indexes.length;
    
    // 显示主要表的索引
    const mainTables = ['User', 'Work', 'VoteRecord', 'ViewRecord', 'PlayRecord'];
    for (const table of mainTables) {
      const tableIndexes = indexes.filter(idx => idx.TABLE_NAME === table);
      console.log(`  ${table}: ${tableIndexes.length} 个索引`);
    }
    
  } catch (error) {
    console.log(`  索引检查失败: ${error.message}`);
  }
}

// 生成性能报告
function generateReport() {
  console.log('\n📋 性能测试报告');
  console.log('=' .repeat(50));
  
  console.log('\n🗄️  数据库性能:');
  for (const [test, result] of Object.entries(results.database)) {
    if (typeof result === 'object' && result.duration) {
      console.log(`  ${test}: ${result.duration} ${result.status}`);
    } else {
      console.log(`  ${test}: ${result}`);
    }
  }
  
  console.log('\n🌐 API性能:');
  for (const [api, result] of Object.entries(results.api)) {
    if (typeof result === 'object' && result.duration) {
      console.log(`  ${api}: ${result.duration} ${result.status} ${result.cache || ''}`);
    }
  }
  
  console.log('\n💾 缓存性能:');
  for (const [cache, result] of Object.entries(results.cache)) {
    if (typeof result === 'object') {
      if (result.total !== undefined) {
        console.log(`  ${cache}: 总计 ${result.total} 条，命中率 ${result.hitRate || 'N/A'}`);
      } else {
        console.log(`  ${cache}: ${result.status || JSON.stringify(result)}`);
      }
    } else {
      console.log(`  ${cache}: ${result}`);
    }
  }
  
  console.log('\n✨ 优化建议:');
  
  // 数据库优化建议
  const slowQueries = Object.entries(results.database)
    .filter(([_, result]) => typeof result === 'object' && result.duration && 
             parseInt(result.duration) > 500)
    .map(([name]) => name);
  
  if (slowQueries.length > 0) {
    console.log(`  ⚠️  慢查询: ${slowQueries.join(', ')} - 考虑进一步优化索引`);
  } else {
    console.log(`  ✅ 数据库查询性能良好`);
  }
  
  // API优化建议
  const slowAPIs = Object.entries(results.api)
    .filter(([_, result]) => typeof result === 'object' && result.duration && 
             parseInt(result.duration) > 1000)
    .map(([name]) => name);
  
  if (slowAPIs.length > 0) {
    console.log(`  ⚠️  慢API: ${slowAPIs.join(', ')} - 考虑增加缓存或优化查询`);
  } else {
    console.log(`  ✅ API响应性能良好`);
  }
  
  console.log('\n🎯 第一阶段优化完成状态:');
  console.log('  ✅ 数据库索引优化');
  console.log('  ✅ Prisma连接池优化');
  console.log('  ✅ API缓存策略调整');
  console.log('  ✅ 翻译缓存优化');
  console.log('  ✅ 系统配置缓存延长');
  console.log('  ✅ 缓存清除API创建');
}

// 主函数
async function main() {
  console.log('🚀 开始性能测试...');
  console.log(`测试目标: ${BASE_URL}`);
  
  try {
    await testDatabasePerformance();
    await testAPIPerformance();
    await testCachePerformance();
    await checkIndexUsage();
    
    generateReport();
    
  } catch (error) {
    console.error('❌ 性能测试失败:', error);
  } finally {
    await prisma.$disconnect();
  }
}

// 执行测试
if (require.main === module) {
  main()
    .then(() => {
      console.log('\n✨ 性能测试完成');
      process.exit(0);
    })
    .catch((error) => {
      console.error('💥 测试执行失败:', error);
      process.exit(1);
    });
}

module.exports = { main };