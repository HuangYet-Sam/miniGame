/**
 * 启用实时投票结果显示
 * 
 * 此脚本用于将投票系统的 showRealTimeResults 设置为 true，
 * 使排行榜和投票数据在前端可见。
 */

const { PrismaClient } = require('@prisma/client')
const prisma = new PrismaClient()

async function enableRealTimeResults() {
  try {
    console.log('🔄 正在启用实时投票结果显示...\n')

    // 检查当前设置
    const currentSetting = await prisma.systemSettings.findUnique({
      where: {
        settingKey: 'showRealTimeResults'
      }
    })

    console.log('📊 当前设置状态:')
    if (currentSetting) {
      console.log(`   - settingKey: ${currentSetting.settingKey}`)
      console.log(`   - settingValue: ${currentSetting.settingValue}`)
      console.log(`   - 当前状态: ${currentSetting.settingValue === 'true' ? '✅ 已启用' : '❌ 已禁用'}`)
      console.log()
    } else {
      console.log('   ⚠️  设置不存在，将创建新设置\n')
    }

    // 更新或创建设置
    const updatedSetting = await prisma.systemSettings.upsert({
      where: {
        settingKey: 'showRealTimeResults'
      },
      update: {
        settingValue: 'true',
        updatedAt: new Date()
      },
      create: {
        settingKey: 'showRealTimeResults',
        settingValue: 'true',
        description: '是否实时显示投票结果'
      }
    })

    console.log('✅ 实时投票结果显示已启用！')
    console.log('\n📋 更新后的设置:')
    console.log(`   - settingKey: ${updatedSetting.settingKey}`)
    console.log(`   - settingValue: ${updatedSetting.settingValue}`)
    console.log(`   - description: ${updatedSetting.description || 'N/A'}`)
    console.log(`   - 更新时间: ${updatedSetting.updatedAt}`)
    
    console.log('\n🎯 现在以下功能将可见:')
    console.log('   ✓ 作品投票排行榜')
    console.log('   ✓ 作品投票数显示')
    console.log('   ✓ 总投票数统计')
    console.log('   ✓ 参与人数统计')
    
    console.log('\n💡 提示: 刷新页面即可看到变化')

  } catch (error) {
    console.error('❌ 启用实时投票结果失败:', error)
    throw error
  } finally {
    await prisma.$disconnect()
  }
}

// 执行脚本
enableRealTimeResults()
  .then(() => {
    console.log('\n✨ 操作完成！')
    process.exit(0)
  })
  .catch((error) => {
    console.error('\n❌ 操作失败:', error)
    process.exit(1)
  })
