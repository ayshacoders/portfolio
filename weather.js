
        const apiKey = 'a8f9cf92b71a66d8ca8f6fbf208e0c8d';
        const searchBtn = document.getElementById('searchBtn');
        const cityInput = document.getElementById('cityInput');
        const weatherCard = document.getElementById('weatherCard');
        const errorMessage = document.getElementById('errorMessage');
        const animationContainer = document.getElementById('animationContainer');
        const forecastContainer = document.getElementById('forecastContainer');

        // Elements to update
        const locationElement = document.getElementById('location');
        const dateElement = document.getElementById('date');
        const temperatureElement = document.getElementById('temperature');
        const weatherDescriptionElement = document.getElementById('weatherDescription');
        const weatherIconElement = document.getElementById('weatherIcon');
        const feelsLikeElement = document.getElementById('feelsLike');
        const humidityElement = document.getElementById('humidity');
        const windSpeedElement = document.getElementById('windSpeed');
        const pressureElement = document.getElementById('pressure');

        // Set current date
        const now = new Date();
        const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
        dateElement.textContent = now.toLocaleDateString('en-US', options);

        // Event listeners
        searchBtn.addEventListener('click', getWeather);
        cityInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                getWeather();
            }
        });

        // Get weather data
        async function getWeather() {
            const city = cityInput.value.trim();
            
            if (!city) {
                showError('Please enter a city name');
                return;
            }
            
            try {
                // Get current weather
                const currentResponse = await fetch(`https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${apiKey}&units=metric`);
                const currentData = await currentResponse.json();
                
                if (currentData.cod === 200) {
                    // Get 5-day forecast
                    const forecastResponse = await fetch(`https://api.openweathermap.org/data/2.5/forecast?q=${city}&appid=${apiKey}&units=metric`);
                    const forecastData = await forecastResponse.json();
                    
                    if (forecastData.cod === "200") {
                        displayWeather(currentData, forecastData);
                        hideError();
                    } else {
                        showError('Forecast data not available for this location.');
                    }
                } else {
                    showError('City not found. Please try again.');
                }
            } catch (error) {
                showError('Failed to fetch weather data. Please check your connection.');
            }
        }

        // Display weather data
        function displayWeather(currentData, forecastData) {
            const { name, sys, main, weather, wind } = currentData;
            
            // Update text content
            locationElement.textContent = `${name}, ${sys.country}`;
            temperatureElement.textContent = `${Math.round(main.temp)}°C`;
            weatherDescriptionElement.textContent = weather[0].description;
            feelsLikeElement.textContent = `${Math.round(main.feels_like)}°C`;
            humidityElement.textContent = `${main.humidity}%`;
            windSpeedElement.textContent = `${wind.speed} m/s`;
            pressureElement.textContent = `${main.pressure} hPa`;
            
            // Update weather icon and background
            updateWeatherVisuals(weather[0].main, weather[0].description);
            
            // Display forecast
            displayForecast(forecastData);
            
            // Show weather card
            weatherCard.classList.remove('hidden');
        }

        // Display 5-day forecast
        function displayForecast(forecastData) {
            // Clear previous forecast
            forecastContainer.innerHTML = '';
            
            // Get one forecast per day (at 12:00 PM)
            const dailyForecasts = [];
            const processedDays = new Set();
            
            forecastData.list.forEach(item => {
                const date = new Date(item.dt * 1000);
                const dateString = date.toDateString();
                
                // Only take one forecast per day (around midday)
                if (!processedDays.has(dateString) && date.getHours() >= 12) {
                    dailyForecasts.push(item);
                    processedDays.add(dateString);
                }
            });
            
            // Limit to 5 days
            const fiveDayForecast = dailyForecasts.slice(0, 5);
            
            // Create forecast elements
            fiveDayForecast.forEach(day => {
                const date = new Date(day.dt * 1000);
                const dayElement = document.createElement('div');
                dayElement.className = 'forecast-day';
                
                dayElement.innerHTML = `
                    <div class="forecast-date">${date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}</div>
                    <div class="forecast-icon">${getWeatherIcon(day.weather[0].main, day.weather[0].description)}</div>
                    <div class="forecast-temp">${Math.round(day.main.temp)}°C</div>
                    <div class="forecast-description">${day.weather[0].description}</div>
                `;
                
                forecastContainer.appendChild(dayElement);
            });
        }

        // Get appropriate weather icon for forecast
        function getWeatherIcon(weatherMain, weatherDesc) {
            switch(weatherMain.toLowerCase()) {
                case 'clear':
                    return '<i class="fas fa-sun"></i>';
                case 'clouds':
                    if (weatherDesc.includes('few') || weatherDesc.includes('scattered')) {
                        return '<i class="fas fa-cloud-sun"></i>';
                    } else {
                        return '<i class="fas fa-cloud"></i>';
                    }
                case 'rain':
                case 'drizzle':
                    return '<i class="fas fa-cloud-rain"></i>';
                case 'thunderstorm':
                    return '<i class="fas fa-bolt"></i>';
                case 'snow':
                    return '<i class="fas fa-snowflake"></i>';
                case 'mist':
                case 'fog':
                case 'haze':
                    return '<i class="fas fa-smog"></i>';
                default:
                    return '<i class="fas fa-sun"></i>';
            }
        }

        // Update visuals based on weather
        function updateWeatherVisuals(weatherMain, weatherDesc) {
            // Clear previous animations
            animationContainer.innerHTML = '';
            
            // Set background and create animations based on weather
            switch(weatherMain.toLowerCase()) {
                case 'clear':
                    document.body.style.background = 'linear-gradient(135deg, #1a2a6c, #b21f1f, #fdbb2d)';
                    createSun();
                    weatherIconElement.innerHTML = '<i class="fas fa-sun"></i>';
                    break;
                    
                case 'clouds':
                    document.body.style.background = 'linear-gradient(135deg, #636363, #a2ab58)';
                    createClouds();
                    if (weatherDesc.includes('few') || weatherDesc.includes('scattered')) {
                        weatherIconElement.innerHTML = '<i class="fas fa-cloud-sun"></i>';
                    } else {
                        weatherIconElement.innerHTML = '<i class="fas fa-cloud"></i>';
                    }
                    break;
                    
                case 'rain':
                case 'drizzle':
                    document.body.style.background = 'linear-gradient(135deg, #3a6186, #89253e)';
                    createRain();
                    weatherIconElement.innerHTML = '<i class="fas fa-cloud-rain"></i>';
                    break;
                    
                case 'thunderstorm':
                    document.body.style.background = 'linear-gradient(135deg, #0f2027, #203a43, #2c5364)';
                    createRain();
                    createThunder();
                    weatherIconElement.innerHTML = '<i class="fas fa-bolt"></i>';
                    break;
                    
                case 'snow':
                    document.body.style.background = 'linear-gradient(135deg, #8e9eab, #eef2f3)';
                    createSnow();
                    weatherIconElement.innerHTML = '<i class="fas fa-snowflake"></i>';
                    break;
                    
                case 'mist':
                case 'fog':
                case 'haze':
                    document.body.style.background = 'linear-gradient(135deg, #606c88, #3f4c6b)';
                    createFog();
                    weatherIconElement.innerHTML = '<i class="fas fa-smog"></i>';
                    break;
                    
                default:
                    document.body.style.background = 'linear-gradient(135deg, #1a2a6c, #b21f1f, #fdbb2d)';
                    weatherIconElement.innerHTML = '<i class="fas fa-sun"></i>';
            }
        }

        // Create sun animation
        function createSun() {
            const sun = document.createElement('div');
            sun.className = 'sun';
            animationContainer.appendChild(sun);
        }

        // Create cloud animations
        function createClouds() {
            const cloud1 = document.createElement('div');
            cloud1.className = 'cloud cloud1';
            animationContainer.appendChild(cloud1);
            
            const cloud2 = document.createElement('div');
            cloud2.className = 'cloud cloud2';
            animationContainer.appendChild(cloud2);
            
            const cloud3 = document.createElement('div');
            cloud3.className = 'cloud cloud3';
            animationContainer.appendChild(cloud3);
        }

        // Create rain animation
        function createRain() {
            for (let i = 0; i < 100; i++) {
                const rain = document.createElement('div');
                rain.className = 'rain';
                rain.style.left = `${Math.random() * 100}vw`;
                rain.style.animationDelay = `${Math.random() * 2}s`;
                animationContainer.appendChild(rain);
            }
        }

        // Create snow animation
        function createSnow() {
            for (let i = 0; i < 100; i++) {
                const snow = document.createElement('div');
                snow.className = 'snow';
                snow.style.left = `${Math.random() * 100}vw`;
                snow.style.animationDelay = `${Math.random() * 5}s`;
                animationContainer.appendChild(snow);
            }
        }

        // Create fog effect
        function createFog() {
            for (let i = 0; i < 5; i++) {
                const fog = document.createElement('div');
                fog.className = 'cloud';
                fog.style.width = `${200 + Math.random() * 100}px`;
                fog.style.height = `${30 + Math.random() * 20}px`;
                fog.style.top = `${20 + i * 15}%`;
                fog.style.left = `${Math.random() * 100}%`;
                fog.style.animationDuration = `${60 + Math.random() * 60}s`;
                fog.style.opacity = '0.5';
                animationContainer.appendChild(fog);
            }
        }

        // Create thunder effect
        function createThunder() {
            setInterval(() => {
                document.body.style.filter = 'brightness(2)';
                setTimeout(() => {
                    document.body.style.filter = 'brightness(1)';
                }, 100);
            }, 5000);
        }

        // Show error message
        function showError(message) {
            errorMessage.textContent = message;
            errorMessage.classList.remove('hidden');
            weatherCard.classList.add('hidden');
        }

        // Hide error message
        function hideError() {
            errorMessage.classList.add('hidden');
        }

        // Initialize with default city
        window.addEventListener('load', () => {
            cityInput.value = 'London';
            getWeather();
        });
   