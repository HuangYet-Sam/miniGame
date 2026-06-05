import { workerData } from "worker_threads";

// 中文语言资源 - 仅包含静态UI文本
export const zhTranslations = {
  // 导航菜单
  nav: {
    home: "首页",
    contest: "赛况",
    voting: "投票",
    gallery: "作品展示",
    language: "English",
    admin: "管理控制台",
    about: "关于"
  },
  
  // 通用UI组件
  common: {
    handleBackToHome: '返回首页',
    loading: '加载中...',
    save: '保存',
    cancel: '取消',
    confirm: '确认',
    delete: '删除',
    edit: '编辑',
    add: '添加',
    search: '搜索',
    filter: '筛选',
    reset: '重置',
    submit: '提交',
    back: '返回',
    next: '下一步',
    previous: '上一步',
    close: '关闭',
    open: '打开',
    view: '查看',
    download: '下载',
    upload: '上传',
    refresh: '刷新',
    clear: '清空',
    select: '选择',
    selectFile: '选择文件',
    all: '全部',
    none: '无',
    yes: '是',
    no: '否',
    ok: '确定',
    apply: '应用',
    copy: '复制',
    paste: '粘贴',
    cut: '剪切',
    undo: '撤销',
    redo: '重做',
    help: '帮助',
    about: '关于',
    settings: '设置',
    profile: '个人资料',
    logout: '退出登录',
    login: '登录',
    register: '注册',
    home: '首页',
    dashboard: '仪表板',
    menu: '菜单',
    more: '更多',
    less: '收起',
    expand: '展开',
    collapse: '折叠',
    show: '显示',
    hide: '隐藏',
    enable: '启用',
    disable: '禁用',
    active: '活跃',
    inactive: '非活跃',
    online: '在线',
    offline: '离线',
    connected: '已连接',
    disconnected: '已断开',
    success: '成功',
    error: '错误',
    warning: '警告',
    info: '信息',
    notice: '通知',
    message: '消息',
    notification: '通知',
    alert: '提醒',
    confirm_delete: '确定要删除此项目吗？',
    operation_success: '操作成功完成',
    operation_failed: '操作失败',
    network_error: '网络错误，请重试',
    server_error: '服务器错误，请稍后再试',
    permission_denied: '权限不足',
    not_found: '未找到',
    invalid_input: '输入无效',
    required_field: '此字段为必填项',
    invalid_email: '邮箱地址无效',
    invalid_phone: '电话号码无效',
    password_too_short: '密码太短',
    password_mismatch: '密码不匹配',
    file_too_large: '文件太大',
    file_type_not_supported: '不支持的文件类型',
    upload_failed: '上传失败',
    download_failed: '下载失败',
    save_success: '保存成功',
    save_failed: '保存失败',
    delete_success: '删除成功',
    delete_failed: '删除失败',
    update_success: '更新成功',
    update_failed: '更新失败',
    create_success: '创建成功',
    create_failed: '创建失败',
    copy_success: '已复制到剪贴板',
    copy_failed: '复制失败',
    no_data: '暂无数据',
    no_results: '未找到结果',
    loading_more: '加载更多...',
    end_of_list: '已到底部',
    page_not_found: '页面未找到',
    coming_soon: '即将推出',
    under_maintenance: '维护中',
    try_again: '重试',
    contact_support: '联系支持',
    learn_more: '了解更多',
    get_started: '开始使用',
    sign_up: '注册',
    sign_in: '登录',
    sign_out: '退出',
    forgot_password: '忘记密码',
    reset_password: '重置密码',
    change_password: '修改密码',
    current_password: '当前密码',
    new_password: '新密码',
    confirm_password: '确认密码',
    email: '邮箱',
    username: '用户名',
    password: '密码',
    name: '姓名',
    first_name: '名',
    last_name: '姓',
    phone: '电话',
    address: '地址',
    city: '城市',
    country: '国家',
    date: '日期',
    time: '时间',
    datetime: '日期时间',
    today: '今天',
    yesterday: '昨天',
    tomorrow: '明天',
    this_week: '本周',
    last_week: '上周',
    next_week: '下周',
    this_month: '本月',
    last_month: '上月',
    next_month: '下月',
    this_year: '今年',
    last_year: '去年',
    next_year: '明年',
    userMenu: '用户菜单',
    userAvatar: '用户头像',
    admin: '管理员',
    adminConsole: '管理控制台',
    myWorks: '我的作品',
    logoutSuccess: '已成功登出',
    logoutFailed: '登出失败，请重试',
    pleaseLogin: '请先登录'
  },

  // 认证相关
  auth: {
    login: "登录",
    logout: "退出登录",
    register: "注册",
    email: "邮箱",
    phone: "手机号",
    password: "密码",
    confirmPassword: "确认密码",
    forgotPassword: "忘记密码？",
    rememberMe: "记住我",
    agreeTerms: "我已阅读并同意服务条款和隐私政策",
    loginSuccess: "登录成功",
    registerSuccess: "注册成功",
    loginError: "登录失败",
    registerError: "注册失败",
    passwordRequirements: "密码必须包含至少8个字符，包括大小写字母和数字",
    onlyMainlandChina: "目前仅支持中国大陆手机号",
    profile: "个人资料",
    dashboard: "控制台",
    welcome: "欢迎回来",
    loginHint: "请输入您的邮箱/手机号和密码登录",
    createAccount: "创建账户",
    registerHint: "请填写以下信息注册新账户",
    haveAccount: "已有账号？登录",
    noAccount: "没有账号？注册",
    loginProcessing: "登录中...",
    registerProcessing: "注册中..."
  },

  // 页面标题和基础标签
  page: {
    title: "关于比赛",
    subtitle: "探索创新，挑战极限",
    loading: "正在加载...",
    noActivity: "暂无活动信息",
    tryLater: "请稍后再试或联系管理员",
    latest: "最新赛季",
    classic: "经典回顾",
    partners: "合作伙伴",
    close: "关闭",
    explore: "探索更多",
    pleaseWait: "请稍候",
    loadingInfo: "正在加载活动信息",
    loadingActivity: "正在加载活动信息...",
    registrationTitle: "注册标题",
    qrCodeAlt: "二维码",
    registrationHint: "请扫描二维码注册",
    more: "更多精彩..."
  },

  // 投票功能UI
  voting: {
    title: "人气作品投票",
    subtitle: "为你喜爱的作品投票，见证人气冠军的诞生",
    participateVoting: "参与投票",
    totalVotes: "总投票数",
    remainingTime: "剩余时间",
    entries: "参赛作品",
    realTimeRanking: "实时排行榜",
    connected: "已连接",
    disconnected: "连接断开",
    connect: "连接",
    reconnect: "重新连接",
    checkingSystemStatus: "正在检查系统状态...",
    calculating: "计算中...",
    ended: "已结束",
    refresh: "刷新",
    refreshing: "刷新中...",
    dataUpdated: "数据更新成功",
    fetchError: "获取数据失败",
    days: "天",
    hours: "小时",
    unknownAuthor: "未知作者",
    manualRefresh: "手动刷新排行榜",
    voteNow: "立即投票",
    ranking: "实时排行榜",
    currentWorks: "当前参赛作品",
    searchPlaceholder: "搜索作品",
    viewAll: "查看全部",
    votes: "票数",
    trending: "趋势",
    refreshTitle: "刷新作品列表",
    entriesDisplay: "参赛作品展示",
    noRankingData: "暂无排名数据",
    noWorksFound: "未找到符合条件的作品",
    scrollToLoadMore: "向下滚动加载更多...",
    loadMore: "加载更多",
    allWorksDisplayed: "所有作品展示完毕",
    newVote: "{{title}} 获得了新的投票！",
    // categories配置已迁移到数据库ContestConfig中
    categories: {
      all: "全部"
    },
    status: {
      all: "全部",
      draft: "草稿",
      pending: "待审核",
      approved: "已通过",
      rejected: "已拒绝"
    }
  },

  // 历届作品展示UI
  pastWorks: {
    title: "历届优秀作品展示",
    subtitle: "探索历届竞赛的优秀作品，见证AI游戏技术的发展历程",
    all: "全部",
    allYears: "全部年份",
    year: "{{year}}年",
    searchPlaceholder: "搜索作品名称...",
    refreshTitle: "刷新作品列表",
    refreshDescription: "点击刷新按钮以获取最新的作品列表",
    noWorksFound: "未找到符合条件的作品",
    connected: "已连接",
    disconnected: "连接断开",
    connect: "连接",
    reconnect: "重新连接",
    checkingSystemStatus: "正在检查系统状态...",
    calculating: "计算中...",
    ended: "已结束",
    refresh: "刷新",
    refreshing: "刷新中...",
    dataUpdated: "数据更新成功",
    fetchError: "获取数据失败",
    allWorksDisplayed: "所有作品展示完毕",
    viewMore: "查看更多作品",
    viewLess: "收起作品列表",
    moreItems: "个作品",
    totalWorks: "总作品数",
    scrollToLoadMore: "向下滚动加载更多...",
    days: "天",
    hours: "小时",
    unknownAuthor: "未知作者"
  },

  // 赛事介绍UI标签
  compactInfo: {
    title: "赛事介绍",
    eventDescription: "活动描述",
    competitionTime: "比赛时间",
    competitionLocation: "比赛地点",
    judges: "评委阵容",
    timeline: "赛程安排",
    timelineSubtitle: "🎮 游戏赛程故事线",
    loadingJudges: "正在加载评委信息...",
    judgesDescription: "评委介绍",
    mysteryJudge: "神秘评委",
    topGameExpert: "顶级游戏专家",
    comingSoon: "即将揭晓",
    revealed: "已揭晓",
    authorityRating: "权威评分",
    expertBio: "专家简介",
    expertise: "专业领域",
    achievements: "主要成就",
    importantNotice: "重要提醒",
    expand: "🚀 点击解锁详情",
    collapse: "⚡ 点击收起信息",
    viewMore: "🎮 探索更多",
    unlockSecrets: "🔓 解锁秘密档案",
    hideSecrets: "🔒 隐藏秘密档案",
    showMore: "显示更多",
    showLess: "收起",
    phases: {
      registration: "报名阶段",
      submission: "提交阶段",
      review: "审核阶段",
      final: "决赛阶段",
      award: "奖励阶段",
      default: "默认阶段",
      current: "进行中",
      upcoming: "即将开始",
      completed: "已完成",
      cancelled: "已取消",
      postponed: "已延期"
    }
  },

  // 关于比赛UI
  about: {
    backgroundTitle: "比赛背景",
    backgroundDescription: "了解比赛的起源和发展历程",
    objectivesTitle: "比赛目标",
    objectivesDescription: "比赛目标说明",
    educationalValuesTitle: "教育价值",
    educationalValuesDescription: "教育价值说明",
    highlightsTitle: "突出展示",
    highlightsDescription: "突出展示说明"
  },

  // 组织机构UI
  organizers: {
    title: "组织机构",
    subtitle: "携手共创，共筑未来",
    organizer: "主办单位",
    undertakers: "承办单位"
  },

  // 作品展示UI
  gallery: {
    title: "优秀作品展示",
    subtitle: "历届获奖作品集锦",
    viewDetails: "查看详情"
  },

  // 英雄轮播UI
  hero: {
    qrCodePlaceholder: "二维码",
    stats: {
      prize: "总奖金",
      participants: "参赛者",
      countries: "国家地区",
      projects: "项目数",
      plays: "参与试玩人数",
      hours: "活动时长",
      winners: "获奖者",
      viewers: "观看人数"
    }
  },

  // 页脚UI
  footer: {
    rights: "版权所有",
    policy: "隐私政策",
    terms: "使用条款",
    contact: "联系我们",
    copyright: "© 2025 版权所有",
    organizer: "主办单位",
    undertaker: "承办单位",
    followUs: "关注我们",
    contactUs: "联系我们",
    socialPlatforms: {
      weixin: "微信",
      weibo: "微博",
      bilibili: "哔哩哔哩"
    },
    defaultOrganizer: "默认主办单位",
    defaultSiteName: "默认站点名称",
    defaultSiteDescription: "默认站点描述",
    defaultFooterDescription: "默认页脚描述",
    defaultContactEmail: "contact@example.com",
    defaultContactPhone: "+86 123-4567-8900",
    defaultContactAddress: "默认联系地址",
    defaultFooterText: "默认页脚文本",
    defaultFooterCopyright: "© 2025 版权所有",
    defaultIcp: "默认ICP备案号"
  },

  // 作品卡片UI
  workCard: {
    voting: '投票中...',
    vote: '投票',
    video: '视频',
    tryPlay: '试玩',
    statusLabel: '状态：',
    submitted: '提交：',
    selectPlayMode: '选择试玩方式：',
    onlinePlay: '在线试玩',
    directDownload: '直接下载',
    baiduPan: '百度网盘',
    aliPan: '阿里云盘',
    weiyun: '微云',
    cloudDownload: '网盘下载',
    noPlayLinks: '暂无可用的试玩或下载链接',
    promoVideo: ' - 宣传视频',
    views: '次观看',
    playTitle: '试玩 ',
    voteSuccess: '投票成功！',
    voteFailed: '投票失败',
    voteLimitReached: '今日投票次数已用完',
    voteSupportThanks: '感谢您的支持！',
    checkVotingFailed: '检查投票功能状态失败:',
    loginRequired: {
      title: '需要登录',
      message: '下载功能需要登录后才能使用，请先登录您的账户。',
      loginButton: '立即登录',
      cancel: '取消'
    },
    status: {
      pending: '审核中',
      approved: '已通过',
      rejected: '已拒绝',
      draft: '草稿',
      inactive: '未激活'
    }
  },

  // 预览相关UI
  preview: {
    title: "活动页面预览",
    heroPreview: "轮播预览",
    infoPreview: "活动信息预览",
    defaultTitle: "标题",
    defaultSubtitle: "副标题",
    defaultDescription: "描述内容",
    defaultCta: "行动按钮",
    defaultImageAlt: "预览图",
    eventInfo: "活动信息",
    eventTime: "活动时间",
    eventLocation: "举办地点",
    tbd: "待定",
    schedule: "赛程安排",
    inProgress: "进行中",
    judges: "专家评委团"
  },

  // 统计标签
  stats: {
    prize: "总奖金",
    participants: "参赛者",
    countries: "国家地区",
    projects: "项目数",
    plays: "参与试玩人数",
    hours: "活动时长",
    winners: "获奖者",
    viewers: "观看人数"
  },

  // 倒计时UI
  countdown: {
    title: "距离报名截止还有",
    subtitle: "不要错过这个机会！",
    days: "天",
    hours: "时",
    minutes: "分",
    seconds: "秒",
    deadline: "截止日期:",
    registered: "已有 1,247 人报名"
  },

  // 用户账户模块
  account: {
    title: "我的账户",
    // 作品参与角色
    programmer: "程序",
    artist: "美术",
    designer: "策划",
    works: {
      title: "我的作品",
      manageWorksDescription: "管理您提交的游戏作品",
      welcomeCreator: "欢迎来到您的作品中心",
      backToHome: "返回首页",
      creator: "天才创作者",
      gameCreation: "游戏上传",
      myWorks: "我的作品",
      tabs: {
        all: "全部作品",
        pending: "审核中",
        approved: "已通过",
        rejected: "已拒绝"
      },
      empty: {
        title: "还没有作品",
        description: "创建您的第一个游戏作品，展示您的创意和技术实力！",
        noPending: "没有审核中的作品",
        noApproved: "没有已通过的作品",
        noRejected: "没有被拒绝的作品"
      },
      stats: {
        totalWorks: "总作品数",
        totalViews: "总播放次数",
        totalVotes: "总投票数",
        totalPlays: "总试玩次数",
        totalViewsDesc: "您的作品总播放次数",
        totalVotesDesc: "您的作品获得的投票数",
        totalPlaysDesc: "您的作品被试玩的次数",
        rank: "第{{rank}}名",
        unranked: "未上榜",
        ranking: "排名"
      },
      actions: {
        create: "创建作品",
        createNew: "创建新作品",
        startCreate: "开始创建",
        confirmDelete: "确认删除"
      },
      errors: {
        fetchFailed: "获取作品失败，已加载本地数据",
        submissionDisabled: "作品提交功能暂时关闭，请稍后再试或联系管理员"
      },
      messages: {
        deleteSuccess: "作品已成功删除",
        deleteSuccessDev: "(开发模式) 作品已模拟删除"
      },
      dialogs: {
        create: {
          title: "创建新作品",
          description: "填写您的游戏作品信息，开始您的参赛之旅",
          clickToStart: "点击创建按钮开始",
          guidanceText: "您将被引导至作品创建页面"
        },
        delete: {
          title: "确认删除",
          description: "此操作不可撤销，删除后作品将永久消失",
          warning: "删除作品后，所有相关的数据和投票都将被永久删除，且无法恢复。",
          approvedWarning: "该作品已通过审核并发布，删除后将从展示列表中移除，可能会影响用户体验。",
          confirm: "您确定要删除这个作品吗？"
        }
      },
      cloudTypes: {
        default: "网盘下载",
        baidu: "百度网盘",
        aliyun: "阿里云盘",
        weiyun: "微云"
      },
      status: {
        draft: "草稿",
        pending: "审核中",
        rejected: "已拒绝",
        approved: "已通过",
        rejectedTitle: "审核未通过",
        rejectedMessage: "您的作品未通过审核，原因可能是：内容不符合规范、技术实现不完整或存在其他问题。请修改后重新提交。",
        rejectedFeedbackTitle: "审核反馈",
        rejectedFeedbackEmpty: "暂无具体审核反馈",
        pendingTitle: "审核中",
        pendingMessage: "您的作品正在审核中，我们会尽快处理，请耐心等待。审核通过后，您的作品将在平台上展示。",
        pendingNotice: "注意：审核期间不允许编辑或删除作品。仅草稿和被拒绝的作品可以编辑或删除。"
      }
    },
    profile: {
      title: "玩家资料",
      tabs: {
        basic: "基本信息",
        security: "账号安全"
      },
      sections: {
        playerInfo: "玩家信息",
        playerInfoDesc: "更新您的个人资料，展示您的游戏身份",
        accountSecurity: "账号安全",
        accountSecurityDesc: "保护您的游戏账号安全"
      },
      avatar: {
        title: "玩家头像",
        description: "上传一个代表您游戏风格的头像",
        requirements: "支持 JPG, PNG 格式，文件大小不超过 2MB"
      },
      form: {
        playerName: "玩家名称",
        playerNamePlaceholder: "输入您的游戏名称",
        email: "邮箱账号",
        emailReadonly: "邮箱地址不可修改",
        currentPassword: "当前密码",
        newPassword: "新密码",
        confirmPassword: "确认新密码",
        passwordRequirements: "密码必须包含至少8个字符，包括大小写字母和数字"
      },
      actions: {
        saving: "保存中...",
        saveChanges: "保存更改",
        updating: "更新中...",
        updatePassword: "更新密码"
      },
      errors: {
        loginExpired: "登录状态已过期，请重新登录",
        fetchFailed: "获取用户资料失败，使用本地数据",
        updateFailed: "更新失败，请稍后再试",
        passwordMismatch: "两次输入的新密码不一致",
        passwordUpdateFailed: "更新密码失败，请稍后再试",
        invalidFileType: "请上传图片文件",
        fileTooLarge: "图片大小不能超过2MB",
        avatarUploadFailed: "上传头像失败"
      },
      messages: {
        updateSuccess: "个人资料更新成功",
        passwordUpdateSuccess: "密码已更新成功",
        avatarUploadSuccess: "头像上传成功"
      },
      security: {
        tips: "安全提示",
        tip1: "定期更换密码可以提高账号安全性",
        tip2: "不要在多个网站使用相同的密码",
        tip3: "密码应包含字母、数字和特殊字符"
      },
    },
    login: {
      backToHome: "返回首页",
      adminAccessDenied: "您需要管理员权限才能访问管理控制台。请使用管理员账号登录。",
      title: "登录",
      adminTitle: "管理员登录",
      description: "输入您的账号信息登录系统",
      adminDescription: "请输入管理员账号和密码",
      form: {
        email: "邮箱",
        emailPlaceholder: "your@email.com",
        password: "密码",
        passwordPlaceholder: "••••••••",
        forgotPassword: "忘记密码?",
        loginButton: "登录",
        loggingIn: "登录中..."
      },
      messages: {
        loginSuccess: "登录成功！",
        loginFailed: "登录失败，请重试"
      },
      links: {
        noAccount: "还没有账号?",
        register: "注册"
      }
    },
    register: {
      backToHome: "返回首页",
      checkingStatus: "检查系统状态...",
      disabled: {
        title: "注册功能暂时关闭",
        message: "管理员已暂时关闭用户注册功能，请稍后再试或联系管理员。"
      },
      title: "注册",
      description: "创建您的账号参与游戏开发大赛",
      form: {
        name: "用户名",
        namePlaceholder: "你的真实姓名",
        email: "邮箱",
        emailPlaceholder: "your@email.com",
        password: "密码",
        passwordPlaceholder: "••••••••",
        confirmPassword: "确认密码",
        registerButton: "注册",
        registering: "注册中..."
      },
      messages: {
        passwordMismatch: "两次输入的密码不一致",
        registerSuccess: "注册成功！",
        registerFailed: "注册失败，请重试",
        autoLoginFailed: "注册成功，但自动登录失败"
      },
      links: {
        hasAccount: "已有账号?",
        login: "登录"
      }
    }
  },


  // 管理后台UI
  admin: {
    dashboard: "管理控制台",
    users: "用户管理",
    works: "作品管理",
    voting: "投票管理",
    contest: "比赛管理",
    settings: "系统设置",
    translation: "翻译管理",
    statistics: "数据统计",
    logs: "操作日志",
    backup: "数据备份",
    import: "数据导入",
    export: "数据导出",
    cache: "缓存管理",
    cleanup: "清理缓存",
    maintenance: "系统维护"
  },
  works: {
    // Common
    back: "返回",
    cancel: "取消",
    save: "保存",
    submit: "提交",
    delete: "删除",
    replace: "替换",
    upload: "上传",
    uploading: "上传中...",
    saving: "保存中...",
    submitting: "提交中...",
    selectFile: "选择文件",
    
    
    // Page Titles
    editWork: "编辑作品",
    createWork: "创建新作品",
    createNewWork: "创建新作品",
    titlePlaceholder: "请输入作品标题",
    myWorks: "我的作品",
    gameCreation: "游戏创作",
    
    // Layout Page
    backToHome: "返回首页",
    welcomeCreator: "欢迎来到创作中心",
    creator: "创作中心",
    manageWorksDescription: "管理您的比赛作品，展示您的创意和技能",
    
    // Feature Disabled
    featureDisabled: "作品提交功能暂时关闭",
    featureDisabledDescription: "管理员已暂时关闭作品提交功能，无法编辑作品。请稍后再试或联系管理员。",
    featureDisabledDescriptionNew: "管理员已暂时关闭作品提交功能。请稍后再试或联系管理员。",
    backToWorksList: "返回作品列表",

    loading: {
      workData: "加载作品数据...",
      userInfo: "加载用户信息...",
      form: "准备表单...",
      systemStatus: "检查系统状态...",
    },

    // Error States
    loginExpired: "登录会话已过期",
    loginExpiredDescription: "请重新登录后再创建作品",
    goToLogin: "前往登录",
    errorOccurred: "发生错误",
    retry: "重试",
    refreshPage: "刷新页面",
    pleaseNote: "注意：",
    
    // Form Validation Errors
    errors: {
      titleRequired: "请输入作品标题",
      categoryRequired: "请选择作品分类",
      descriptionRequired: "请输入作品描述",
      cloudLinkRequired: "请输入云存储链接",
      gameFileRequired: "请上传游戏文件",
      cloudTypeRequired: "请选择云存储类型",
      cloudLinkInvalid: "无效的云存储链接",
      gameFileInvalid: "无效的游戏文件",
      cloudTypeInvalid: "无效的云存储类型",
      submitFailed: "提交失败",
      submitReviewFailed: "提交审核失败",
      uploadFailed: "上传失败",
      uploadDirectoryPermission: "服务器目录权限不足，请联系管理员",
      uploadDiskSpaceFull: "服务器存储空间不足，请稍后再试",
      uploadFileHandleLimit: "服务器文件句柄不足，请稍后再试",
      uploadNetworkError: "网络连接不稳定，请重试",
      gameSizeLimit: "游戏文件大小不能超过500MB",
      imageSizeLimit: "图片大小不能超过5MB",
      videoSizeLimit: "视频大小不能超过500MB",
      pleaseUploadImageFile: "请上传图片文件",
      pleaseUploadVideoFile: "请上传视频文件",
      pleaseUploadGameFile: "请上传游戏文件",
      coverImageRequired: "请上传作品封面图片",
      promoVideoRequired: "请上传宣传视频",
      imageRequired: "请上传作品封面图片",
      videoRequired: "请上传宣传视频",
      uploadImageFileOnly: "请只上传图片文件",
      uploadVideoFileOnly: "请只上传视频文件",
      teamMemberNameRequired: "的姓名不能为空",
      teamMemberRoleRequired: "的参与角色不能为空",
      teamMemberTeamTypeRequired: "的队伍类型不能为空",
      teamMemberCollegeRequired: "的学院不能为空",
      teamMemberClassRequired: "的班级不能为空",
      teamMemberRequired: "请至少添加一个团队成员"
    },
    editAfterSubmitNote: "提交后的作品无法编辑",
    submitReviewNote: "提交后的作品无法再进行编辑",
    submitReviewWarning: "提醒",
    confirmSubmitReview: "确认提交审核",
    uploadCoverImage: "上传封面图片",
    coverImageRequirements: "封面图片要求：1280x720，宽高比16:9",

    promoVideo: "宣传视频",
    promoVideoDescription: "上传宣传视频（推荐尺寸：1280x720，宽高比16:9）",
    uploadPromoVideo: "上传宣传视频",
    videoRequirements: "视频要求：1280x720，宽高比16:9",

    // Upload Success Messages
    coverUploadSuccess: "封面图片上传成功",
    videoUploadSuccess: "视频上传成功",
    gameFileUploadSuccess: "游戏文件上传成功",
    
    // Submit Success Messages
    draftSaved: "作品已保存为草稿",
    draftUpdated: "作品草稿已更新",
    workSubmitted: "作品已提交审核！",
    workResubmitted: "作品已重新提交审核！",
    
    // Submit Failure Messages
    createFailed: "创建失败",
    updateFailed: "更新失败",
    submitFailed: "提交失败",
    workIdNotProvided: "作品ID未提供",
    getWorkInfoFailed: "获取作品信息失败",
    loadWorkDataFailed: "加载作品数据失败",
    submitReviewFailed: "提交审核失败",
    
    // Basic Info Card
    basicInfo: "作品基本信息",
    basicInfoDescription: "填写您作品的基本信息",
    basicInfoDescriptionEdit: "修改您作品的基本信息",
    basicInfoDescriptionNew: "填写作品的基本信息",
    descriptionPlaceholderNew: "详细描述您的作品，包括游戏玩法、主题整合等",
    workTitle: "作品标题",
    workTitlePlaceholder: "输入作品标题",
    workCategory: "作品分类",
    selectCategory: "选择作品分类",
    workDescription: "作品描述",
    workDescriptionPlaceholder: "详细描述您的作品，包括游戏玩法、主题整合等",
    workDescriptionPlaceholderEdit: "详细描述您的作品，包括游戏玩法、功能介绍等",
    thirdPartyResources: "第三方资源使用和来源",
    thirdPartyResourcesPlaceholder: "请详细描述您使用的第三方资源，包括比例和来源，例如：艺术资源30%（Asset Store），音效资源20%（Freesound.org）",
    aiResources: "AI资源使用和应用",
    aiResourcesPlaceholder: "请详细描述您使用的AI生成资源，包括比例和应用，例如：背景图片15%（Midjourney生成后手动修改），对话10%（ChatGPT生成后手动编辑）",
    
    // Cover Image Card
    coverImage: "封面图片",
    coverImageDescription: "上传作品封面图片（推荐尺寸：1280x720，宽高比16:9）",
    coverPreview: "封面预览",
    clickOrDragUploadCover: "点击或拖动上传封面图片",
    coverImageFormats: "推荐尺寸：1280x720（16:9），支持JPG、PNG、WEBP、GIF、SVG（最大5MB）",
    
    // Video Upload Card
    promotionalVideo: "宣传视频",
    promotionalVideoDescription: "上传作品宣传视频（推荐时长：1-3分钟，最大500MB）",
    clickOrDragUploadVideo: "点击或拖动上传宣传视频",
    videoFormats: "支持MP4、WebM、OGG（最大500MB）",
    
    // Team Members Card
    teamMembers: "团队成员",
    teamMembersDescription: "添加参与开发的团队成员",
    member: "成员",
    memberName: "姓名",
    memberNamePlaceholder: "成员真实姓名",
    realName: "姓名",
    realNamePlaceholder: "成员真实姓名",
    teamType: "团队类型",
    selectTeamType: "选择团队类型",
    internalTeam: "华商团队",
    externalTeam: "外部团队",
    college: "学院",
    collegePlaceholder: "e.g.: 人工智能学院",
    class: "班级",
    classPlaceholder: "e.g.: 人工智能2201班",
    role: "角色",
    selectRole: "选择角色",
    addTeamMember: "添加团队成员",
    removeTeamMember: "移除团队成员",
    participationRole: "作品参与角色",
    
    // Link Resources Card
    linkResources: "链接资源",
    linkResourcesDescription: "添加作品相关的链接资源",
    demoUrl: "演示链接",
    demoUrlPlaceholder: "e.g.: https://example.com/play",
    playLink: "试玩链接",
    playLinkPlaceholder: "e.g.: https://example.com/play",
    cloudLinkPlaceholder: "e.g.: https://pan.baidu.com/s/xxx",
    gameFileUpload: "游戏文件上传",
    gameFileUploaded: "游戏文件上传成功",
    clickOrDragUploadGame: "点击或拖动上传游戏文件",
    clickOrDragGameFile: "点击或拖动上传游戏文件",
    gameFileFormats: "支持ZIP、RAR、7Z和其他压缩文件（最大500MB）",
    cloudUrl: "云存储链接",
    cloudUrlPlaceholder: "e.g.: https://pan.baidu.com/s/xxx",
    cloudType: "云存储类型",
    selectCloudType: "选择云存储类型",
    cloudTypeDescription: "选择您使用的云存储类型",
    cloudTypePlaceholder: "e.g.: 百度云盘",
    
    // Submit Buttons
    saveAsDraft: "保存为草稿",
    submitForReview: "提交审核",
    updateAndSubmit: "更新并提交审核",
    updateAndSubmitReview: "更新并提交审核",

    
    // Confirmation Dialog
    confirmSubmitTitle: "确认提交审核",
    confirmSubmitDescription: "作品提交审核后将进入审核流程",
    submitNotice: "请注意：",
    submitWarning: "作品提交审核后，作品将进入审核流程，审核结果将通过邮件通知您。",
    submitWarningDetail: "如果您需要在提交审核后修改作品，请等待审核结束或被拒绝后再进行修改。",
    confirmSubmitQuestion: "您确定要提交审核吗？",
    confirmSubmit: "确认提交",
    confirmSubmitCancel: "取消",
    submitReviewDescription: "说明：提交审核后的作品无法编辑",
    submitReviewNote: "提交后的作品无法再进行编辑",
    
    // Role Types
    programmer: "编程",
    artist: "美术",
    designer: "策划",
    
    // Cloud Types
    uploadGameFile: "上传游戏文件",
    gameFileRequirements: "游戏文件要求：ZIP、RAR、7Z和其他压缩文件（最大500MB）",
    gamePackageUpload: "游戏包上传",
    cloudLink: "云存储链接",
    baiduyun: "百度云盘",
    aliyun: "阿里云盘",
    weiyun: "微云",
    other: "其他云盘",
    success: {
      coverImageUploaded: "封面图片上传成功",
      videoUploaded: "视频上传成功",
      gameFileUploaded: "游戏文件上传成功",
      workSubmitted: "作品提交成功",
      workResubmitted: "作品已重新提交审核！",
      draftSaved: "草稿已保存",
    }
  }
};