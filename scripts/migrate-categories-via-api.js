// 使用内置的fetch API (Node.js 18+)

// 分类配置数据
const categoriesConfig = {
  categories: [
    { key: 'all', label: '全部', labelEn: 'All', order: 0 },
    { key: 'shooting', label: '射击', labelEn: 'Shooting', order: 1 },
    { key: 'action', label: '动作', labelEn: 'Action', order: 2 },
    { key: 'casual', label: '休闲', labelEn: 'Casual', order: 3 },
    { key: 'survival', label: '生存', labelEn: 'Survival', order: 4 },
    { key: 'puzzle', label: '解谜推理', labelEn: 'Puzzle', order: 5 },
    { key: 'story', label: '剧情', labelEn: 'Story', order: 6 },
    { key: 'simulation', label: '模拟经营', labelEn: 'Simulation', order: 7 },
    { key: 'strategy', label: '策略', labelEn: 'Strategy', order: 8 },
    { key: 'other', label: '其他', labelEn: 'Other', order: 9 }
  ]
};

async function migrateCategoriesViaAPI() {
  try {
    console.log('通过API迁移分类配置到数据库...');
    
    // 先保存到ContestConfig
    const contestResponse = await fetch('http://localhost:3000/api/admin/contest', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        configKey: 'categories',
        configValue: categoriesConfig,
        description: '作品分类配置'
      })
    });
    
    if (contestResponse.ok) {
      console.log('分类配置已保存到ContestConfig');
    } else {
      console.error('保存到ContestConfig失败:', await contestResponse.text());
    }
    
    // 然后保存翻译内容到TranslationCache
    const translations = [
      // 中文翻译
      { key: 'voting.categories.all', value: '全部', language: 'zh' },
      { key: 'voting.categories.shooting', value: '射击', language: 'zh' },
      { key: 'voting.categories.action', value: '动作', language: 'zh' },
      { key: 'voting.categories.casual', value: '休闲', language: 'zh' },
      { key: 'voting.categories.survival', value: '生存', language: 'zh' },
      { key: 'voting.categories.puzzle', value: '解谜推理', language: 'zh' },
      { key: 'voting.categories.story', value: '剧情', language: 'zh' },
      { key: 'voting.categories.simulation', value: '模拟经营', language: 'zh' },
      { key: 'voting.categories.strategy', value: '策略', language: 'zh' },
      { key: 'voting.categories.other', value: '其他', language: 'zh' },
      
      { key: 'pastWorks.categories.all', value: '全部', language: 'zh' },
      { key: 'pastWorks.categories.shooting', value: '射击', language: 'zh' },
      { key: 'pastWorks.categories.action', value: '动作', language: 'zh' },
      { key: 'pastWorks.categories.casual', value: '休闲', language: 'zh' },
      { key: 'pastWorks.categories.survival', value: '生存', language: 'zh' },
      { key: 'pastWorks.categories.puzzle', value: '解谜推理', language: 'zh' },
      { key: 'pastWorks.categories.story', value: '剧情', language: 'zh' },
      { key: 'pastWorks.categories.simulation', value: '模拟经营', language: 'zh' },
      { key: 'pastWorks.categories.strategy', value: '策略', language: 'zh' },
      { key: 'pastWorks.categories.other', value: '其他', language: 'zh' },
      
      // 英文翻译
      { key: 'voting.categories.all', value: 'All', language: 'en' },
      { key: 'voting.categories.shooting', value: 'Shooting', language: 'en' },
      { key: 'voting.categories.action', value: 'Action', language: 'en' },
      { key: 'voting.categories.casual', value: 'Casual', language: 'en' },
      { key: 'voting.categories.survival', value: 'Survival', language: 'en' },
      { key: 'voting.categories.puzzle', value: 'Puzzle', language: 'en' },
      { key: 'voting.categories.story', value: 'Story', language: 'en' },
      { key: 'voting.categories.simulation', value: 'Simulation', language: 'en' },
      { key: 'voting.categories.strategy', value: 'Strategy', language: 'en' },
      { key: 'voting.categories.other', value: 'Other', language: 'en' },
      
      { key: 'pastWorks.categories.all', value: 'All', language: 'en' },
      { key: 'pastWorks.categories.shooting', value: 'Shooting', language: 'en' },
      { key: 'pastWorks.categories.action', value: 'Action', language: 'en' },
      { key: 'pastWorks.categories.casual', value: 'Casual', language: 'en' },
      { key: 'pastWorks.categories.survival', value: 'Survival', language: 'en' },
      { key: 'pastWorks.categories.puzzle', value: 'Puzzle', language: 'en' },
      { key: 'pastWorks.categories.story', value: 'Story', language: 'en' },
      { key: 'pastWorks.categories.simulation', value: 'Simulation', language: 'en' },
      { key: 'pastWorks.categories.strategy', value: 'Strategy', language: 'en' },
      { key: 'pastWorks.categories.other', value: 'Other', language: 'en' }
    ];
    
    // 批量保存翻译
    for (const translation of translations) {
      const translationResponse = await fetch('http://localhost:3000/api/translation-cache', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(translation)
      });
      
      if (translationResponse.ok) {
        console.log(`翻译已保存: ${translation.key} (${translation.language})`);
      } else {
        console.error(`保存翻译失败: ${translation.key}`, await translationResponse.text());
      }
    }
    
    console.log('分类配置和翻译迁移完成！');
    
  } catch (error) {
    console.error('迁移过程中出错:', error);
  }
}

// 运行迁移
migrateCategoriesViaAPI();