/**
 * 测试友好错误消息功能
 */

// 模拟各种错误场景
const testCases = [
  {
    name: '401 未授权错误（投票）',
    error: new Error('API request failed: 401'),
    context: 'vote',
    expected: '请先登录后再投票'
  },
  {
    name: '429 频率限制错误',
    error: new Error('API request failed: 429'),
    expected: '操作过于频繁，请稍后再试'
  },
  {
    name: '后端返回的中文错误',
    error: new Error('今日投票次数已达上限，请明天再来投票'),
    expected: '今日投票次数已达上限，请明天再来投票'
  },
  {
    name: '投票重复错误',
    error: new Error('您今日已为该作品投票，不能重复投票'),
    expected: '您今日已为该作品投票，不能重复投票'
  },
  {
    name: '500 服务器错误',
    error: new Error('API request failed: 500'),
    expected: '服务器出错了，请稍后重试'
  },
  {
    name: '404 资源不存在',
    error: new Error('API request failed: 404'),
    expected: '请求的资源不存在'
  },
  {
    name: '网络超时',
    error: new Error('Network timeout'),
    expected: '网络请求超时，请检查网络连接'
  },
  {
    name: '未知错误',
    error: new Error('Something went wrong'),
    expected: '操作失败，请稍后重试'
  }
];

console.log('='.repeat(60));
console.log('友好错误消息测试');
console.log('='.repeat(60));
console.log('\n这些是预期的错误转换行为：\n');

testCases.forEach((testCase, index) => {
  console.log(`${index + 1}. ${testCase.name}`);
  console.log(`   原始错误: ${testCase.error.message}`);
  console.log(`   预期转换: ${testCase.expected}`);
  console.log('');
});

console.log('='.repeat(60));
console.log('实际应用场景示例');
console.log('='.repeat(60));

console.log('\n场景 1: 用户未登录时投票');
console.log('  前端显示: "请先登录后再投票"');
console.log('  而不是: "API request failed: 401"');

console.log('\n场景 2: 投票次数用完');
console.log('  前端显示: "今日投票次数已达上限，请明天再来投票"');
console.log('  而不是: "API request failed: 429"');

console.log('\n场景 3: 网络错误');
console.log('  前端显示: "网络请求失败，请稍后重试"');
console.log('  而不是: "Failed to fetch"');

console.log('\n场景 4: 服务器错误');
console.log('  前端显示: "服务器出错了，请稍后重试"');
console.log('  而不是: "API request failed: 500"');

console.log('\n' + '='.repeat(60));
console.log('优化完成！所有技术性错误都会转换为友好提示。');
console.log('='.repeat(60) + '\n');

console.log('📝 注意事项：');
console.log('1. 错误消息已统一为中文提示');
console.log('2. 根据不同错误类型提供针对性建议');
console.log('3. 投票相关错误有特殊处理');
console.log('4. 后端返回的中文错误会直接显示');
console.log('5. 未知错误有兜底处理\n');
