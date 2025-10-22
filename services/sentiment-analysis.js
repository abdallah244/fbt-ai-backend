const express = require('express');
const SentimentAnalysis = require('../services/sentiment-analysis');
const router = express.Router();

// Analyze text sentiment
router.post('/analyze', async (req, res) => {
    try {
        const { text, language = 'auto' } = req.body;

        if (!text || text.trim().length === 0) {
            return res.status(400).json({
                status: 'fail',
                message: 'Text is required and cannot be empty'
            });
        }

        console.log('Analyzing sentiment for text:', text.substring(0, 100));

        const sentimentResult = await SentimentAnalysis.analyzeText(text, language);

        res.json({
            status: 'success',
            data: sentimentResult,
            message: 'Sentiment analysis completed successfully'
        });
    } catch (error) {
        console.error('Sentiment analysis error:', error);
        res.status(500).json({
            status: 'error',
            message: 'Failed to analyze sentiment: ' + error.message
        });
    }
});

// Batch analyze multiple texts
router.post('/analyze-batch', async (req, res) => {
    try {
        const { texts, language = 'auto' } = req.body;

        if (!texts || !Array.isArray(texts) || texts.length === 0) {
            return res.status(400).json({
                status: 'fail',
                message: 'Texts array is required and cannot be empty'
            });
        }

        if (texts.length > 50) {
            return res.status(400).json({
                status: 'fail',
                message: 'Maximum 50 texts allowed per batch'
            });
        }

        console.log('Batch analyzing sentiment for', texts.length, 'texts');

        const results = [];
        for (const text of texts) {
            try {
                const sentiment = await SentimentAnalysis.analyzeText(text, language);
                results.push({
                    text: text.substring(0, 200),
                    sentiment: sentiment.sentiment,
                    confidence: sentiment.confidence,
                    emotions: sentiment.emotions
                });
            } catch (error) {
                results.push({
                    text: text.substring(0, 200),
                    sentiment: 'neutral',
                    confidence: 0.5,
                    emotions: [],
                    error: error.message
                });
            }
        }

        const summary = {
            total: results.length,
            positive: results.filter(r => r.sentiment === 'positive').length,
            negative: results.filter(r => r.sentiment === 'negative').length,
            neutral: results.filter(r => r.sentiment === 'neutral').length,
            averageConfidence: results.reduce((sum, r) => sum + r.confidence, 0) / results.length
        };

        res.json({
            status: 'success',
            data: {
                results,
                summary
            },
            message: `Batch analysis completed for ${texts.length} texts`
        });
    } catch (error) {
        console.error('Batch sentiment analysis error:', error);
        res.status(500).json({
            status: 'error',
            message: 'Failed to perform batch sentiment analysis: ' + error.message
        });
    }
});

// Analyze conversation mood and trends
router.post('/analyze-conversation', async (req, res) => {
    try {
        const { messages, language = 'auto' } = req.body;

        if (!messages || !Array.isArray(messages)) {
            return res.status(400).json({
                status: 'fail',
                message: 'Messages array is required'
            });
        }

        console.log('Analyzing conversation with', messages.length, 'messages');

        const conversationMood = await SentimentAnalysis.analyzeConversationMood(messages);

        // Additional analysis: emotion trends over time
        const emotionTrends = analyzeEmotionTrends(messages);
        const dominantTopics = extractDominantTopics(messages);

        res.json({
            status: 'success',
            data: {
                mood: conversationMood,
                trends: emotionTrends,
                topics: dominantTopics,
                messageCount: messages.length
            },
            message: 'Conversation analysis completed successfully'
        });
    } catch (error) {
        console.error('Conversation analysis error:', error);
        res.status(500).json({
            status: 'error',
            message: 'Failed to analyze conversation: ' + error.message
        });
    }
});

// Get sentiment statistics
router.post('/statistics', async (req, res) => {
    try {
        const { messages } = req.body;

        if (!messages || !Array.isArray(messages)) {
            return res.status(400).json({
                status: 'fail',
                message: 'Messages array is required'
            });
        }

        console.log('Calculating sentiment statistics for', messages.length, 'messages');

        const statistics = calculateSentimentStatistics(messages);

        res.json({
            status: 'success',
            data: statistics,
            message: 'Sentiment statistics calculated successfully'
        });
    } catch (error) {
        console.error('Sentiment statistics error:', error);
        res.status(500).json({
            status: 'error',
            message: 'Failed to calculate sentiment statistics: ' + error.message
        });
    }
});

// Real-time sentiment monitoring (WebSocket simulation)
router.post('/monitor', async (req, res) => {
    try {
        const { text, sessionId, userId } = req.body;

        if (!text) {
            return res.status(400).json({
                status: 'fail',
                message: 'Text is required'
            });
        }

        console.log('Real-time sentiment monitoring for session:', sessionId);

        const sentiment = await SentimentAnalysis.analyzeText(text);
        
        // Simulate real-time alerts for extreme sentiments
        const alerts = [];
        if (sentiment.sentiment === 'negative' && sentiment.confidence > 0.8) {
            alerts.push({
                type: 'high_negative_sentiment',
                message: 'High negative sentiment detected',
                severity: 'medium',
                confidence: sentiment.confidence
            });
        }

        if (sentiment.sentiment === 'positive' && sentiment.confidence > 0.9) {
            alerts.push({
                type: 'high_positive_sentiment',
                message: 'Very positive sentiment detected',
                severity: 'low',
                confidence: sentiment.confidence
            });
        }

        res.json({
            status: 'success',
            data: {
                sentiment,
                alerts,
                sessionId,
                timestamp: new Date().toISOString()
            },
            message: 'Real-time monitoring completed'
        });
    } catch (error) {
        console.error('Real-time monitoring error:', error);
        res.status(500).json({
            status: 'error',
            message: 'Failed to perform real-time monitoring: ' + error.message
        });
    }
});

// Health check for sentiment analysis service
router.get('/health', async (req, res) => {
    try {
        // Test with a simple text to verify service is working
        const testResult = await SentimentAnalysis.analyzeText('Hello, this is a test.');

        res.json({
            status: 'success',
            data: {
                service: 'sentiment-analysis',
                status: 'operational',
                timestamp: new Date().toISOString(),
                testResult: {
                    sentiment: testResult.sentiment,
                    confidence: testResult.confidence
                }
            },
            message: 'Sentiment analysis service is healthy'
        });
    } catch (error) {
        res.status(500).json({
            status: 'error',
            data: {
                service: 'sentiment-analysis',
                status: 'degraded',
                timestamp: new Date().toISOString(),
                error: error.message
            },
            message: 'Sentiment analysis service is experiencing issues'
        });
    }
});

// Helper function to analyze emotion trends
function analyzeEmotionTrends(messages) {
    const hourlyTrends = {};
    const dailyTrends = {};

    messages.forEach(message => {
        const date = new Date(message.timestamp);
        const hourKey = date.toISOString().slice(0, 13); // YYYY-MM-DDTHH
        const dayKey = date.toISOString().slice(0, 10); // YYYY-MM-DD

        if (!hourlyTrends[hourKey]) {
            hourlyTrends[hourKey] = { positive: 0, negative: 0, neutral: 0, total: 0 };
        }
        if (!dailyTrends[dayKey]) {
            dailyTrends[dayKey] = { positive: 0, negative: 0, neutral: 0, total: 0 };
        }

        const sentiment = message.sentiment || 'neutral';
        hourlyTrends[hourKey][sentiment]++;
        hourlyTrends[hourKey].total++;
        dailyTrends[dayKey][sentiment]++;
        dailyTrends[dayKey].total++;
    });

    return {
        hourly: Object.entries(hourlyTrends).map(([hour, data]) => ({
            hour,
            ...data,
            dominant: Object.keys(data).reduce((a, b) => 
                data[a] > data[b] ? a : b
            )
        })),
        daily: Object.entries(dailyTrends).map(([day, data]) => ({
            day,
            ...data,
            dominant: Object.keys(data).reduce((a, b) => 
                data[a] > data[b] ? a : b
            )
        }))
    };
}

// Helper function to extract dominant topics
function extractDominantTopics(messages) {
    const topicKeywords = {
        technology: ['ai', 'programming', 'code', 'software', 'tech', 'computer', 'algorithm'],
        business: ['company', 'business', 'money', 'profit', 'market', 'customer', 'sale'],
        education: ['learn', 'study', 'school', 'university', 'course', 'teacher', 'student'],
        health: ['health', 'medical', 'doctor', 'hospital', 'medicine', 'fitness', 'diet'],
        entertainment: ['movie', 'music', 'game', 'fun', 'entertainment', 'show', 'artist']
    };

    const topicCounts = {};
    Object.keys(topicKeywords).forEach(topic => {
        topicCounts[topic] = 0;
    });

    messages.forEach(message => {
        const text = message.content.toLowerCase();
        Object.entries(topicKeywords).forEach(([topic, keywords]) => {
            if (keywords.some(keyword => text.includes(keyword))) {
                topicCounts[topic]++;
            }
        });
    });

    return Object.entries(topicCounts)
        .filter(([_, count]) => count > 0)
        .sort(([_, a], [__, b]) => b - a)
        .slice(0, 3)
        .map(([topic, count]) => ({ topic, count }));
}

// Helper function to calculate sentiment statistics
function calculateSentimentStatistics(messages) {
    const stats = {
        totalMessages: messages.length,
        sentimentDistribution: { positive: 0, negative: 0, neutral: 0 },
        averageMessageLength: 0,
        sentimentOverTime: [],
        mostPositiveMessage: null,
        mostNegativeMessage: null
    };

    let totalLength = 0;
    let maxPositiveScore = -1;
    let maxNegativeScore = -1;

    messages.forEach(message => {
        const sentiment = message.sentiment || 'neutral';
        stats.sentimentDistribution[sentiment]++;
        
        totalLength += message.content.length;

        // Track sentiment over time
        stats.sentimentOverTime.push({
            timestamp: message.timestamp,
            sentiment: sentiment,
            content: message.content.substring(0, 100)
        });

        // Find most extreme sentiments
        if (sentiment === 'positive' && message.confidence > maxPositiveScore) {
            maxPositiveScore = message.confidence;
            stats.mostPositiveMessage = {
                content: message.content,
                confidence: message.confidence,
                timestamp: message.timestamp
            };
        }

        if (sentiment === 'negative' && message.confidence > maxNegativeScore) {
            maxNegativeScore = message.confidence;
            stats.mostNegativeMessage = {
                content: message.content,
                confidence: message.confidence,
                timestamp: message.timestamp
            };
        }
    });

    stats.averageMessageLength = totalLength / messages.length;

    return stats;
}

module.exports = router;