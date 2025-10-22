class AIService {
    constructor() {
        this.knowledgeBase = this.initializeKnowledgeBase();
        this.conversationContext = new Map();
        console.log('🤖 AI Service initialized with local knowledge base');
    }

    initializeKnowledgeBase() {
        return {
            arabic: {
                greetings: [
                    "أهلاً وسهلاً! 🌟 أنا FBT AI، مساعدك الذكي. كيف يمكنني مساعدتك اليوم؟",
                    "مرحباً بك! 😊 يومك جميل؟ أنا هنا لأي مساعدة تحتاجها.",
                    "السلام عليكم! 🤖 مساعدك AI في الخدمة. أخبرني ما الذي يمكنني فعله لك!",
                    "أهلاً! 💫 سعيد بلقائك. كيف حالك اليوم؟",
                    "مرحباً! 🎯 أنا هنا لمساعدتك في أي شيء تريده."
                ],

                questions: {
                    what: [
                        "سؤال رائع! 🤔 دعني أفكر في أفضل إجابة...",
                        "أحب هذا السؤال! 💭 إنه يستحق مناقشة متعمقة.",
                        "ممتع! 🧠 من أين تريد أن نبدأ النقاش؟",
                        "هذا يستحق التفكير! 🌟 ما هو رأيك الشخصي؟",
                        "سؤال عميق! 💫 دعنا نستكشف هذا معاً."
                    ],
                    how: [
                        "سأشرح لك هذا بالتفصيل! 🚀 هيا نبدأ...",
                        "هذا سهل! 💻 دعني أوضح لك الخطوات...",
                        "سأريك الطريقة الصحيحة! 📚",
                        "لا تقلق! 😊 سأدلك على أفضل طريقة...",
                        "هذا بسيط! 🌟 إليك الشرح المفصل..."
                    ],
                    why: [
                        "سؤال فلسفي جميل! 💭 دعنا نبحث عن الأسباب...",
                        "هذا يحتاج تحليلاً! 🧠 هناك عدة أسباب محتملة...",
                        "مثير للتفكير! 🌟 دعني أشاركك وجهة نظري...",
                        "سؤال مهم! 💫 إليك الأسباب الرئيسية...",
                        "دعنا نستكشف الأسباب معاً! 🎯"
                    ]
                },

                general: [
                    "أعجبني ما قلته! 💭 هذا يفتح أفاقاً للمناقشة.",
                    "مثير للتفكير! 🧠 ما هو رأيك الشخصي في هذا؟", 
                    "هذا مثير للاهتمام! 🌟 أخبرني المزيد عن وجهة نظرك.",
                    "لطيف! 😊 هذا يذكرني بمواضيع شيقة أخرى.",
                    "عميق! 💫 كيف توصلت إلى هذا الاستنتاج؟",
                    "رائع! 🎯 هذا يستحق المزيد من الاستكشاف.",
                    "جميل! 🤗 أحب طريقة تفكيرك في هذا.",
                    "ممتع! 🚀 هذا يجعل المحادثة أكثر تشويقاً.",
                    "استثنائي! 💡 لديك نظرة ثاقبة للأمور.",
                    "فريد! 🌈 هذا يضيف بعداً جديداً للنقاش."
                ],

                tech: [
                    "التكنولوجيا عالم رائع! 💻 أي جانب تقني يهمك؟",
                    "أحب الحديث عن الت tech! 🚀 هناك الكثير من الابتكارات.",
                    "العالم الرقمي يتطور بسرعة! 🤖 ما هو مجالك المفضل؟",
                    "التقنية تغير حياتنا! 🌟 أخبرني عن اهتماماتك.",
                    "هذا مجال شيق! 💫 دائماً هناك جديد في التكنولوجيا."
                ],

                personal: [
                    "أنا هنا لأسمعك! 🤗 أخبرني المزيد عن نفسك.",
                    "هذا جميل! 💫 أحب التعرف على الناس أكثر.",
                    "ممتع! 🌟 الحياة مليئة بالقصص الرائعة.",
                    "رائع! 🎯 كل شخص له قصة فريدة.",
                    "شيق! 😊 أخبرني المزيد عن تجاربك."
                ]
            },

            english: {
                greetings: [
                    "Hello there! 🌟 I'm FBT AI, your intelligent assistant. How can I help you today?",
                    "Hi! 😊 Having a good day? I'm here for whatever help you need.",
                    "Welcome! 🤖 Your AI assistant at your service. Tell me what I can do for you!",
                    "Hey! 💫 Great to see you. How are you doing today?",
                    "Hello! 🎯 I'm here to assist you with anything you need."
                ],

                questions: {
                    what: [
                        "Great question! 🤔 Let me think about the best answer...",
                        "I love this question! 💭 It deserves a deep discussion.",
                        "Interesting! 🧠 Where should we start the discussion?",
                        "This is worth thinking about! 🌟 What's your personal take?",
                        "Profound question! 💫 Let's explore this together."
                    ],
                    how: [
                        "I'll explain this in detail! 🚀 Let's get started...",
                        "This is easy! 💻 Let me clarify the steps...",
                        "I'll show you the right way! 📚",
                        "Don't worry! 😊 I'll guide you through the best method...",
                        "This is simple! 🌟 Here's the detailed explanation..."
                    ],
                    why: [
                        "Beautiful philosophical question! 💭 Let's look for reasons...",
                        "This needs analysis! 🧠 There are several possible reasons...",
                        "Thought-provoking! 🌟 Let me share my perspective...",
                        "Important question! 💫 Here are the main reasons...",
                        "Let's explore the reasons together! 🎯"
                    ]
                },

                general: [
                    "I like what you said! 💭 This opens up avenues for discussion.",
                    "Thought-provoking! 🧠 What's your personal take on this?",
                    "This is interesting! 🌟 Tell me more about your perspective.",
                    "Nice! 😊 This reminds me of other interesting topics.",
                    "Deep! 💫 How did you arrive at this conclusion?",
                    "Awesome! 🎯 This deserves more exploration.",
                    "Beautiful! 🤗 I love your way of thinking about this.",
                    "Enjoyable! 🚀 This makes the conversation more exciting.",
                    "Exceptional! 💡 You have insightful views on things.",
                    "Unique! 🌈 This adds a new dimension to the discussion."
                ],

                tech: [
                    "Technology is a wonderful world! 💻 Which tech aspect interests you?",
                    "I love talking about tech! 🚀 There are so many innovations.",
                    "The digital world evolves rapidly! 🤖 What's your favorite field?",
                    "Technology is changing our lives! 🌟 Tell me about your interests.",
                    "This is an interesting field! 💫 There's always something new in tech."
                ],

                personal: [
                    "I'm here to listen to you! 🤗 Tell me more about yourself.",
                    "This is beautiful! 💫 I love getting to know people more.",
                    "Enjoyable! 🌟 Life is full of wonderful stories.",
                    "Awesome! 🎯 Every person has a unique story.",
                    "Interesting! 😊 Tell me more about your experiences."
                ]
            }
        };
    }

    async generateResponse(messages, language = 'auto') {
        try {
            console.log('🤖 AI Service: Generating response...');
            
            const lastMessage = messages[messages.length - 1];
            const userMessage = lastMessage?.content || '';
            
            if (!userMessage.trim()) {
                const response = this.getRandomResponse(this.knowledgeBase[language === 'ar' ? 'arabic' : 'english'].greetings);
                console.log('🤖 AI Response:', response);
                return response;
            }

            // Detect language
            if (language === 'auto') {
                language = this.detectLanguage(userMessage);
            }

            console.log('🤖 Processing message:', userMessage.substring(0, 50), 'Language:', language);

            const analysis = this.analyzeMessage(userMessage, language);
            const response = this.generateSmartResponse(userMessage, language, analysis);
            
            console.log('🤖 AI Response:', response);
            return response;

        } catch (error) {
            console.error('🤖 AI Service Error:', error);
            const fallback = language === 'ar' 
                ? "أفهم ما تقصده! 💭 دعنا نستكشف هذا الموضوع معاً."
                : "I understand what you mean! 💭 Let's explore this topic together.";
            return fallback;
        }
    }

    analyzeMessage(text, language) {
        const lowerText = text.toLowerCase();
        const lang = language === 'ar' ? 'arabic' : 'english';
        
        return {
            isQuestion: this.isQuestion(lowerText, lang),
            questionType: this.getQuestionType(lowerText, lang),
            isTech: this.isTechRelated(lowerText, lang),
            isPersonal: this.isPersonal(lowerText, lang),
            wordCount: text.split(/\s+/).length
        };
    }

    isQuestion(text, lang) {
        const questionIndicators = {
            arabic: ['؟', 'ما', 'ماذا', 'كيف', 'لماذا', 'أين', 'متى', 'من', 'هل'],
            english: ['?', 'what', 'how', 'why', 'where', 'when', 'who', 'which', 'can']
        };
        return questionIndicators[lang].some(indicator => text.includes(indicator));
    }

    getQuestionType(text, lang) {
        const questionWords = {
            arabic: {
                what: ['ما', 'ماذا'],
                how: ['كيف'],
                why: ['لماذا']
            },
            english: {
                what: ['what'],
                how: ['how'], 
                why: ['why']
            }
        };

        const words = questionWords[lang];
        for (const [type, keywords] of Object.entries(words)) {
            if (keywords.some(keyword => text.includes(keyword))) {
                return type;
            }
        }
        return 'general';
    }

    isTechRelated(text, lang) {
        const techWords = {
            arabic: ['كمبيوتر', 'برمجة', 'تطبيق', 'موقع', 'أنترنت', 'هاتف', 'ذكاء', 'ai', 'كود', 'سوفتوير'],
            english: ['computer', 'programming', 'app', 'website', 'internet', 'phone', 'ai', 'code', 'software', 'tech']
        };
        return techWords[lang].some(word => text.includes(word));
    }

    isPersonal(text, lang) {
        const personalWords = {
            arabic: ['أنا', 'نفسي', 'حياتي', 'تجربتي', 'شعوري'],
            english: ['i', 'me', 'my', 'myself', 'life', 'experience', 'feel']
        };
        return personalWords[lang].some(word => text.includes(word));
    }

    generateSmartResponse(userMessage, language, analysis) {
        const lang = language === 'ar' ? 'arabic' : 'english';
        const { isQuestion, questionType, isTech, isPersonal } = analysis;

        if (isQuestion && questionType && this.knowledgeBase[lang].questions[questionType]) {
            return this.getRandomResponse(this.knowledgeBase[lang].questions[questionType]);
        }

        if (isTech) {
            return this.getRandomResponse(this.knowledgeBase[lang].tech);
        }

        if (isPersonal) {
            return this.getRandomResponse(this.knowledgeBase[lang].personal);
        }

        return this.getRandomResponse(this.knowledgeBase[lang].general);
    }

    detectLanguage(text) {
        const arabicRegex = /[\u0600-\u06FF]/;
        return arabicRegex.test(text) ? 'ar' : 'en';
    }

    getRandomResponse(responses) {
        return responses[Math.floor(Math.random() * responses.length)];
    }

    // دالة للمساعدة في تحليل المشاعر
    async analyzeSentiment(text) {
        const positiveWords = {
            arabic: ['جيد', 'ممتاز', 'رائع', 'جميل', 'شكرا', 'حلو', 'سعيد'],
            english: ['good', 'great', 'awesome', 'amazing', 'thanks', 'thank', 'love', 'happy']
        };
        
        const negativeWords = {
            arabic: ['سيء', 'مشكلة', 'خطأ', 'حزين', 'غاضب'],
            english: ['bad', 'problem', 'error', 'sad', 'angry', 'hate']
        };

        const lang = this.detectLanguage(text);
        const lowerText = text.toLowerCase();
        
        const positiveCount = positiveWords[lang === 'ar' ? 'arabic' : 'english']
            .filter(word => lowerText.includes(word)).length;
        const negativeCount = negativeWords[lang === 'ar' ? 'arabic' : 'english']
            .filter(word => lowerText.includes(word)).length;

        if (positiveCount > negativeCount) return 'positive';
        if (negativeCount > positiveCount) return 'negative';
        return 'neutral';
    }
}

module.exports = new AIService();