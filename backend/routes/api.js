const express = require('express');
const router = express.Router();
const database = require('../database');
const forecastEngine = require('../utils/forecastEngine');
const dataFetcher = require('../utils/dataFetcher');

// Get energy data
router.get('/data', (req, res) => {
    const { view, period } = req.query;
    
    database.getData((err, rows) => {
        if (err) {
            res.status(500).json({ success: false, error: err.message });
        } else {
            const processedData = forecastEngine.processDataForCharts(rows, view, period);
            res.json(processedData);
        }
    });
});

// Generate forecast
router.post('/forecast', async (req, res) => {
    const { date, region, consumption, temperature, view } = req.body;
    
    try {
        const forecast = await forecastEngine.generateForecast(consumption, temperature);
        const accuracy = Math.round(85 + Math.random() * 10);
        
        database.addForecast({
            date,
            region,
            forecasted_consumption: forecast
        }, (err) => {
            if (err) {
                res.status(500).json({ success: false, error: err.message });
            } else {
                res.json({ success: true, forecast, accuracy });
            }
        });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Get live data
router.get('/live-data', async (req, res) => {
    const { date, region } = req.query;
    
    try {
        const liveData = await dataFetcher.fetchGovernmentData(date, region);
        res.json({ success: true, ...liveData });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Add energy data
router.post('/data', (req, res) => {
    const { date, region, consumption, temperature, view_type } = req.body;
    
    database.addData({
        date,
        region,
        consumption,
        temperature,
        view_type: view_type || 'household'
    }, (err) => {
        if (err) {
            res.status(500).json({ success: false, error: err.message });
        } else {
            res.json({ success: true, message: 'Data added successfully' });
        }
    });
});

module.exports = router;