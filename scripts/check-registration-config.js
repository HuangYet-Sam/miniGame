// 简单检查注册配置的脚本
async function checkRegistrationConfig() {
  console.log('🔍 检查注册配置状态...');
  
  try {
    // 测试前端API
    console.log('\n1. 测试前端API响应...');
    const response = await fetch('http://localhost:3001/api/system-config');
    
    if (!response.ok) {
      throw new Error(`API请求失败: ${response.status} ${response.statusText}`);
    }
    
    const data = await response.json();
    console.log('API响应:', JSON.stringify(data, null, 2));
    
    if (data.success && data.data) {
      console.log(`\n✅ enableRegistration: ${data.data.enableRegistration}`);
      
      if (data.data.enableRegistration) {
        console.log('✅ 注册功能已启用');
      } else {
        console.log('❌ 注册功能已禁用');
      }
    } else {
      console.log('❌ API响应格式异常');
    }
    
    // 测试注册页面
    console.log('\n2. 测试注册页面...');
    const registerResponse = await fetch('http://localhost:3001/register');
    console.log(`注册页面状态码: ${registerResponse.status}`);
    
  } catch (error) {
    console.error('❌ 检查失败:', error.message);
  }
}

// 如果直接运行此脚本
if (require.main === module) {
  checkRegistrationConfig();
}

module.exports = { checkRegistrationConfig };