import { connect } from "http2";

// English language resources - Static UI text only
export const enTranslations = {
  // Navigation menu
  nav: {
    home: "Home",
    contest: "Contest",
    voting: "Voting",
    gallery: "Gallery",
    language: "中文",
    admin: "Admin Console",
    about: "About"
  },
  
  // Common UI components
  common: {
    selectFile: "Select File",
    handleBackToHome: 'Back to Home',
    loading: 'Loading...',
    save: 'Save',
    cancel: 'Cancel',
    confirm: 'Confirm',
    delete: 'Delete',
    edit: 'Edit',
    add: 'Add',
    search: 'Search',
    filter: 'Filter',
    reset: 'Reset',
    submit: 'Submit',
    back: 'Back',
    next: 'Next',
    previous: 'Previous',
    close: 'Close',
    open: 'Open',
    view: 'View',
    download: 'Download',
    upload: 'Upload',
    refresh: 'Refresh',
    clear: 'Clear',
    select: 'Select',
    all: 'All',
    none: 'None',
    yes: 'Yes',
    no: 'No',
    ok: 'OK',
    apply: 'Apply',
    copy: 'Copy',
    paste: 'Paste',
    cut: 'Cut',
    undo: 'Undo',
    redo: 'Redo',
    help: 'Help',
    about: 'About',
    settings: 'Settings',
    profile: 'Profile',
    logout: 'Logout',
    login: 'Login',
    register: 'Register',
    home: 'Home',
    dashboard: 'Dashboard',
    menu: 'Menu',
    more: 'More',
    less: 'Less',
    expand: 'Expand',
    collapse: 'Collapse',
    show: 'Show',
    hide: 'Hide',
    enable: 'Enable',
    disable: 'Disable',
    active: 'Active',
    inactive: 'Inactive',
    online: 'Online',
    offline: 'Offline',
    connected: 'Connected',
    disconnected: 'Disconnected',
    success: 'Success',
    error: 'Error',
    warning: 'Warning',
    info: 'Info',
    notice: 'Notice',
    message: 'Message',
    notification: 'Notification',
    alert: 'Alert',
    confirm_delete: 'Are you sure you want to delete this item?',
    operation_success: 'Operation completed successfully',
    operation_failed: 'Operation failed',
    network_error: 'Network error, please try again',
    server_error: 'Server error, please try again later',
    permission_denied: 'Permission denied',
    not_found: 'Not found',
    invalid_input: 'Invalid input',
    required_field: 'This field is required',
    invalid_email: 'Invalid email address',
    invalid_phone: 'Invalid phone number',
    password_too_short: 'Password is too short',
    password_mismatch: 'Passwords do not match',
    file_too_large: 'File is too large',
    file_type_not_supported: 'File type not supported',
    upload_failed: 'Upload failed',
    download_failed: 'Download failed',
    save_success: 'Saved successfully',
    save_failed: 'Save failed',
    delete_success: 'Deleted successfully',
    delete_failed: 'Delete failed',
    update_success: 'Updated successfully',
    update_failed: 'Update failed',
    create_success: 'Created successfully',
    create_failed: 'Create failed',
    copy_success: 'Copied to clipboard',
    copy_failed: 'Copy failed',
    no_data: 'No data',
    no_results: 'No results found',
    loading_more: 'Loading more...',
    end_of_list: 'End of list',
    page_not_found: 'Page not found',
    coming_soon: 'Coming soon',
    under_maintenance: 'Under maintenance',
    try_again: 'Try again',
    contact_support: 'Contact support',
    learn_more: 'Learn more',
    get_started: 'Get started',
    sign_up: 'Sign up',
    sign_in: 'Sign in',
    sign_out: 'Sign out',
    forgot_password: 'Forgot password',
    reset_password: 'Reset password',
    change_password: 'Change password',
    current_password: 'Current password',
    new_password: 'New password',
    confirm_password: 'Confirm password',
    email: 'Email',
    username: 'Username',
    password: 'Password',
    name: 'Name',
    first_name: 'First name',
    last_name: 'Last name',
    phone: 'Phone',
    address: 'Address',
    city: 'City',
    country: 'Country',
    date: 'Date',
    time: 'Time',
    datetime: 'Date time',
    today: 'Today',
    yesterday: 'Yesterday',
    tomorrow: 'Tomorrow',
    this_week: 'This week',
    last_week: 'Last week',
    next_week: 'Next week',
    this_month: 'This month',
    last_month: 'Last month',
    next_month: 'Next month',
    this_year: 'This year',
     last_year: 'Last year',
     next_year: 'Next year',
     userMenu: 'User Menu',
     userAvatar: 'User Avatar',
     admin: 'Administrator',
     adminConsole: 'Admin Console',
     myWorks: 'My Works',
     logoutSuccess: 'Successfully logged out',
     logoutFailed: 'Logout failed, please try again',
     pleaseLogin: 'Please log in first'
   },

  // Authentication related
  auth: {
    login: "Login",
    logout: "Logout",
    register: "Register",
    email: "Email",
    phone: "Phone",
    password: "Password",
    confirmPassword: "Confirm Password",
    forgotPassword: "Forgot Password?",
    rememberMe: "Remember Me",
    agreeTerms: "I have read and agree to the Terms of Service and Privacy Policy",
    loginSuccess: "Login successful",
    registerSuccess: "Registration successful",
    loginError: "Login failed",
    registerError: "Registration failed",
    passwordRequirements: "Password must contain at least 8 characters, including uppercase and lowercase letters and numbers",
    onlyMainlandChina: "Currently only supports mainland China phone numbers",
    profile: "Profile",
    dashboard: "Dashboard",
    welcome: "Welcome back",
    loginHint: "Please enter your email/phone and password to login",
    createAccount: "Create Account",
    registerHint: "Please fill in the following information to register a new account",
    haveAccount: "Already have an account? Login",
    noAccount: "Don't have an account? Register",
    loginProcessing: "Logging in...",
    registerProcessing: "Registering..."
  },

  // Page titles and basic labels
  page: {
    title: "About Contest",
    subtitle: "Explore Innovation, Challenge Limits",
    loading: "Loading...",
    noActivity: "No activity information",
    tryLater: "Please try again later or contact administrator",
    latest: "Latest Season",
    classic: "Classic Review",
    partners: "Partners",
    close: "Close",
    explore: "Explore More",
    pleaseWait: "Please wait",
    loadingInfo: "Loading activity information",
    loadingActivity: "Loading activity information...",
    registrationTitle: "Registration Title",
    qrCodeAlt: "QR Code",
    registrationHint: "Please scan the QR code to register",
    more: "More..."
  },

  // Voting functionality UI
  voting: {
    title: "Popular Works Voting",
    subtitle: "Vote for your favorite works and witness the birth of the popularity champion",
    participateVoting: "Participate in Voting",
    totalVotes: "Total Votes",
    remainingTime: "Remaining Time",
    entries: "Contest Entries",
    realTimeRanking: "Real-time Ranking",
    connected: "Connected",
    disconnected: "Disconnected",
    reconnect: "Reconnect",
    checkingSystemStatus: "Checking system status...",
    calculating: "Calculating...",
    ended: "Ended",
    refresh: "Refresh",
    refreshing: "Refreshing...",
    dataUpdated: "Data updated successfully",
    fetchError: "Failed to fetch data",
    days: "Days",
    hours: "Hours",
    unknownAuthor: "Unknown Author",
    manualRefresh: "Manual refresh ranking",
    voteNow: "Vote Now",
    ranking: "Real-time Ranking",
    currentWorks: "Current Contest Works",
    searchPlaceholder: "Search works",
    viewAll: "View All",
    votes: "Votes",
    trending: "Trending",
    refreshTitle: "Refresh works list",
    entriesDisplay: "Contest entries display",
    noRankingData: "No ranking data",
    noWorksFound: "No works found matching criteria",
    scrollToLoadMore: "Scroll down to load more...",
    loadMore: "Load more",
    allWorksDisplayed: "All works displayed",
    newVote: "{{title}} received a new vote!",
    // categories配置已迁移到数据库ContestConfig中
    categories: {
      all: "All"
    },
    status: {
      all: "All",
      draft: "Draft",
      pending: "Pending",
      approved: "Approved",
      rejected: "Rejected"
    }
  },

  // Past works gallery UI
  pastWorks: {
    title: "Past Excellent Works Gallery",
    subtitle: "Explore excellent works from past competitions and witness the development of AI game technology",
    all: "All",
    allYears: "All Years",
    year: "Year {{year}}",
    searchPlaceholder: "Search work titles...",
    refreshTitle: "Refresh works list",
    refreshDescription: "Click refresh button to get the latest works list",
    noWorksFound: "No works found matching criteria",
    allWorksDisplayed: "All works displayed",
    viewMore: "View More Works",
    viewLess: "Collapse List",
    moreItems: "more works",
    totalWorks: "Total Works",
    scrollToLoadMore: "Scroll down to load more...",
    refresh: "Refresh",
    connect: "Connect",
    connected: "Connected",
    disconnected: "Disconnected",
    reconnect: "Reconnect",
    checkingSystemStatus: "Checking system status...",
    calculating: "Calculating...",
    ended: "Ended",
    refreshing: "Refreshing...",
    dataUpdated: "Data updated successfully",
    fetchError: "Failed to fetch data",
    days: "Days",
    hours: "Hours",
    unknownAuthor: "Unknown Author",
  },

  // Contest introduction UI labels
  compactInfo: {
    title: "Contest Introduction",
    eventDescription: "Event Description",
    judgesDescription: "Judges Description",
    competitionTime: "Competition Time",
    competitionLocation: "Competition Location",
    judges: "Judges Panel",
    timeline: "Timeline",
    timelineSubtitle: "🎮 Game Competition Timeline",
    loadingJudges: "Loading judges information...",
    mysteryJudge: "Mystery Judge",
    topGameExpert: "Top Game Expert",
    comingSoon: "Coming Soon",
    revealed: "Revealed",
    authorityRating: "Authority Rating",
    expertBio: "Expert Bio",
    expertise: "Expertise",
    achievements: "Main Achievements",
    importantNotice: "Important Notice",
    expand: "🚀 Unlock Details",
    collapse: "⚡ Pack Info",
    viewMore: "🎮 Explore More",
    unlockSecrets: "🔓 Unlock Secret Files",
    hideSecrets: "🔒 Hide Secret Files",
    showMore: "Show More",
    showLess: "Show Less",
    phases: {
      registration: "Registration Phase",
      submission: "Submission Phase",
      review: "Review Phase",
      final: "Final Phase",
      award: "Award Phase",
      default: "Default Phase",
      upcoming: "Upcoming Phase",
      completed: "Completed Phase",
      cancelled: "Cancelled Phase",
      postponed: "Postponed Phase"
    }
  },

  // About Contest UI
  about: {
    backgroundTitle: "Contest Background",
    backgroundDescription: "Contest Background Description",
    objectivesTitle: "Contest Objectives",
    objectivesDescription: "Contest Objectives Description",
    educationalValuesTitle: "Educational Values",
    educationalValuesDescription: "Educational Values Description",
    highlightsTitle: "Highlights",
    highlightsDescription: "Highlights Description"
  },

  // Organizers UI
  organizers: {
    title: "Organizers",
    subtitle: "Working Together, Building the Future",
    organizer: "Organizer",
    undertakers: "Undertakers"
  },

  // Gallery UI
  gallery: {
    title: "Excellent Works Gallery",
    subtitle: "Collection of award-winning works from past years",
    viewDetails: "View Details"
  },

  // Hero carousel UI
  hero: {
    qrCodePlaceholder: "QR Code",
    stats: {
      prize: "Total Prize",
      participants: "Participants",
      countries: "Countries",
      projects: "Projects",
      plays: "Players",
      hours: "Event Hours",
      winners: "Winners",
      viewers: "Viewers"
    }
  },

  // Footer UI
  footer: {
    rights: "All Rights Reserved",
    policy: "Privacy Policy",
    terms: "Terms of Use",
    contact: "Contact Us",
    copyright: "© 2025 All Rights Reserved",
    organizer: "Organizer",
    undertaker: "Undertaker",
    followUs: "Follow Us",
    contactUs: "Contact Us",
    socialPlatforms: {
      weixin: "WeChat",
      weibo: "Weibo",
      bilibili: "Bilibili"
    },
    defaultOrganizer: "Default Organizer",
    defaultSiteName: "Default Site Name",
    defaultSiteDescription: "Default Site Description",
    defaultFooterDescription: "Default Footer Description",
    defaultContactEmail: "contact@example.com",
    defaultContactPhone: "+86 123-4567-8900",
    defaultContactAddress: "Default Contact Address",
    defaultFooterText: "Default Footer Text",
    defaultFooterCopyright: "© 2025 All Rights Reserved",
    defaultIcp: "Default ICP Number"
  },

  // Work card UI
  workCard: {
    voting: 'Voting...',
    vote: 'Vote',
    video: 'Video',
    tryPlay: 'Try Play',
    statusLabel: 'Status: ',
    submitted: 'Submitted: ',
    selectPlayMode: 'Select play mode:',
    onlinePlay: 'Online Play',
    directDownload: 'Direct Download',
    baiduPan: 'Baidu Pan',
    aliPan: 'Ali Pan',
    weiyun: 'Weiyun',
    cloudDownload: 'Cloud Download',
    noPlayLinks: 'No available play or download links',
    promoVideo: ' - Promo Video',
    views: ' views',
    playTitle: 'Play ',
    voteSuccess: 'Vote successful! ',
    voteFailed: 'Vote failed',
    voteLimitReached: 'Daily vote limit reached',
    voteSupportThanks: 'Thank you for your support!',
    checkVotingFailed: 'Failed to check voting status:',
    loginRequired: {
      title: 'Login Required',
      message: 'Download feature requires login. Please sign in to your account first.',
      loginButton: 'Sign In',
      cancel: 'Cancel'
    },
    status: {
      pending: 'Pending',
      approved: 'Approved',
      rejected: 'Rejected',
      draft: 'Draft',
      inactive: 'Inactive'
    }
  },

  // Preview related UI
  preview: {
    title: "Activity Page Preview",
    heroPreview: "Carousel Preview",
    infoPreview: "Activity Info Preview",
    defaultTitle: "Title",
    defaultSubtitle: "Subtitle",
    defaultDescription: "Description content",
    defaultCta: "Action Button",
    defaultImageAlt: "Preview Image",
    eventInfo: "Event Information",
    eventTime: "Event Time",
    eventLocation: "Event Location",
    tbd: "TBD",
    schedule: "Schedule",
    inProgress: "In Progress",
    judges: "Expert Judges Panel"
  },

  // Statistics labels
  stats: {
    prize: "Total Prize",
    participants: "Participants",
    countries: "Countries",
    projects: "Projects",
    plays: "Players",
    hours: "Event Hours",
    winners: "Winners",
    viewers: "Viewers"
  },

  // Countdown UI
  countdown: {
    title: "Time remaining until registration deadline",
    subtitle: "Don't miss this opportunity!",
    days: "Days",
    hours: "Hours",
    minutes: "Minutes",
    seconds: "Seconds",
    deadline: "Deadline:",
    registered: "1,247 people have registered"
  },

  // User Account Module
  account: {
    title: "My Account",
    programmer: "Programmer",
    artist: "Artist",
    designer: "Designer",
    works: {
      title: "My Games",
      manageWorksDescription: "Manage your submitted game works",
      welcomeCreator: "Welcome to your work center",
      backToHome: "Back to home",
      creator: "Genius Creators",
      gameCreation: "Game Upload",
      myWorks: "My Games",
      tabs: {
        all: "All Games",
        pending: "Pending",
        approved: "Approved",
        rejected: "Rejected"
      },
      empty: {
        title: "No Games Submitted",
        description: "Create your first game work to showcase your creative and technical skills!",
        noPending: "No pending games",
        noApproved: "No approved games",
        noRejected: "No rejected games"
      },
      stats: {
        totalWorks: "Total Games",
        totalViews: "Total Views",
        totalVotes: "Total Votes",
        totalPlays: "Total Plays",
        totalViewsDesc: "Total views of your games",
        totalVotesDesc: "Total votes received by your games",
        totalPlaysDesc: "Total times your games have been played",
        rank: "Rank {{rank}}",
        unranked: "Unranked",
        ranking: "Ranking"
      },
      actions: {
        create: "Create Game",
        createNew: "Create New Game",
        startCreate: "Start Creating",
        confirmDelete: "Confirm Delete"
      },
      errors: {
        fetchFailed: "Failed to fetch games, local data loaded",
        submissionDisabled: "Game submission is temporarily disabled, please try again later or contact the administrator"
      },
      messages: {
        deleteSuccess: "Game deleted successfully",
        deleteSuccessDev: "(Development Mode) Game simulated deleted"
      },
      dialogs: {
        create: {
          title: "Create New Game",
          description: "Fill in your game work information to start your competition journey",
          clickToStart: "Click the create button to start",
          guidanceText: "You will be guided to the game creation page"
        },
        delete: {
          title: "Confirm Delete",
          description: "This action is irreversible, and the work will be permanently deleted",
          warning: "After deleting the work, all related data and votes will be permanently deleted and cannot be restored.",
          approvedWarning: "The work has been approved and published, and it will be removed from the display list. This may affect user experience.",
          confirm: "Are you sure you want to delete this work?"
        }
      },
      cloudTypes: {
        default: "Cloud Download",
        baidu: "Baidu Pan",
        aliyun: "Aliyun Pan",
        weiyun: "Weiyun"
      },
      status: {
        draft: "Draft",
        pending: "Pending",
        rejected: "Rejected",
        approved: "Approved",
        rejectedTitle: "Review Rejected",
        rejectedMessage: "Your work has not been approved, and the reason may be: the content does not meet the specifications, the technical implementation is incomplete, or there are other issues. Please modify and resubmit.",
        rejectedFeedbackTitle: "Review Feedback",
        rejectedFeedbackEmpty: "No specific review feedback available",
        pendingTitle: "Pending",
        pendingMessage: "Your work is being reviewed, and we will process it as soon as possible. Please be patient and wait. After approval, your work will be displayed on the platform.",
        pendingNotice: "Note: During the review process, you are not allowed to edit or delete the work. Only draft and rejected works can be edited or deleted."
      }
    },
    profile: {
      title: "Player Profile",
      tabs: {
        basic: "Basic Info",
        security: "Account Security"
      },
      sections: {
        playerInfo: "Player Information",
        playerInfoDesc: "Update your personal profile and showcase your gaming identity",
        accountSecurity: "Account Security",
        accountSecurityDesc: "Protect your gaming account security"
      },
      avatar: {
        title: "Player Avatar",
        description: "Upload an avatar that represents your gaming style",
        requirements: "Supports JPG, PNG formats, file size not exceeding 2MB"
      },
      form: {
        playerName: "Player Name",
        playerNamePlaceholder: "Enter your gaming name",
        email: "Email Account",
        emailReadonly: "Email address cannot be modified",
        currentPassword: "Current Password",
        newPassword: "New Password",
        confirmPassword: "Confirm New Password",
        passwordRequirements: "Password must contain at least 8 characters, including uppercase and lowercase letters and numbers"
      },
      actions: {
        saving: "Saving...",
        saveChanges: "Save Changes",
        updating: "Updating...",
        updatePassword: "Update Password"
      },
      errors: {
        loginExpired: "Login session has expired, please log in again",
        fetchFailed: "Failed to fetch user profile, using local data",
        updateFailed: "Update failed, please try again later",
        passwordMismatch: "The two new passwords entered do not match",
        passwordUpdateFailed: "Failed to update password, please try again later",
        invalidFileType: "Please upload an image file",
        fileTooLarge: "Image size cannot exceed 2MB",
        avatarUploadFailed: "Failed to upload avatar"
      },
      messages: {
        updateSuccess: "Profile updated successfully",
        passwordUpdateSuccess: "Password updated successfully",
        avatarUploadSuccess: "Avatar uploaded successfully"
      },
      security: {
        tips: "Security Tips",
        tip1: "Regularly changing passwords can improve account security",
        tip2: "Do not use the same password on multiple websites",
        tip3: "Passwords should contain letters, numbers and special characters"
      }
    },
    login: {
      backToHome: "Back to Home",
      adminAccessDenied: "You need administrator privileges to access the management console. Please log in with an administrator account.",
      title: "Login",
      adminTitle: "Administrator Login",
      description: "Enter your account information to log in to the system",
      adminDescription: "Please enter administrator account and password",
      form: {
        email: "Email",
        emailPlaceholder: "your@email.com",
        password: "Password",
        passwordPlaceholder: "••••••••",
        forgotPassword: "Forgot password?",
        loginButton: "Login",
        loggingIn: "Logging in..."
      },
      messages: {
        loginSuccess: "Login successful!",
        loginFailed: "Login failed, please try again"
      },
      links: {
        noAccount: "Don't have an account?",
        register: "Register"
      }
    },
    register: {
      backToHome: "Back to Home",
      checkingStatus: "Checking system status...",
      disabled: {
        title: "Registration Temporarily Disabled",
        message: "The administrator has temporarily disabled user registration. Please try again later or contact the administrator."
      },
      title: "Register",
      description: "Create your account to participate in the game development contest",
      form: {
        name: "Username",
        namePlaceholder: "Your real name",
        email: "Email",
        emailPlaceholder: "your@email.com",
        password: "Password",
        passwordPlaceholder: "••••••••",
        confirmPassword: "Confirm Password",
        registerButton: "Register",
        registering: "Registering..."
      },
      messages: {
        passwordMismatch: "The two passwords entered do not match",
        registerSuccess: "Registration successful!",
        registerFailed: "Registration failed, please try again",
        autoLoginFailed: "Registration successful, but automatic login failed"
      },
      links: {
        hasAccount: "Already have an account?",
        login: "Login"
      }
    }
  },


  // Admin backend UI
  admin: {
    dashboard: "Admin Dashboard",
    users: "User Management",
    works: "Works Management",
    voting: "Voting Management",
    contest: "Contest Management",
    settings: "System Settings",
    translation: "Translation Management",
    statistics: "Data Statistics",
    logs: "Operation Logs",
    backup: "Data Backup",
    import: "Data Import",
    export: "Data Export",
    cache: "Cache Management",
    cleanup: "Cache Cleanup",
    maintenance: "System Maintenance"
  },

  works: {
    // Common
    back: "Back",
    cancel: "Cancel",
    save: "Save",
    submit: "Submit",
    delete: "Delete",
    replace: "Replace",
    upload: "Upload",
    uploading: "Uploading...",
    saving: "Saving...",
    submitting: "Submitting...",
    loading: "Loading...",
    selectFile: "Select File",
    
    // Page Titles
    editWork: "Edit Work",
    createWork: "Create New Work",
    myWorks: "My Works",
    createNewWork: "Create New Work",
    gameCreation: "Game Creation",
    titlePlaceholder: "Enter work title",
    
    // Layout Page
    backToHome: "Back to Home",
    welcomeCreator: "Welcome, Creator",
    creator: "Creator",
    manageWorksDescription: "Manage your competition entries here, showcase your creativity and talent",
    
    // Feature Disabled
    featureDisabled: "Work Submission Feature Temporarily Disabled",
    featureDisabledDescription: "The administrator has temporarily disabled the work submission feature, unable to edit works. Please try again later or contact the administrator.",
    featureDisabledDescriptionNew: "The administrator has temporarily disabled the work submission feature. Please try again later or contact the administrator.",
    backToWorksList: "Back to Works List",
    
    // Loading States
    loadingWorkData: "Loading work data...",
    loadingUserInfo: "Loading user information...",
    preparingForm: "Preparing form...",
    forceContinue: "Force Continue",
    checkingSystemStatus: "Checking system status...",
    userInfo: "Loading user information...",
    checkingSystem: "Checking system status...",
    
    // Error States
    loginExpired: "Login Session Expired",
    loginExpiredDescription: "Please log in again before creating works",
    goToLogin: "Go to Login",
    errorOccurred: "An Error Occurred",
    retry: "Retry",
    refreshPage: "Refresh Page",
    
    // Form Validation Errors
    titleRequired: "Please enter work title",
    descriptionRequired: "Please enter work description",
    categoryRequired: "Please select work category",
    imageRequired: "Please upload work cover image",
    videoRequired: "Please upload promotional video",
    teamMemberRequired: "Please add at least one team member",
    
    // File Upload Errors
    uploadImageFileOnly: "Please upload image files only",
    imageSizeLimit: "Image size cannot exceed 5MB",
    uploadVideoFileOnly: "Please upload video files only",
    videoSizeLimit: "Video size cannot exceed 500MB",
    gameSizeLimit: "Game file size cannot exceed 500MB",
    uploadFailed: "Upload failed",
    
    // Upload Success Messages
    coverUploadSuccess: "Cover image uploaded successfully",
    videoUploadSuccess: "Video uploaded successfully",
    gameFileUploadSuccess: "Game file uploaded successfully",
    
    // Submit Success Messages
    draftSaved: "Work saved as draft",
    draftUpdated: "Work draft updated",
    workSubmitted: "Work submitted for review!",
    workResubmitted: "Work resubmitted for review!",
    
    // Submit Failure Messages
    createFailed: "Creation failed",
    updateFailed: "Update failed",
    workIdNotProvided: "Work ID not provided",
    getWorkInfoFailed: "Failed to get work information",
    loadWorkDataFailed: "Failed to load work data",
    
    // Basic Info Card
    basicInfo: "Basic Information",
    basicInfoDescription: "Fill in the basic information of your work",
    basicInfoDescriptionEdit: "Modify the basic information of your work",
    basicInfoDescriptionNew: "Fill in the basic information of the work",
    descriptionPlaceholderNew: "Describe your work in detail, including gameplay, theme integration, etc.",
    workTitle: "Work Title",
    workTitlePlaceholder: "Enter work title",
    workCategory: "Work Category",
    selectCategory: "Select Category",
    workDescription: "Work Description",
    workDescriptionPlaceholder: "Describe your work in detail, including gameplay, theme integration, etc.",
    workDescriptionPlaceholderEdit: "Describe your work in detail, including gameplay, features, etc.",
    thirdPartyResources: "Third-party Resource Usage and Sources",
    thirdPartyResourcesPlaceholder: "Please detail the proportion and sources of third-party resources used, e.g.: Art assets 30% (Asset Store), Sound effects 20% (Freesound.org)",
    aiResources: "AI Resource Usage and Applications",
    aiResourcesPlaceholder: "Please detail the proportion and applications of AI-generated resources, e.g.: Background images 15% (Midjourney generated then modified), Dialogue 10% (ChatGPT generated then manually edited)",
    
    // Cover Image Card
    coverImage: "Cover Image",
    coverImageDescription: "Upload work cover image (Recommended size: 1280x720, aspect ratio 16:9)",
    coverPreview: "Cover Preview",
    clickOrDragUploadCover: "Click or drag to upload cover image",
    coverImageFormats: "Recommended size: 1280x720 (16:9), supports JPG, PNG, WEBP, GIF, SVG (max 5MB)",
    uploadCoverImage: "Upload Cover Image",
    coverImageRequirements: "Cover image requirements: 1280x720, aspect ratio 16:9",

    // Video Upload Card
    promotionalVideo: "Promotional Video",
    promotionalVideoDescription: "Upload promotional video for your work (Recommended duration: 1-3 minutes, max 50MB)",
    clickOrDragUploadVideo: "Click or drag to upload promotional video",
    videoFormats: "Supports MP4, WebM, OGG (max 50MB)",
    uploadPromoVideo: "Upload Promotional Video",
    videoRequirements: "Video requirements: 1280x720, aspect ratio 16:9",
    promoVideo: "Promotional Video",
    gamePackageUpload: "Game Package Upload",
    clickOrDragGameFile: "Click or drag to upload game file",
    uploadGameFile: "Upload Game File",
    gameFileRequirements: "Game file requirements: ZIP, RAR, 7Z and other compressed files (max 500MB)",
    
    // Team Members Card
    teamMembers: "Team Members",
    teamMembersDescription: "Add team members involved in development",
    member: "Member",
    memberName: "Name",
    memberNamePlaceholder: "Member real name",
    realName: "Real Name",
    realNamePlaceholder: "Member real name",
    teamType: "Team Type",
    selectTeamType: "Select Team Type",
    internalTeam: "Huashang Internal Team",
    externalTeam: "Huashang External Team",
    college: "College",
    collegePlaceholder: "e.g.: School of Information Engineering",
    class: "Class",
    classPlaceholder: "e.g.: Class 1, Chinese Language and Literature, Grade 22",
    role: "Role",
    selectRole: "Select Role",
    addTeamMember: "Add Team Member",
    removeTeamMember: "Remove Team Member",

    // Link Resources Card
    linkResources: "Link Resources",
    linkResourcesDescription: "Add work-related link resources",
    demoUrl: "Demo Link",
    demoUrlPlaceholder: "e.g.: https://example.com/play",
    playLink: "Play Link",
    playLinkPlaceholder: "e.g.: https://example.com/play",
    cloudLinkPlaceholder: "e.g.: https://pan.baidu.com/s/xxx",
    gameFileUpload: "Game File Upload",
    gameFileUploaded: "Game file uploaded",
    clickOrDragUploadGame: "Click or drag to upload game file",
    gameFileFormats: "Supports ZIP, RAR, 7Z and other compressed files (max 500MB)",
    cloudUrl: "Cloud Storage Link",
    cloudUrlPlaceholder: "e.g.: https://pan.baidu.com/s/xxx",
    cloudType: "Cloud Storage Type",
    selectCloudType: "Select Cloud Storage Type",
    cloudTypeDescription: "Select the cloud storage type you are using",
    cloudTypePlaceholder: "e.g.: Baidu Cloud",
    cloudLink: "Cloud Link",
    
    // Submit Buttons
    saveAsDraft: "Save as Draft",
    submitForReview: "Submit for Review",
    updateAndSubmit: "Update and Submit for Review",
    updateAndSubmitReview: "Update and Submit for Review",
    
    // Confirmation Dialog
    confirmSubmitTitle: "Confirm Submission for Review",
    confirmSubmitDescription: "Work will enter review process after submission",
    submitNotice: "Please note:",
    submitWarning: "Once the work is submitted for review, it cannot be modified or deleted during the review process.",
    submitWarningDetail: "If you need to modify the work after submission, please wait for the review to end or be rejected before editing.",
    confirmSubmitQuestion: "Are you sure you want to submit this work for review?",
    confirmSubmit: "Confirm Submission",
    confirmSubmitCancel: "Cancel",
    confirmSubmitReview: "Confirm submission for review",
    
    // Role Types
    programmer: "Programmer",
    artist: "Artist",
    designer: "Designer",
    participationRole: "Participation Role",
    promoVideoDescription: "Upload promotional video for your work (Recommended duration: 1-3 minutes, max 50MB)",
    pleaseNote: "Please note:",
    submitReviewWarning: "warning",
    submitReviewNote: "Works submitted for review cannot be edited after submission",
    submitReviewDescription: "Description: Works submitted for review cannot be edited after submission",
    // Cloud Types
    baiduyun: "Baidu Yun",
    aliyun: "Aliyun",
    weiyun: "Weiyun",
    other: "Other",
    success:{
      coverImageUploaded: "Cover image uploaded successfully",
      videoUploaded: "Video uploaded successfully",
      gameFileUploaded: "Game file uploaded successfully",
      workSubmitted: "Work submitted for review!",
      draftSaved: "Draft saved successfully",
      workResubmitted: "Work resubmitted for review!",
    },
    editAfterSubmitNote: "Note: Works submitted for review cannot be edited after submission",
    
    errors: {
      titleRequired: "Work title is required",
      categoryRequired: "Work category is required",
      descriptionRequired: "Work description is required",
      cloudLinkRequired: "Cloud storage link is required",
      gameFileRequired: "Game file is required",
      cloudTypeRequired: "Cloud storage type is required",
      cloudLinkInvalid: "Invalid cloud storage link",
      gameFileInvalid: "Invalid game file",
      cloudTypeInvalid: "Invalid cloud storage type",
      submitFailed: "Submission failed",
      submitReviewFailed: "Submit review failed",
      uploadFailed: "Upload failed",
      uploadDirectoryPermission: "Server directory permission denied, please contact administrator",
      uploadDiskSpaceFull: "Server storage space full, please try again later",
      uploadFileHandleLimit: "Server file handle limit reached, please try again later",
      uploadNetworkError: "Network connection unstable, please retry",
      pleaseUploadImageFile: "Please upload image file",
      pleaseUploadVideoFile: "Please upload video file",
      pleaseUploadGameFile: "Please upload game file",
      coverImageRequired: "Please upload work cover image",
      promoVideoRequired: "Please upload promotional video",
      teamMemberNameRequired: "'s name is required",
      teamMemberRoleRequired: "'s role is required",
      teamMemberTeamTypeRequired: "'s team type is required",
      teamMemberCollegeRequired: "'s college is required",
      teamMemberClassRequired: "'s class is required"
    },
    
  }
};