// ========================
// AI小说主角取名器 - 前端脚本
// ========================

console.log("✅ script.js 已加载");

// 等待DOM完全加载后执行
document.addEventListener('DOMContentLoaded', function() {
    console.log("✅ DOM加载完成，开始初始化");
    
    // 获取页面元素
    const generateBtn = document.getElementById('generateBtn');
    const surnameInput = document.getElementById('surname');
    const genderSelect = document.getElementById('gender');
    const personalityInput = document.getElementById('personality');
    const countSelect = document.getElementById('count');
    const resultsContainer = document.getElementById('resultsContainer');
    const loadingElement = document.getElementById('loading');
    
    // 验证元素是否存在
    if (!generateBtn || !surnameInput) {
        console.error("❌ 找不到必要的页面元素");
        alert("页面加载异常，请刷新重试");
        return;
    }
    
    console.log("✅ 页面元素加载成功");
    
    // 显示调试信息
    console.log("生成按钮:", generateBtn);
    console.log("姓氏输入框:", surnameInput);
    
    // ========================
    // 按钮点击事件处理
    // ========================
    generateBtn.addEventListener('click', async function() {
        console.log("🟡 生成按钮被点击了！");
        
        // 获取用户输入
        const surname = surnameInput.value.trim();
        const gender = genderSelect.value;
        const personality = personalityInput.value.trim();
        const count = parseInt(countSelect.value);
        
        console.log("📝 用户输入:", { surname, gender, personality, count });
        
        // 验证输入
        if (!surname) {
            alert("请输入主角姓氏");
            surnameInput.focus();
            console.warn("⚠️ 姓氏为空，停止处理");
            return;
        }
        
        // 显示加载状态
        showLoading(true);
        
        try {
            // 调用API生成名字
            console.log("🌐 开始调用API...");
            const names = await generateNames(surname, gender, personality, count);
            
            // 显示结果
            console.log("✅ 生成成功，显示结果");
            displayResults(names);
            
        } catch (error) {
            console.error("❌ 生成失败:", error);
            
            // 显示友好的错误信息
            if (error.message.includes("Failed to fetch")) {
                showError("无法连接到服务器，请检查：<br>1. 服务器是否运行中<br>2. 网络连接是否正常");
            } else if (error.message.includes("500")) {
                showError("服务器内部错误，请检查API密钥配置");
            } else {
                showError("生成失败: " + error.message);
            }
            
            // 显示示例数据供测试
            showExampleData(surname);
            
        } finally {
            // 隐藏加载状态
            showLoading(false);
            console.log("🔄 处理完成");
        }
    });
    
    // ========================
    // 核心功能函数
    // ========================
    
    // 生成名字的API调用
    async function generateNames(surname, gender, personality, count) {
        console.log("📤 发送API请求到 /api/generate-name");
        
        const requestBody = {
            surname: surname,
            gender: gender,
            personality: personality,
            count: count
        };
        
        console.log("请求数据:", requestBody);
        
        // 发送请求到后端API
        const response = await fetch('/api/generate-name', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(requestBody)
        });
        
        console.log("📥 收到响应，状态码:", response.status);
        
        if (!response.ok) {
            const errorText = await response.text();
            console.error("响应内容:", errorText);
            throw new Error(`HTTP错误 ${response.status}: ${response.statusText}`);
        }
        
        const data = await response.json();
        console.log("响应数据:", data);
        
        if (data.success) {
            return data.names || [];
        } else {
            throw new Error(data.error || "未知错误");
        }
    }
    
    // 显示生成结果
    function displayResults(names) {
        console.log("🎨 开始渲染结果，数量:", names.length);
        
        if (!names || names.length === 0) {
            resultsContainer.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-exclamation-circle"></i>
                    <p>未生成有效结果，请调整输入后重试</p>
                </div>
            `;
            return;
        }
        
        let html = '';
        names.forEach((item, index) => {
            html += `
                <div class="name-card">
                    <div class="name-header">
                        <span class="index-badge">${index + 1}</span>
                        <span class="genre-tag">${item.genre || '通用'}</span>
                    </div>
                    <div class="name-main">${item.name || surnameInput.value + 'XX'}</div>
                    <div class="name-details">
                        <div class="detail-item">
                            <strong><i class="fas fa-lightbulb"></i> 寓意：</strong>
                            <span>${item.meaning || '名字蕴含深意，适合作为主角名称'}</span>
                        </div>
                        <div class="detail-item">
                            <strong><i class="fas fa-book"></i> 适合：</strong>
                            <span>${item.recommendation || '各类小说题材'}</span>
                        </div>
                    </div>
                </div>
            `;
        });
        
        resultsContainer.innerHTML = html;
        console.log("✅ 结果渲染完成");
    }
    
    // 显示加载状态
    function showLoading(isLoading) {
        if (isLoading) {
            generateBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> AI创作中...';
            generateBtn.disabled = true;
            loadingElement.classList.remove('hidden');
        } else {
            generateBtn.innerHTML = '<i class="fas fa-magic"></i> AI智能生成';
            generateBtn.disabled = false;
            loadingElement.classList.add('hidden');
        }
    }
    
    // 显示错误信息
    function showError(message) {
        resultsContainer.innerHTML = `
            <div class="error-message">
                <h3><i class="fas fa-exclamation-triangle"></i> 生成失败</h3>
                <p>${message}</p>
                <p><small>请检查：1. 服务器是否运行 2. API密钥配置 3. 网络连接</small></p>
            </div>
        `;
    }
    
    // 显示示例数据（用于测试）
    function showExampleData(surname) {
        const examples = [
            { 
                name: surname + "墨染", 
                meaning: "墨代表文采与深度，染指艺术，寓意主角才华横溢、深不可测", 
                genre: "古风言情",
                recommendation: "适合古风、仙侠、权谋类小说"
            },
            { 
                name: surname + "清玥", 
                meaning: "清如明月，玥为神珠，象征主角高洁脱俗、智慧非凡", 
                genre: "仙侠奇幻",
                recommendation: "适合仙侠、玄幻、奇幻类小说"
            },
            { 
                name: surname + "语柔", 
                meaning: "言语温柔，内心坚韧，刚柔并济", 
                genre: "现代言情",
                recommendation: "适合都市、言情、职场类小说"
            }
        ];
        
        console.log("🔄 显示示例数据");
        displayResults(examples);
    }
    
    // 为输入框添加回车键支持
    surnameInput.addEventListener('keypress', function(event) {
        if (event.key === 'Enter') {
            generateBtn.click();
        }
    });
    
    // 添加一些交互效果
    const inputs = document.querySelectorAll('input, textarea, select');
    inputs.forEach(input => {
        // 获得焦点时添加高亮
        input.addEventListener('focus', function() {
            this.style.boxShadow = '0 0 0 3px rgba(102, 126, 234, 0.2)';
        });
        
        // 失去焦点时移除高亮
        input.addEventListener('blur', function() {
            this.style.boxShadow = '';
        });
    });
    
    console.log("✅ 初始化完成，准备就绪！");
    console.log("💡 提示：打开控制台查看详细日志");
});

// 添加动态样式
const dynamicStyles = `
    .error-message {
        background: linear-gradient(135deg, #ff6b6b 0%, #ffa8a8 100%);
        color: white;
        padding: 25px;
        border-radius: 12px;
        text-align: center;
        margin: 20px 0;
        animation: fadeIn 0.5s ease;
    }
    
    .error-message h3 {
        margin-top: 0;
        margin-bottom: 15px;
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 10px;
    }
    
    .empty-state {
        text-align: center;
        padding: 40px 20px;
        color: #7f8c8d;
        font-size: 16px;
    }
    
    .empty-state i {
        font-size: 48px;
        margin-bottom: 20px;
        color: #bdc3c7;
    }
    
    @keyframes fadeIn {
        from { opacity: 0; transform: translateY(10px); }
        to { opacity: 1; transform: translateY(0); }
    }
    
    .name-card {
        animation: fadeIn 0.5s ease;
    }
`;

// 将样式添加到页面
const styleSheet = document.createElement('style');
styleSheet.textContent = dynamicStyles;
document.head.appendChild(styleSheet);

console.log("🎉 script.js 加载完成，等待页面加载...");
