// API Configuration
const API_URL = 'http://localhost:3000/api';

// Global variables
let currentView = 'household';
let currentPeriod = 'week';
let mainChart, regionalChart, accuracyTrendChart, patternChart, peakHoursChart, savingsChart;
let userPoints = 0;
let totalSaved = 0;
let badges = [];

// Initialize application
document.addEventListener('DOMContentLoaded', () => {
    initializeCharts();
    loadHistoricalData();
    setupEventListeners();
    loadUserProgress();
    startRealtimeUpdates();
});

// Initialize all charts
function initializeCharts() {
    // Main Consumption Chart
    const mainCtx = document.getElementById('mainChart').getContext('2d');
    mainChart = new Chart(mainCtx, {
        type: 'line',
        data: {
            labels: [],
            datasets: [
                {
                    label: 'Actual Consumption',
                    data: [],
                    borderColor: '#2563eb',
                    backgroundColor: 'rgba(37, 99, 235, 0.1)',
                    tension: 0.4,
                    fill: true
                },
                {
                    label: 'Forecasted Consumption',
                    data: [],
                    borderColor: '#f59e0b',
                    backgroundColor: 'rgba(245, 158, 11, 0.1)',
                    borderDash: [5, 5],
                    tension: 0.4,
                    fill: true
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: { position: 'top' },
                tooltip: { mode: 'index', intersect: false }
            },
            scales: {
                y: { title: { display: true, text: 'Energy (kWh)' } }
            }
        }
    });

    // Regional Chart
    const regionalCtx = document.getElementById('regionalChart').getContext('2d');
    regionalChart = new Chart(regionalCtx, {
        type: 'bar',
        data: {
            labels: ['North', 'South', 'East', 'West'],
            datasets: [{
                label: 'Consumption (kWh)',
                data: [0, 0, 0, 0],
                backgroundColor: '#10b981'
            }]
        },
        options: { responsive: true, maintainAspectRatio: true }
    });

    // Accuracy Trend Chart
    const accuracyCtx = document.getElementById('accuracyTrendChart').getContext('2d');
    accuracyTrendChart = new Chart(accuracyCtx, {
        type: 'line',
        data: {
            labels: [],
            datasets: [{
                label: 'Accuracy (%)',
                data: [],
                borderColor: '#8b5cf6',
                tension: 0.4
            }]
        },
        options: { responsive: true }
    });

    // Pattern Chart
    const patternCtx = document.getElementById('patternChart').getContext('2d');
    patternChart = new Chart(patternCtx, {
        type: 'radar',
        data: {
            labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
            datasets: [{
                label: 'Usage Pattern',
                data: [0, 0, 0, 0, 0, 0, 0],
                backgroundColor: 'rgba(37, 99, 235, 0.2)'
            }]
        },
        options: { responsive: true }
    });

    // Peak Hours Chart
    const peakCtx = document.getElementById('peakHoursChart').getContext('2d');
    peakHoursChart = new Chart(peakCtx, {
        type: 'bar',
        data: {
            labels: ['0-4', '4-8', '8-12', '12-16', '16-20', '20-24'],
            datasets: [{
                label: 'Average Consumption',
                data: [0, 0, 0, 0, 0, 0],
                backgroundColor: '#ef4444'
            }]
        },
        options: { responsive: true }
    });

    // Savings Chart
    const savingsCtx = document.getElementById('savingsChart').getContext('2d');
    savingsChart = new Chart(savingsCtx, {
        type: 'line',
        data: {
            labels: [],
            datasets: [{
                label: 'Energy Saved (kWh)',
                data: [],
                borderColor: '#10b981',
                fill: true,
                backgroundColor: 'rgba(16, 185, 129, 0.1)'
            }]
        },
        options: { responsive: true }
    });
}

// Load historical data from server
async function loadHistoricalData() {
    try {
        const response = await fetch(`${API_URL}/data?view=${currentView}&period=${currentPeriod}`);
        const data = await response.json();
        updateCharts(data);
        updateStats(data);
    } catch (error) {
        console.error('Error loading data:', error);
        loadMockData();
    }
}

// Load mock data for demo
function loadMockData() {
    const mockData = {
        labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
        actual: [65, 59, 80, 81, 56, 55, 72],
        forecast: [68, 62, 75, 78, 60, 58, 70],
        regional: [245, 320, 280, 198],
        accuracy: [85, 87, 88, 86, 89, 90, 88],
        pattern: [75, 82, 88, 85, 80, 72, 68],
        peakHours: [45, 52, 78, 85, 92, 68],
        savings: [50, 55, 62, 70, 68, 75, 82]
    };
    
    updateCharts(mockData);
    updateStats(mockData);
}

// Update charts with data
function updateCharts(data) {
    mainChart.data.labels = data.labels;
    mainChart.data.datasets[0].data = data.actual;
    mainChart.data.datasets[1].data = data.forecast;
    mainChart.update();
    
    regionalChart.data.datasets[0].data = data.regional;
    regionalChart.update();
    
    accuracyTrendChart.data.labels = data.labels;
    accuracyTrendChart.data.datasets[0].data = data.accuracy;
    accuracyTrendChart.update();
    
    patternChart.data.datasets[0].data = data.pattern;
    patternChart.update();
    
    peakHoursChart.data.datasets[0].data = data.peakHours;
    peakHoursChart.update();
    
    savingsChart.data.labels = data.labels;
    savingsChart.data.datasets[0].data = data.savings;
    savingsChart.update();
}

// Update statistics cards
function updateStats(data) {
    const current = data.actual[data.actual.length - 1] || 0;
    const forecast = data.forecast[data.forecast.length - 1] || 0;
    const avgAccuracy = data.accuracy.reduce((a, b) => a + b, 0) / data.accuracy.length;
    
    document.getElementById('currentConsumption').textContent = current;
    document.getElementById('forecastedUsage').textContent = forecast;
    document.getElementById('accuracy').innerHTML = `${Math.round(avgAccuracy)}<span>%</span>`;
}

// Setup event listeners
function setupEventListeners() {
    // View toggle
    document.querySelectorAll('.toggle-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            document.querySelectorAll('.toggle-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentView = btn.dataset.view;
            loadHistoricalData();
        });
    });
    
    // Chart period
    document.querySelectorAll('.chart-period').forEach(btn => {
        btn.addEventListener('click', (e) => {
            document.querySelectorAll('.chart-period').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentPeriod = btn.dataset.period;
            loadHistoricalData();
        });
    });
    
    // Generate forecast button
    document.getElementById('generateBtn').addEventListener('click', generateForecast);
    
    // Fetch live data button
    document.getElementById('fetchLiveBtn').addEventListener('click', fetchLiveData);
    
    // Smooth scrolling for navigation
    document.querySelectorAll('.nav-links a').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const target = document.querySelector(link.getAttribute('href'));
            target.scrollIntoView({ behavior: 'smooth' });
        });
    });
}

// Generate forecast from input data
async function generateForecast() {
    const date = document.getElementById('dataDate').value;
    const region = document.getElementById('region').value;
    const consumption = parseFloat(document.getElementById('consumption').value);
    const temperature = parseFloat(document.getElementById('temperature').value);
    
    if (!consumption || !temperature) {
        alert('Please enter both consumption and temperature values');
        return;
    }
    
    const generateBtn = document.getElementById('generateBtn');
    generateBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Processing...';
    generateBtn.disabled = true;
    
    try {
        const response = await fetch(`${API_URL}/forecast`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ date, region, consumption, temperature, view: currentView })
        });
        
        const result = await response.json();
        
        if (result.success) {
            alert(`Forecast Generated!\nPredicted Consumption: ${result.forecast.toFixed(2)} kWh\nAccuracy: ${result.accuracy}%`);
            loadHistoricalData();
            
            // Award points for using the platform
            awardPoints(10, 'Forecast Generated');
        } else {
            alert('Error generating forecast: ' + result.error);
        }
    } catch (error) {
        console.error('Error:', error);
        simulateForecast(consumption, temperature);
    } finally {
        generateBtn.innerHTML = '<i class="fas fa-chart-line"></i> Generate Forecast';
        generateBtn.disabled = false;
    }
}

// Simulate forecast for demo
function simulateForecast(consumption, temperature) {
    setTimeout(() => {
        const forecast = consumption * (temperature > 25 ? 1.15 : 0.95);
        const accuracy = Math.round(85 + Math.random() * 10);
        alert(`Forecast Generated!\nPredicted Consumption: ${forecast.toFixed(2)} kWh\nAccuracy: ${accuracy}%`);
        loadHistoricalData();
        awardPoints(10, 'Forecast Generated');
    }, 1500);
}

// Fetch live data from government API
async function fetchLiveData() {
    const date = document.getElementById('dataDate').value || new Date().toISOString().split('T')[0];
    const region = document.getElementById('region').value;
    
    const fetchBtn = document.getElementById('fetchLiveBtn');
    fetchBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Fetching...';
    fetchBtn.disabled = true;
    
    try {
        const response = await fetch(`${API_URL}/live-data?date=${date}&region=${region}`);
        const data = await response.json();
        
        if (data.success) {
            document.getElementById('consumption').value = data.consumption;
            document.getElementById('temperature').value = data.temperature;
            alert(`Live data fetched successfully!\nConsumption: ${data.consumption} kWh\nTemperature: ${data.temperature}°C`);
            awardPoints(5, 'Live Data Fetched');
        } else {
            alert('Error fetching live data: ' + data.error);
        }
    } catch (error) {
        console.error('Error:', error);
        simulateLiveData();
    } finally {
        fetchBtn.innerHTML = '<i class="fas fa-cloud-download-alt"></i> Fetch Live Data';
        fetchBtn.disabled = false;
    }
}

// Simulate live data for demo
function simulateLiveData() {
    setTimeout(() => {
        const mockConsumption = Math.round(50 + Math.random() * 50);
        const mockTemperature = Math.round(15 + Math.random() * 25);
        document.getElementById('consumption').value = mockConsumption;
        document.getElementById('temperature').value = mockTemperature;
        alert(`Live data fetched!\nConsumption: ${mockConsumption} kWh\nTemperature: ${mockTemperature}°C`);
        awardPoints(5, 'Live Data Fetched');
    }, 1000);
}

// Award points to user
function awardPoints(points, action) {
    userPoints += points;
    totalSaved += points * 2; // Simulate savings
    
    document.getElementById('points').textContent = userPoints;
    updateChallengeProgress();
    checkBadges();
    
    // Show notification
    showNotification(`+${points} points for ${action}!`, 'success');
}

// Update challenge progress
function updateChallengeProgress() {
    const weeklyTarget = 100;
    const progress = Math.min(100, (totalSaved / weeklyTarget) * 100);
    document.getElementById('challengeProgress').style.width = `${progress}%`;
    document.getElementById('challengeStatus').textContent = `${Math.round(progress)}% completed`;
}

// Check and unlock badges
function checkBadges() {
    const badgeRequirements = [
        { name: 'Eco Beginner', requirement: 50, icon: 'fa-seedling' },
        { name: 'Energy Saver', requirement: 200, icon: 'fa-leaf' },
        { name: 'Power Master', requirement: 500, icon: 'fa-medal' },
        { name: 'Conservation Hero', requirement: 1000, icon: 'fa-trophy' }
    ];
    
    const badgesGrid = document.getElementById('badgesGrid');
    const badgeElements = badgesGrid.querySelectorAll('.badge');
    
    badgeRequirements.forEach((req, index) => {
        if (totalSaved >= req.requirement && !badges.includes(req.name)) {
            badges.push(req.name);
            const badgeElement = badgeElements[index];
            badgeElement.classList.remove('locked');
            badgeElement.classList.add('unlocked');
            showNotification(`🏆 New Badge Unlocked: ${req.name}!`, 'success');
        }
    });
}

// Show notification
function showNotification(message, type) {
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.innerHTML = `
        <i class="fas ${type === 'success' ? 'fa-check-circle' : 'fa-info-circle'}"></i>
        <span>${message}</span>
    `;
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: ${type === 'success' ? '#10b981' : '#3b82f6'};
        color: white;
        padding: 1rem;
        border-radius: 0.5rem;
        z-index: 10000;
        animation: slideIn 0.3s ease;
    `;
    
    document.body.appendChild(notification);
    setTimeout(() => notification.remove(), 3000);
}

// Load user progress from storage
function loadUserProgress() {
    const savedPoints = localStorage.getItem('energyPoints');
    const savedBadges = localStorage.getItem('energyBadges');
    const savedSavings = localStorage.getItem('energySavings');
    
    userPoints = savedPoints ? parseInt(savedPoints) : 0;
    badges = savedBadges ? JSON.parse(savedBadges) : [];
    totalSaved = savedSavings ? parseInt(savedSavings) : 0;
    
    document.getElementById('points').textContent = userPoints;
    updateChallengeProgress();
    
    // Restore badges
    badges.forEach(badge => {
        const badgeElements = document.querySelectorAll('.badge');
        for (let element of badgeElements) {
            if (element.querySelector('span').textContent === badge) {
                element.classList.remove('locked');
                element.classList.add('unlocked');
            }
        }
    });
}

// Start real-time updates
function startRealtimeUpdates() {
    setInterval(() => {
        if (Math.random() > 0.7) {
            const randomPoints = Math.floor(Math.random() * 5) + 1;
            awardPoints(randomPoints, 'Real-time Saving');
        }
    }, 30000);
}

// Save user progress
function saveUserProgress() {
    localStorage.setItem('energyPoints', userPoints);
    localStorage.setItem('energyBadges', JSON.stringify(badges));
    localStorage.setItem('energySavings', totalSaved);
}

// Auto-save every minute
setInterval(saveUserProgress, 60000);

// Add CSS animation
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
`;
document.head.appendChild(style);