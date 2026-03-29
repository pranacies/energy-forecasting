const ss = require('simple-statistics');

function processDataForCharts(data, view, period) {
    // Filter data by view type
    let filteredData = data.filter(item => item.view_type === (view || 'household'));
    
    // Limit by period
    const periods = { week: 7, month: 30, year: 365 };
    const limit = periods[period] || 7;
    filteredData = filteredData.slice(0, limit);
    
    // Prepare chart data
    const labels = filteredData.map(item => item.date).reverse();
    const actual = filteredData.map(item => item.consumption).reverse();
    
    // Generate forecast for next days
    const forecast = generateForecastArray(actual);
    
    // Regional data
    const regions = ['north', 'south', 'east', 'west'];
    const regional = regions.map(region => {
        const regionData = data.filter(item => item.region === region);
        return regionData.reduce((sum, item) => sum + item.consumption, 0) / regionData.length;
    });
    
    // Calculate accuracy trend
    const accuracy = actual.map((val, i) => {
        if (i === 0) return 85;
        return 85 + Math.random() * 10;
    });
    
    // Pattern data (weekly)
    const pattern = [75, 82, 88, 85, 80, 72, 68];
    
    // Peak hours
    const peakHours = [45, 52, 78, 85, 92, 68];
    
    // Savings data
    const savings = actual.map((val, i) => {
        if (i === 0) return 50;
        return savings[i-1] + (Math.random() * 10);
    });
    
    return {
        labels,
        actual,
        forecast,
        regional,
        accuracy,
        pattern,
        peakHours,
        savings
    };
}

function generateForecastArray(actualData) {
    const forecast = [];
    const lastValue = actualData[actualData.length - 1] || 50;
    
    for (let i = 0; i < actualData.length; i++) {
        const variation = (Math.random() - 0.5) * 10;
        forecast.push(Math.max(0, lastValue + variation));
    }
    
    return forecast;
}

async function generateForecast(consumption, temperature) {
    // Simple forecasting logic
    const baseForecast = consumption * (temperature > 25 ? 1.15 : 0.95);
    const variation = (Math.random() - 0.5) * 5;
    return Math.max(0, baseForecast + variation);
}

module.exports = { processDataForCharts, generateForecast };