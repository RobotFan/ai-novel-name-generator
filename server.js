// 文件：server.js 的第一行
process.on('uncaughtException', (err) => {
    console.error('【未捕获的异常，导致进程退出】');
    console.error(err);
    process.exit(1); // 退出进程
});
process.on('unhandledRejection', (reason, promise) => {
    console.error('【未处理的Promise拒绝】');
    console.error(reason);
});

const express = require('express');
const axios = require('axios');
require('dotenv').config();

const app = express();
const PORT = 3000;

//中间件
app.use(express.json());
app.use(express.static('public'));//提供静态文件

//DeepSeek API 配置
const DEEPSEEK_API_URL = 'https://api.deepseek.com/chat/completions';
const DEEPSEEK_API_KEY = process.env.DEEPSEEK_API_KEY;

//生成名字的API接口
app.post('/api/generate-name', async (req, res) => {
    try {
        const{surname,gender,personality,count = 3 } = req.body;
        if(!surname){
            return res.status(400).json({error: '请提供姓氏'});
        }

        //构建AI提示词
        const prompt = `请为一个小说主角生成${count}个中文名字，要求：
        1. 姓氏为${surname}。
        2. 性别${gender || '不限'}。
        3. 性格特点${personality || '不限'}。
        4. 名字要有文学美感，适合小说主角使用。
        5. 每个名字需要包含：名字、寓意解释、适合的小说类型。
        6. 格式为JSON数组：[{"name": "名字", "meaning": "寓意解释", "genre": "适合类型"}]`;
        
        //调用DeepSeek API
        const response = await axios.post(
            DEEPSEEK_API_URL, 
            {
                model: "deepseek-chat",
                messages: [
                    {
                        role: "user", 
                        content: prompt
                    }
                ],
                response_format:{type: "json_object"}
            },
            {
                headers: {
                    'authorization': `Bearer ${DEEPSEEK_API_KEY}`,
                    'content-type': 'application/json'
                }
            }
        );

        //解析AI返回的数据
        const aiResponse = response.data.choices[0].message.content;
        let namesData;
        try {
            namesData = JSON.parse(aiResponse);
            //如果返回的是对象，尝试提取数组
            if(namesData.names){
                namesData = namesData.names;
            }else if(Array.isArray(namesData)){
                //已经是数组，直接使用
            }else{
                //转换为数组格式
                namesData = Object.values(namesData).filter(item => item.name && item.meaning && item.genre);
            }
        } catch (error) {
            //如果解析失败，创建默认格式
            namesData = [
                {
                    name: `${surname}${getRandomNamePart()}`,
                    meaning:aiResponse,
                    genre: "通用"

                }
            ];
        }
        res.json({
            success: true,
            names: namesData
        });
    }catch (error) {
        console.error('生成名字失败:', error.response?.data || error.message);
        res.status(500).json({
            success: false,
            error: '生成失败，请稍后再试'
        });
    }
});

//辅助函数：生成随机名字部分
function getRandomNamePart() {
    const nameParts = ['子', '文', '之', '轩', '涵', '聿', '然', '微', '月', '清', '风', '雨', '霖', '辰', '星', '海', '天', '云', '梦', '影'];
    return nameParts[Math.floor(Math.random() * nameParts.length)];
}

//启动服务器
app.listen(PORT, '0.0.0.0', () => {
    console.log(`✅ 服务器运行在 http://localhost:${PORT}`);
}).on('error', (err) => {
    console.error('❌ 服务器启动失败：', err.message);
    if (err.code === 'EADDRINUSE') {
        console.log(`端口 ${PORT} 已被占用，请更换端口或关闭占用该端口的程序。`);
    }
});