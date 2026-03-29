const axios = require('axios');

async function fetchGovernmentData(date, region) {
    // Simulate API call to government data source
    // In production, replace with actual API endpoints
    
    return new Promise((resolve) => {
        setTimeout(() => {
            const mockData = {
                consumption: Math.round(50 + Math.random() * 50),
                temperature: Math.round(15 + Math.random() * 25),
                timestamp: new Date().toISOString(),
                source: 'Government Energy Database'
            };
            resolve(mockData);
        }, 1000);
    });
}

async function fetchHistoricalData(region, startDate, endDate) {
    // Fetch historical data from government API
    // Implementation depends on actual API
    
    return new Promise((resolve) => {
        setTimeout(() => {
            const data = [];
            const start = new Date(startDate);
            const end = new Date(endDate);
            
            for (let d = start; d <= end; d.setDate(d.getDate() + 1)) {
                data.push({
                    date: d.toISOString().split('T')[0],
                    consumption: Math.round(40 + Math.random() * 60),
                    temperature: Math.round(10 + Math.random() * 30),
                    region
                });
            }
            resolve(data);
        }, 1500);
    });
}

module.exports = { fetchGovernmentData, fetchHistoricalData };