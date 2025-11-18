#!/usr/bin/env node

/**
 * 数据库索引优化脚本
 * 执行方式：node scripts/apply-indexes.js
 */

const { PrismaClient } = require('@prisma/client');
const fs = require('fs');
const path = require('path');

const prisma = new PrismaClient();

async function applyIndexes() {
  try {
    console.log('🚀 开始应用数据库索引优化...');
    
    // 读取索引SQL文件
    const sqlFilePath = path.join(__dirname, '..', 'prisma', 'optimize_indexes.sql');
    const sqlContent = fs.readFileSync(sqlFilePath, 'utf8');
    
    // 分割SQL语句（按分号分割，过滤空语句和注释）
    const sqlStatements = sqlContent
      .split(';')
      .map(stmt => stmt.trim())
      .filter(stmt => stmt && !stmt.startsWith('--') && !stmt.startsWith('/*'));
    
    console.log(`📝 找到 ${sqlStatements.length} 条SQL语句`);
    
    let successCount = 0;
    let skipCount = 0;
    let errorCount = 0;
    
    // 逐条执行SQL语句
    for (let i = 0; i < sqlStatements.length; i++) {
      const statement = sqlStatements[i];
      
      try {
        // 跳过查询语句，只执行CREATE INDEX
        if (statement.toUpperCase().startsWith('CREATE INDEX')) {
          console.log(`⏳ [${i + 1}/${sqlStatements.length}] 执行: ${statement.substring(0, 80)}...`);
          
          await prisma.$executeRawUnsafe(statement);
          successCount++;
          console.log(`✅ 索引创建成功`);
          
        } else if (statement.toUpperCase().startsWith('ANALYZE TABLE')) {
          console.log(`📊 [${i + 1}/${sqlStatements.length}] 分析表统计信息...`);
          
          await prisma.$executeRawUnsafe(statement);
          successCount++;
          console.log(`✅ 表分析完成`);
          
        } else {
          console.log(`⏭️  [${i + 1}/${sqlStatements.length}] 跳过非索引语句`);
          skipCount++;
        }
        
      } catch (error) {
        // 如果索引已存在，不算错误
        if (error.message.includes('Duplicate key name') || 
            error.message.includes('already exists')) {
          console.log(`ℹ️  索引已存在，跳过`);
          skipCount++;
        } else {
          console.error(`❌ 执行失败:`, error.message);
          errorCount++;
        }
      }
    }
    
    console.log('\n📊 执行结果统计:');
    console.log(`✅ 成功: ${successCount} 条`);
    console.log(`⏭️  跳过: ${skipCount} 条`);
    console.log(`❌ 失败: ${errorCount} 条`);
    
    if (errorCount === 0) {
      console.log('\n🎉 数据库索引优化完成！');
    } else {
      console.log('\n⚠️  部分索引创建失败，请检查错误信息');
    }
    
    // 显示当前索引状态
    console.log('\n📋 当前数据库索引状态:');
    const indexes = await prisma.$queryRaw`
      SELECT 
        TABLE_NAME,
        INDEX_NAME,
        GROUP_CONCAT(COLUMN_NAME ORDER BY SEQ_IN_INDEX) as COLUMNS
      FROM 
        INFORMATION_SCHEMA.STATISTICS 
      WHERE 
        TABLE_SCHEMA = DATABASE()
        AND INDEX_NAME LIKE 'idx_%'
      GROUP BY TABLE_NAME, INDEX_NAME
      ORDER BY TABLE_NAME, INDEX_NAME
    `;
    
    console.table(indexes);
    
  } catch (error) {
    console.error('❌ 索引优化过程中发生错误:', error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

// 执行脚本
if (require.main === module) {
  applyIndexes()
    .then(() => {
      console.log('\n✨ 脚本执行完成');
      process.exit(0);
    })
    .catch((error) => {
      console.error('💥 脚本执行失败:', error);
      process.exit(1);
    });
}

module.exports = { applyIndexes };