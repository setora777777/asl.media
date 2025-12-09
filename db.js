// ====== YAXSHILANGAN MA'LUMOTLAR BAZASI ======

const MovieDB = {
    // API Configuration
    config: {
        baseURL: 'https://api.aslmedia.net',
        apiKey: 'aslmedia_2025_key', // Real loyihada environment variable dan olinadi
        timeout: 10000
    },
    
    // Movies database with complete data
    movies: [
        {
            id: 1,
            slug: 'eshref-va-ruya',
            title: "Eshref va Ruya",
            originalTitle: "Esref ve Rüya",
            description: "Muhabbat, sadoqat va oilaviy qadriyatlar haqida turk seriali.",
            year: 2025,
            quality: "HD",
            duration: "45 min",
            type: "serial",
            category: "drama",
            language: "o'zbek",
            country: "Turkiya",
            rating: 8.7,
            views: 1500000,
            poster: "/images/posters/eshrefruya.webp",
            backdrop: "/images/backdrops/eshrefruya-bg.webp",
            trailer: "https://youtube.com/watch?v=...",
            episodes: 150,
            seasons: 3,
            actors: ["Burak Deniz", "Hande Erçel", "Kaan Urgancıoğlu"],
            director: "Ali Bilgin",
            isPremiere: true,
            isTrending: true,
            createdAt: "2025-01-15",
            updatedAt: "2025-12-03"
        },
        {
            id: 2,
            slug: 'galati-narsalar',
            title: "G'alati narsalar",
            originalTitle: "Stranger Things",
            description: "Bolalar g'oyib bo'lgan do'stini qidirishda maxfiy davlat laboratoriyasini ochadi.",
            year: 2025,
            quality: "4K",
            duration: "50 min",
            type: "serial",
            category: "fantasy",
            language: "o'zbek",
            country: "USA",
            rating: 8.8,
            views: 2500000,
            poster: "/images/posters/galatinarsalar.webp",
            backdrop: "/images/backdrops/stranger-bg.webp",
            trailer: "https://youtube.com/watch?v=...",
            episodes: 34,
            seasons: 4,
            actors: ["Millie Bobby Brown", "Finn Wolfhard", "Winona Ryder"],
            director: "The Duffer Brothers",
            isPremiere: true,
            isTrending: true,
            createdAt: "2025-11-10",
            updatedAt: "2025-12-01"
        },
        // ... boshqa filmlar
    ],
    
    // API Methods
    async getAllMovies() {
        try {
            // Real loyihada fetch() ishlatiladi
            // const response = await fetch(`${this.config.baseURL}/movies`);
            // return await response.json();
            
            // Hozircha mock data qaytaramiz
            return {
                success: true,
                data: this.movies,
                total: this.movies.length,
                timestamp: new Date().toISOString()
            };
        } catch (error) {
            return {
                success: false,
                error: error.message,
                data: []
            };
        }
    },
    
    async getMovieById(id) {
        const movie = this.movies.find(m => m.id === id);
        return {
            success: !!movie,
            data: movie || null
        };
    },
    
    async getMovieBySlug(slug) {
        const movie = this.movies.find(m => m.slug === slug);
        return {
            success: !!movie,
            data: movie || null
        };
    },
    
    async searchMovies(query, filters = {}) {
        const { category, type, year, quality } = filters;
        
        let results = this.movies.filter(movie => {
            const matchesQuery = movie.title.toLowerCase().includes(query.toLowerCase()) ||
                               movie.description.toLowerCase().includes(query.toLowerCase());
            
            const matchesCategory = !category || movie.category === category;
            const matchesType = !type || movie.type === type;
            const matchesYear = !year || movie.year === year;
            const matchesQuality = !quality || movie.quality === quality;
            
            return matchesQuery && matchesCategory && matchesType && matchesYear && matchesQuality;
        });
        
        return {
            success: true,
            data: results,
            total: results.length,
            query,
            filters
        };
    },
    
    async getPremieres() {
        const premieres = this.movies.filter(m => m.isPremiere);
        return {
            success: true,
            data: premieres,
            total: premieres.length
        };
    },
    
    async getTrending() {
        const trending = this.movies.filter(m => m.isTrending)
                                   .sort((a, b) => b.views - a.views)
                                   .slice(0, 10);
        return {
            success: true,
            data: trending,
            total: trending.length
        };
    },
    
    async getByCategory(category) {
        const movies = this.movies.filter(m => m.category === category);
        return {
            success: true,
            data: movies,
            total: movies.length,
            category
        };
    },
    
    async getByType(type) {
        const movies = this.movies.filter(m => m.type === type);
        return {
            success: true,
            data: movies,
            total: movies.length,
            type
        };
    },
    
    async getSimilarMovies(movieId, limit = 5) {
        const movie = await this.getMovieById(movieId);
        if (!movie.data) return { success: false, data: [] };
        
        const similar = this.movies
            .filter(m => 
                m.id !== movieId && 
                (m.category === movie.data.category || 
                 m.type === movie.data.type)
            )
            .slice(0, limit);
        
        return {
            success: true,
            data: similar,
            total: similar.length
        };
    },
    
    async addView(movieId) {
        const movie = this.movies.find(m => m.id === movieId);
        if (movie) {
            movie.views = (movie.views || 0) + 1;
            movie.updatedAt = new Date().toISOString();
            return { success: true, views: movie.views };
        }
        return { success: false };
    },
    
    async updateRating(movieId, rating) {
        const movie = this.movies.find(m => m.id === movieId);
        if (movie) {
            // Simple average calculation
            const currentRating = movie.rating || 0;
            const totalRatings = movie.ratingCount || 0;
            movie.rating = ((currentRating * totalRatings) + rating) / (totalRatings + 1);
            movie.ratingCount = (movie.ratingCount || 0) + 1;
            movie.updatedAt = new Date().toISOString();
            return { success: true, rating: movie.rating };
        }
        return { success: false };
    },
    
    // LocalStorage operations for user data
    getUserFavorites() {
        try {
            const favorites = JSON.parse(localStorage.getItem('asl_favorites')) || [];
            const favoriteMovies = this.movies.filter(m => favorites.includes(m.id));
            return {
                success: true,
                data: favoriteMovies,
                total: favoriteMovies.length
            };
        } catch (error) {
            return {
                success: false,
                error: error.message,
                data: []
            };
        }
    },
    
    toggleFavorite(movieId) {
        try {
            let favorites = JSON.parse(localStorage.getItem('asl_favorites')) || [];
            
            if (favorites.includes(movieId)) {
                favorites = favorites.filter(id => id !== movieId);
                localStorage.setItem('asl_favorites', JSON.stringify(favorites));
                return { success: true, action: 'removed', favorites };
            } else {
                favorites.push(movieId);
                localStorage.setItem('asl_favorites', JSON.stringify(favorites));
                return { success: true, action: 'added', favorites };
            }
        } catch (error) {
            return { success: false, error: error.message };
        }
    },
    
    getWatchHistory() {
        try {
            const history = JSON.parse(localStorage.getItem('asl_watch_history')) || [];
            // Sort by watch time (most recent first)
            const sortedHistory = history.sort((a, b) => new Date(b.watchedAt) - new Date(a.watchedAt));
            
            // Get movie details for each history item
            const historyWithDetails = sortedHistory.map(item => {
                const movie = this.movies.find(m => m.id === item.movieId);
                return { ...item, movie };
            }).filter(item => item.movie); // Remove if movie not found
            
            return {
                success: true,
                data: historyWithDetails,
                total: historyWithDetails.length
            };
        } catch (error) {
            return {
                success: false,
                error: error.message,
                data: []
            };
        }
    },
    
    addToWatchHistory(movieId, progress = 0) {
        try {
            let history = JSON.parse(localStorage.getItem('asl_watch_history')) || [];
            
            // Remove existing entry
            history = history.filter(item => item.movieId !== movieId);
            
            // Add new entry
            history.push({
                movieId,
                progress,
                watchedAt: new Date().toISOString(),
                completed: progress >= 90 // 90% dan oshsa completed hisoblanadi
            });
            
            // Keep only last 100 items
            history = history.slice(-100);
            
            localStorage.setItem('asl_watch_history', JSON.stringify(history));
            
            return {
                success: true,
                data: history,
                total: history.length
            };
        } catch (error) {
            return { success: false, error: error.message };
        }
    }
};

// Export for use in other files
if (typeof module !== 'undefined' && module.exports) {
    module.exports = MovieDB;
} else {
    window.MovieDB = MovieDB;
}