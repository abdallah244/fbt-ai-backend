const natural = require('natural');
const stopword = require('stopword');

class SearchService {
    constructor() {
        this.tokenizer = new natural.WordTokenizer();
        this.tfidf = new natural.TfIdf();
        
        // Arabic and English stop words
        this.stopWords = {
            en: stopword.eng,
            ar: ['في', 'من', 'إلى', 'على', 'أن', 'ما', 'هذا', 'هذه', 'كان', 'يكون']
        };
    }

    // Index messages for search
    indexMessages(messages, sessionId) {
        const indexedMessages = messages.map((message, index) => ({
            id: `${sessionId}-${index}`,
            content: message.content,
            sender: message.sender,
            timestamp: message.timestamp,
            sentiment: message.sentiment,
            tokens: this.tokenizeText(message.content, this.detectLanguage(message.content))
        }));

        // Build TF-IDF index
        this.tfidf = new natural.TfIdf();
        indexedMessages.forEach(doc => {
            this.tfidf.addDocument(doc.tokens.join(' '));
        });

        return indexedMessages;
    }

    // Search in messages
    searchMessages(messages, query, options = {}) {
        const {
            limit = 10,
            offset = 0,
            sender = null,
            dateRange = null,
            sentiment = null
        } = options;

        const queryLanguage = this.detectLanguage(query);
        const queryTokens = this.tokenizeText(query, queryLanguage);

        // Filter messages first
        let filteredMessages = messages.filter(message => {
            let match = true;

            if (sender) match = match && message.sender === sender;
            if (sentiment) match = match && message.sentiment === sentiment;
            if (dateRange) {
                const messageDate = new Date(message.timestamp);
                match = match && messageDate >= dateRange.start && messageDate <= dateRange.end;
            }

            return match;
        });

        // Score messages by relevance
        const scoredMessages = filteredMessages.map(message => {
            const score = this.calculateRelevanceScore(message.content, queryTokens, queryLanguage);
            return { ...message, score };
        });

        // Sort by relevance score
        scoredMessages.sort((a, b) => b.score - a.score);

        // Apply pagination
        const paginatedResults = scoredMessages.slice(offset, offset + limit);

        return {
            results: paginatedResults,
            total: scoredMessages.length,
            query,
            filters: options
        };
    }

    // Calculate relevance score between text and query
    calculateRelevanceScore(text, queryTokens, language) {
        const textTokens = this.tokenizeText(text, language);
        
        // Exact match bonus
        const exactMatches = queryTokens.filter(token => 
            text.toLowerCase().includes(token.toLowerCase())
        ).length;

        // Token overlap
        const tokenOverlap = queryTokens.filter(token =>
            textTokens.some(textToken => this.similarTokens(textToken, token))
        ).length;

        // Position bonus (matches at beginning have higher score)
        const positionBonus = this.calculatePositionBonus(text, queryTokens);

        return (exactMatches * 2) + tokenOverlap + positionBonus;
    }

    // Tokenize text with language support
    tokenizeText(text, language) {
        let tokens = this.tokenizer.tokenize(text.toLowerCase());
        
        // Remove stop words
        if (this.stopWords[language]) {
            tokens = stopword.removeStopwords(tokens, this.stopWords[language]);
        }

        // Stem tokens
        const stemmer = language === 'ar' ? 
            natural.StemmerAr : natural.PorterStemmer;
        
        return tokens.map(token => stemmer.stem(token));
    }

    // Detect language of text
    detectLanguage(text) {
        const arabicRegex = /[\u0600-\u06FF]/;
        return arabicRegex.test(text) ? 'ar' : 'en';
    }

    // Check if tokens are similar
    similarTokens(token1, token2) {
        const distance = natural.JaroWinklerDistance(token1, token2);
        return distance > 0.8;
    }

    // Calculate position bonus for matches
    calculatePositionBonus(text, queryTokens) {
        let bonus = 0;
        const lowerText = text.toLowerCase();

        queryTokens.forEach(token => {
            const position = lowerText.indexOf(token);
            if (position !== -1) {
                // Higher bonus for matches at the beginning
                bonus += Math.max(0, 1 - (position / text.length));
            }
        });

        return bonus;
    }

    // Advanced search with multiple fields
    advancedSearch(messages, searchCriteria) {
        const {
            query,
            sender,
            sentiment,
            dateFrom,
            dateTo,
            minLength,
            maxLength
        } = searchCriteria;

        return messages.filter(message => {
            let match = true;

            // Text content match
            if (query) {
                const queryTokens = this.tokenizeText(query, this.detectLanguage(query));
                const score = this.calculateRelevanceScore(message.content, queryTokens, this.detectLanguage(message.content));
                match = match && score > 0;
            }

            // Sender filter
            if (sender) match = match && message.sender === sender;

            // Sentiment filter
            if (sentiment) match = match && message.sentiment === sentiment;

            // Date range filter
            if (dateFrom) match = match && new Date(message.timestamp) >= new Date(dateFrom);
            if (dateTo) match = match && new Date(message.timestamp) <= new Date(dateTo);

            // Length filters
            if (minLength) match = match && message.content.length >= minLength;
            if (maxLength) match = match && message.content.length <= maxLength;

            return match;
        });
    }

    // Get search suggestions
    getSearchSuggestions(messages, partialQuery) {
        const language = this.detectLanguage(partialQuery);
        const allWords = new Set();

        // Collect all unique words from messages
        messages.forEach(message => {
            const tokens = this.tokenizeText(message.content, this.detectLanguage(message.content));
            tokens.forEach(token => allWords.add(token));
        });

        // Filter words that start with the partial query
        const suggestions = Array.from(allWords).filter(word =>
            word.toLowerCase().startsWith(partialQuery.toLowerCase())
        ).slice(0, 10); // Limit to 10 suggestions

        return {
            query: partialQuery,
            suggestions,
            total: suggestions.length
        };
    }
}

module.exports = new SearchService();