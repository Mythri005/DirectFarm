const marketPrices = require('../data/marketPrices.json');

// Get market price for a crop
const getMarketPrice = (cropName, location) => {
    const crop = marketPrices.find(
        item => item.crop.toLowerCase() === cropName.toLowerCase() 
    );
    
    if (crop) {
        return crop.price;
    }
    
    // Default price if not found
    return {
        min: 20,
        max: 50,
        average: 35
    };
};

// Calculate savings percentage
const calculateSavings = (farmerPrice, marketPrice) => {
    if (!marketPrice || marketPrice.average === 0) return 0;
    const savings = marketPrice.average - farmerPrice;
    const percentage = (savings / marketPrice.average) * 100;
    return Math.max(0, Math.round(percentage));
};

// Compare prices and return transparency data
const getPriceTransparency = (farmerPrice, cropName, location) => {
    const marketData = getMarketPrice(cropName, location);
    const savingsPercent = calculateSavings(farmerPrice, marketData);
    
    return {
        farmerPrice: farmerPrice,
        marketPrice: marketData.average,
        savings: marketData.average - farmerPrice,
        savingsPercent: savingsPercent,
        message: savingsPercent > 0 
            ? `Customer saves ${savingsPercent}% compared to market price!`
            : 'Fair price compared to market',
        isFairPrice: savingsPercent >= 0
    };
};

// Recommend fair price for farmer
const recommendPrice = (cropName, location) => {
    const marketData = getMarketPrice(cropName, location);
    const recommendedPrice = marketData.average * 0.85; // 15% below market
    
    return {
        crop: cropName,
        marketPrice: marketData.average,
        recommendedPrice: Math.round(recommendedPrice),
        expectedProfit: Math.round(recommendedPrice * 0.3),
        note: 'Price recommended for competitive advantage'
    };
};

// Get seasonal trend
const getSeasonalTrend = (cropName) => {
    const trends = {
        'rice': { season: 'Kharif (June-Nov)', demand: 'High' },
        'wheat': { season: 'Rabi (Oct-Mar)', demand: 'High' },
        'tomato': { season: 'Year-round', demand: 'Very High' },
        'potato': { season: 'Rabi (Oct-Jan)', demand: 'High' },
        'onion': { season: 'Rabi & Kharif', demand: 'Very High' },
        'apple': { season: 'Aug-Nov', demand: 'High' },
        'mango': { season: 'Apr-Jul', demand: 'Very High' },
        'banana': { season: 'Year-round', demand: 'High' }
    };
    
    return trends[cropName.toLowerCase()] || { season: 'Varies', demand: 'Medium' };
};

module.exports = {
    getMarketPrice,
    calculateSavings,
    getPriceTransparency,
    recommendPrice,
    getSeasonalTrend
};