const express = require('express');
const ChatSession = require('../models/ChatSession');
const AIService = require('../services/ai-service');
const SentimentAnalysis = require('../services/sentiment-analysis');
const SearchService = require('../services/search-service');
const router = express.Router();

// Get all chat sessions
router.get('/sessions', async (req, res) => {
    try {
        const { limit = 50, offset = 0, sort = 'updatedAt', order = 'desc' } = req.query;

        console.log('Fetching chat sessions:', { limit, offset, sort, order });

        const sortOptions = {};
        sortOptions[sort] = order === 'desc' ? -1 : 1;

        const sessions = await ChatSession.find({})
            .sort(sortOptions)
            .skip(parseInt(offset))
            .limit(parseInt(limit))
            .select('-messages'); // Exclude messages for performance

        const totalCount = await ChatSession.countDocuments();

        console.log(`Found ${sessions.length} sessions out of ${totalCount} total`);

        res.json({
            status: 'success',
            data: sessions,
            pagination: {
                total: totalCount,
                limit: parseInt(limit),
                offset: parseInt(offset),
                hasMore: parseInt(offset) + sessions.length < totalCount
            }
        });
    } catch (error) {
        console.error('Error getting sessions:', error);
        res.status(500).json({
            status: 'error',
            message: error.message
        });
    }
});

// Create new chat session
// Create new chat session - معدل
// Create new chat session - معدل
router.post('/sessions', async (req, res) => {
    try {
        const { title, userId } = req.body;
        
        console.log('Creating new chat session:', { title, userId });

        const sessionData = {
            title: title || 'New Conversation',
            userId: userId || 'default-user',
            messages: [], // خليناها فاضية عادي
            summary: '',
            userPersonalityInsights: {}
        };

        const session = await ChatSession.create(sessionData);

        console.log('Session created successfully:', session._id);

        res.status(201).json({
            status: 'success',
            data: session,
            message: 'Chat session created successfully'
        });
    } catch (error) {
        console.error('Error creating session:', error);
        res.status(500).json({
            status: 'error',
            message: error.message
        });
    }
});

// Get specific chat session
router.get('/sessions/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { includeMessages = true } = req.query;
        
        console.log('Fetching chat session:', id, { includeMessages });

        let session;
        if (includeMessages === 'false') {
            session = await ChatSession.findById(id).select('-messages');
        } else {
            session = await ChatSession.findById(id);
        }

        if (!session) {
            console.log('Session not found:', id);
            return res.status(404).json({
                status: 'fail',
                message: 'Chat session not found'
            });
        }

        console.log('Session found:', { 
            id: session._id, 
            messageCount: session.messages ? session.messages.length : 0 
        });

        res.json({
            status: 'success',
            data: session
        });
    } catch (error) {
        console.error('Error getting session:', error);
        res.status(500).json({
            status: 'error',
            message: error.message
        });
    }
});

// Add message to chat session
router.post('/sessions/:id/messages', async (req, res) => {
    try {
        const { id } = req.params;
        const { content, sender, sentiment } = req.body;
        const aiResponseContent = await AIService.generateResponse(session.messages);
        
        console.log('Adding message to session:', id, { 
            sender, 
            contentLength: content.length,
            providedSentiment: sentiment 
        });

        if (!content || !sender) {
            return res.status(400).json({
                status: 'fail',
                message: 'Content and sender are required'
            });
        }

        if (content.length > 10000) {
            return res.status(400).json({
                status: 'fail',
                message: 'Message content too long (max 10000 characters)'
            });
        }

        // Find the session
        const session = await ChatSession.findById(id);
        if (!session) {
            return res.status(404).json({
                status: 'fail',
                message: 'Chat session not found'
            });
        }

        // Analyze sentiment if not provided
        let messageSentiment = sentiment;
        if (!messageSentiment && sender === 'user') {
            try {
                const sentimentResult = await SentimentAnalysis.analyzeText(content);
                messageSentiment = sentimentResult.sentiment;
                console.log('Auto-detected sentiment:', messageSentiment);
            } catch (sentimentError) {
                console.error('Sentiment analysis failed:', sentimentError);
                messageSentiment = 'neutral';
            }
        }

        // Add user message
        const userMessage = {
            content: content.trim(),
            sender,
            timestamp: new Date(),
            sentiment: messageSentiment || 'neutral'
        };

        session.messages.push(userMessage);
        await session.save();

        console.log('User message added, total messages:', session.messages.length);

        let updatedSession = session;

        // Generate AI response for user messages
        if (sender === 'user') {
            try {
                console.log('Generating AI response...');
                
                const aiResponseContent = await AIService.generateResponse(session.messages);
                console.log('AI response generated:', aiResponseContent.substring(0, 100) + '...');

                // Add AI response
                const aiMessage = {
                    content: aiResponseContent,
                    sender: 'ai',
                    timestamp: new Date(),
                    sentiment: messageSentiment // Use same sentiment as user message
                };

                session.messages.push(aiMessage);
                updatedSession = await session.save();

                console.log('AI response added successfully');

                // Update session metadata
                await updateSessionMetadata(updatedSession);

            } catch (aiError) {
                console.error('AI Response Error:', aiError);
                
                // Fallback response
                const fallbackResponse = AIService.getFallbackResponse(session.messages, 'en');
                const fallbackMessage = {
                    content: fallbackResponse,
                    sender: 'ai',
                    timestamp: new Date(),
                    sentiment: 'neutral'
                };

                session.messages.push(fallbackMessage);
                updatedSession = await session.save();
                
                console.log('Fallback AI response added');
            }
        }

        res.json({
            status: 'success',
            data: updatedSession,
            message: 'Message added successfully'
        });

    } catch (error) {
        console.error('Error adding message:', error);
        res.status(500).json({
            status: 'error',
            message: error.message
        });
    }
});

// Update session title
router.patch('/sessions/:id/title', async (req, res) => {
    try {
        const { id } = req.params;
        const { title } = req.body;

        if (!title || title.trim().length === 0) {
            return res.status(400).json({
                status: 'fail',
                message: 'Title is required and cannot be empty'
            });
        }

        if (title.length > 200) {
            return res.status(400).json({
                status: 'fail',
                message: 'Title too long (max 200 characters)'
            });
        }

        console.log('Updating session title:', id, title);

        const session = await ChatSession.findByIdAndUpdate(
            id,
            { title: title.trim() },
            { new: true, runValidators: true }
        );

        if (!session) {
            return res.status(404).json({
                status: 'fail',
                message: 'Chat session not found'
            });
        }

        res.json({
            status: 'success',
            data: session,
            message: 'Session title updated successfully'
        });
    } catch (error) {
        console.error('Error updating title:', error);
        res.status(500).json({
            status: 'error',
            message: error.message
        });
    }
});

// Delete chat session
router.delete('/sessions/:id', async (req, res) => {
    try {
        const { id } = req.params;

        console.log('Deleting chat session:', id);

        const session = await ChatSession.findByIdAndDelete(id);

        if (!session) {
            return res.status(404).json({
                status: 'fail',
                message: 'Chat session not found'
            });
        }

        console.log('Session deleted successfully');

        res.json({
            status: 'success',
            message: 'Chat session deleted successfully',
            deletedSession: {
                id: session._id,
                title: session.title
            }
        });
    } catch (error) {
        console.error('Error deleting session:', error);
        res.status(500).json({
            status: 'error',
            message: error.message
        });
    }
});

// Clear all messages from session
router.delete('/sessions/:id/messages', async (req, res) => {
    try {
        const { id } = req.params;

        console.log('Clearing messages from session:', id);

        const session = await ChatSession.findByIdAndUpdate(
            id,
            { 
                messages: [],
                summary: '',
                userPersonalityInsights: {}
            },
            { new: true }
        );

        if (!session) {
            return res.status(404).json({
                status: 'fail',
                message: 'Chat session not found'
            });
        }

        console.log('Messages cleared successfully');

        res.json({
            status: 'success',
            data: session,
            message: 'All messages cleared from chat session'
        });
    } catch (error) {
        console.error('Error clearing messages:', error);
        res.status(500).json({
            status: 'error',
            message: error.message
        });
    }
});

// Search messages in session
router.get('/sessions/:id/search', async (req, res) => {
    try {
        const { id } = req.params;
        const { q, sender, sentiment, limit = 20, offset = 0 } = req.query;

        if (!q && !sender && !sentiment) {
            return res.status(400).json({
                status: 'fail',
                message: 'At least one search parameter (q, sender, or sentiment) is required'
            });
        }

        console.log('Searching in session:', id, { q, sender, sentiment, limit, offset });

        const session = await ChatSession.findById(id);

        if (!session) {
            return res.status(404).json({
                status: 'fail',
                message: 'Chat session not found'
            });
        }

        const searchOptions = {
            limit: parseInt(limit),
            offset: parseInt(offset),
            sender: sender || null,
            sentiment: sentiment || null
        };

        const searchResults = SearchService.searchMessages(
            session.messages, 
            q || '', 
            searchOptions
        );

        console.log('Search results:', searchResults.results.length);

        res.json({
            status: 'success',
            data: searchResults
        });
    } catch (error) {
        console.error('Error searching messages:', error);
        res.status(500).json({
            status: 'error',
            message: error.message
        });
    }
});

// Advanced search with filters
router.post('/sessions/:id/advanced-search', async (req, res) => {
    try {
        const { id } = req.params;
        const { query, sender, sentiment, dateFrom, dateTo, minLength, maxLength } = req.body;

        console.log('Advanced search in session:', id, req.body);

        const session = await ChatSession.findById(id);
        if (!session) {
            return res.status(404).json({
                status: 'fail',
                message: 'Chat session not found'
            });
        }

        const searchCriteria = {
            query,
            sender,
            sentiment,
            dateFrom: dateFrom ? new Date(dateFrom) : null,
            dateTo: dateTo ? new Date(dateTo) : null,
            minLength: minLength ? parseInt(minLength) : null,
            maxLength: maxLength ? parseInt(maxLength) : null
        };

        const results = SearchService.advancedSearch(session.messages, searchCriteria);

        res.json({
            status: 'success',
            data: {
                sessionId: id,
                searchCriteria,
                results: results,
                total: results.length
            }
        });
    } catch (error) {
        console.error('Error in advanced search:', error);
        res.status(500).json({
            status: 'error',
            message: error.message
        });
    }
});

// Get search suggestions
router.get('/sessions/:id/search-suggestions', async (req, res) => {
    try {
        const { id } = req.params;
        const { q } = req.query;

        if (!q) {
            return res.status(400).json({
                status: 'fail',
                message: 'Query parameter "q" is required'
            });
        }

        console.log('Getting search suggestions for session:', id, 'query:', q);

        const session = await ChatSession.findById(id);
        if (!session) {
            return res.status(404).json({
                status: 'fail',
                message: 'Chat session not found'
            });
        }

        const suggestions = SearchService.getSearchSuggestions(session.messages, q);

        res.json({
            status: 'success',
            data: suggestions
        });
    } catch (error) {
        console.error('Error getting suggestions:', error);
        res.status(500).json({
            status: 'error',
            message: error.message
        });
    }
});

// Get session statistics
router.get('/sessions/:id/stats', async (req, res) => {
    try {
        const { id } = req.params;

        console.log('Getting stats for session:', id);

        const session = await ChatSession.findById(id);

        if (!session) {
            return res.status(404).json({
                status: 'fail',
                message: 'Chat session not found'
            });
        }

        const stats = calculateSessionStatistics(session);

        console.log('Session stats calculated');

        res.json({
            status: 'success',
            data: stats
        });
    } catch (error) {
        console.error('Error getting stats:', error);
        res.status(500).json({
            status: 'error',
            message: error.message
        });
    }
});

// Analyze conversation sentiment
router.get('/sessions/:id/sentiment', async (req, res) => {
    try {
        const { id } = req.params;

        console.log('Analyzing conversation sentiment for session:', id);

        const session = await ChatSession.findById(id);
        if (!session) {
            return res.status(404).json({
                status: 'fail',
                message: 'Chat session not found'
            });
        }

        const sentimentAnalysis = await SentimentAnalysis.analyzeConversationMood(session.messages);

        res.json({
            status: 'success',
            data: {
                sessionId: id,
                sentiment: sentimentAnalysis
            }
        });
    } catch (error) {
        console.error('Error analyzing sentiment:', error);
        res.status(500).json({
            status: 'error',
            message: error.message
        });
    }
});

// Export session data
router.get('/sessions/:id/export', async (req, res) => {
    try {
        const { id } = req.params;
        const { format = 'json' } = req.query;

        console.log('Exporting session:', id, 'format:', format);

        const session = await ChatSession.findById(id);
        if (!session) {
            return res.status(404).json({
                status: 'fail',
                message: 'Chat session not found'
            });
        }

        const exportData = prepareExportData(session, format);

        res.setHeader('Content-Disposition', `attachment; filename="chat-session-${id}.${format}"`);
        
        if (format === 'json') {
            res.setHeader('Content-Type', 'application/json');
            res.json(exportData);
        } else if (format === 'txt') {
            res.setHeader('Content-Type', 'text/plain');
            res.send(exportData);
        } else {
            res.status(400).json({
                status: 'fail',
                message: 'Unsupported export format'
            });
        }
    } catch (error) {
        console.error('Error exporting session:', error);
        res.status(500).json({
            status: 'error',
            message: error.message
        });
    }
});

// Health check
router.get('/health', (req, res) => {
    res.json({
        status: 'success',
        data: {
            service: 'chat',
            status: 'operational',
            timestamp: new Date().toISOString(),
            version: '1.0.0'
        },
        message: 'Chat service is healthy'
    });
});

// Helper function to update session metadata
async function updateSessionMetadata(session) {
    try {
        // Update summary if needed
        if (session.messages.length >= 3 && !session.summary) {
            const userMessages = session.messages
                .filter(m => m.sender === 'user')
                .slice(-3)
                .map(m => m.content);
            
            if (userMessages.length > 0) {
                const topics = extractTopics(userMessages.join(' '));
                session.summary = `Conversation about: ${topics.join(', ')}`;
                await session.save();
            }
        }

        // Update personality insights
        if (session.messages.length % 5 === 0) { // Every 5 messages
            await updatePersonalityInsights(session);
        }
    } catch (error) {
        console.error('Error updating session metadata:', error);
    }
}

// Helper function to update personality insights
async function updatePersonalityInsights(session) {
    try {
        const userMessages = session.messages
            .filter(m => m.sender === 'user')
            .map(m => m.content);

        if (userMessages.length > 0) {
            const allText = userMessages.join(' ');
            
            // Simple personality insights based on text analysis
            const insights = {
                communicationStyle: analyzeCommunicationStyle(allText),
                topicsOfInterest: extractTopics(allText).slice(0, 5),
                averageMessageLength: Math.round(allText.length / userMessages.length),
                languagePreference: /[\u0600-\u06FF]/.test(allText) ? 'arabic' : 'english'
            };

            session.userPersonalityInsights = insights;
            await session.save();
        }
    } catch (error) {
        console.error('Error updating personality insights:', error);
    }
}

// Helper function to analyze communication style
function analyzeCommunicationStyle(text) {
    const length = text.length;
    const wordCount = text.split(/\s+/).length;
    const avgWordLength = length / wordCount;

    if (avgWordLength > 6) return 'formal';
    if (text.includes('!') || text.includes('😊') || text.includes('😂')) return 'enthusiastic';
    if (text.includes('?') > text.length * 0.05) return 'inquisitive';
    return 'balanced';
}

// Helper function to extract topics
function extractTopics(text) {
    const commonTopics = {
        technology: ['ai', 'programming', 'code', 'software', 'tech', 'computer', 'internet', 'digital'],
        business: ['company', 'business', 'money', 'profit', 'market', 'customer', 'sale', 'work'],
        education: ['learn', 'study', 'school', 'university', 'course', 'teacher', 'student', 'education'],
        health: ['health', 'medical', 'doctor', 'hospital', 'medicine', 'fitness', 'diet', 'exercise'],
        entertainment: ['movie', 'music', 'game', 'fun', 'entertainment', 'show', 'artist', 'song']
    };

    const foundTopics = [];
    const lowerText = text.toLowerCase();

    Object.entries(commonTopics).forEach(([topic, keywords]) => {
        if (keywords.some(keyword => lowerText.includes(keyword))) {
            foundTopics.push(topic);
        }
    });

    return foundTopics.length > 0 ? foundTopics : ['general discussion'];
}

// Helper function to calculate session statistics
function calculateSessionStatistics(session) {
    const stats = {
        totalMessages: session.messages.length,
        userMessages: session.messages.filter(m => m.sender === 'user').length,
        aiMessages: session.messages.filter(m => m.sender === 'ai').length,
        firstMessage: session.messages[0]?.timestamp,
        lastMessage: session.messages[session.messages.length - 1]?.timestamp,
        sentimentBreakdown: calculateSentimentStats(session.messages),
        averageResponseTime: calculateAverageResponseTime(session.messages),
        mostActiveHour: findMostActiveHour(session.messages),
        popularTopics: extractTopics(session.messages.map(m => m.content).join(' '))
    };

    return stats;
}

// Helper function to calculate sentiment statistics
function calculateSentimentStats(messages) {
    const sentiments = {
        positive: 0,
        negative: 0,
        neutral: 0
    };

    messages.forEach(message => {
        const sentiment = message.sentiment || 'neutral';
        if (sentiments.hasOwnProperty(sentiment)) {
            sentiments[sentiment]++;
        }
    });

    const total = messages.length;
    return {
        counts: sentiments,
        percentages: {
            positive: total > 0 ? (sentiments.positive / total * 100).toFixed(1) : 0,
            negative: total > 0 ? (sentiments.negative / total * 100).toFixed(1) : 0,
            neutral: total > 0 ? (sentiments.neutral / total * 100).toFixed(1) : 0
        }
    };
}

// Helper function to calculate average response time
function calculateAverageResponseTime(messages) {
    let totalTime = 0;
    let responsePairs = 0;

    for (let i = 0; i < messages.length - 1; i++) {
        const current = messages[i];
        const next = messages[i + 1];

        if (current.sender === 'user' && next.sender === 'ai') {
            const responseTime = next.timestamp - current.timestamp;
            totalTime += responseTime;
            responsePairs++;
        }
    }

    return responsePairs > 0 ? totalTime / responsePairs : 0;
}

// Helper function to find most active hour
function findMostActiveHour(messages) {
    const hourCounts = Array(24).fill(0);

    messages.forEach(message => {
        const hour = new Date(message.timestamp).getHours();
        hourCounts[hour]++;
    });

    const maxCount = Math.max(...hourCounts);
    const mostActiveHour = hourCounts.indexOf(maxCount);

    return {
        hour: mostActiveHour,
        count: maxCount,
        formatted: `${mostActiveHour}:00 - ${mostActiveHour + 1}:00`
    };
}

// Helper function to prepare export data
function prepareExportData(session, format) {
    if (format === 'json') {
        return {
            session: {
                id: session._id,
                title: session.title,
                createdAt: session.createdAt,
                updatedAt: session.updatedAt,
                summary: session.summary,
                messageCount: session.messages.length,
                messages: session.messages
            },
            exportInfo: {
                exportedAt: new Date().toISOString(),
                format: 'json',
                version: '1.0'
            }
        };
    } else if (format === 'txt') {
        let text = `FBT AI Chat Export\n`;
        text += `Session: ${session.title}\n`;
        text += `Created: ${session.createdAt}\n`;
        text += `Last Updated: ${session.updatedAt}\n`;
        text += `Total Messages: ${session.messages.length}\n`;
        text += `Summary: ${session.summary}\n\n`;
        text += `MESSAGES:\n${'='.repeat(50)}\n\n`;

        session.messages.forEach((message, index) => {
            const sender = message.sender === 'user' ? 'You' : 'FBT AI';
            const time = new Date(message.timestamp).toLocaleString();
            text += `${index + 1}. [${time}] ${sender}:\n`;
            text += `${message.content}\n\n`;
        });

        return text;
    }

    return session;
}

module.exports = router;