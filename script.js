'use strict'

/* https://www.tomorrow.io/ */
const tomorrowAPI_KEY = 'rqRgii8VFphaJZHYtVzUQREvDAPCsZvj';

/* https://openweathermap.org/ */
const openWeatherAPI_KEY = 'ef1facdce37442520a208944854829b6';

/* https://www.weatherapi.com/my/ */ 
const weatherAPI_KEY = '5e5ffc14ec5641d0927124816250208';

const container = document.getElementById('weatherContainer')


// For US Festivals
function formatDateUS(dateStr) {
    const date = new Date(dateStr);
  
    const month = date.toLocaleString('en-US', { month: 'long' });
    const day = date.getDate();
    const year = date.getFullYear();
  
    const getOrdinal = (n) => {
      const s = ["th", "st", "nd", "rd"];
      const v = n % 100;
      return n + (s[(v - 20) % 10] || s[v] || s[0]);
    };
  
    return `${month} ${getOrdinal(day)}, ${year}`;
  }
  
  //For EU festivals
  function formatDateEU(dateStr) {
    const date = new Date(dateStr);
  
    const month = date.toLocaleString('en-GB', { month: 'long' });
    const day = date.getDate();
    const year = date.getFullYear();
  
    const getOrdinal = (n) => {
      const s = ["th", "st", "nd", "rd"];
      const v = n % 100;
      return n + (s[(v - 20) % 10] || s[v] || s[0]);
    };
  
    return `${getOrdinal(day)} ${month} ${year}`;
  }

// Loop through the festivals json then get the lat and lon and run it through each API URL
fetch('festivals.json')
  .then(response => response.json())
  .then(festivals => {
    festivals.forEach(festival => {
      const { lat, lon } = festival.location;

      const openWeatherUrl = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${openWeatherAPI_KEY}&units=metric`;
      const weatherUrl = `https://api.weatherapi.com/v1/current.json?key=${weatherAPI_KEY}&q=${lat},${lon}&aqi=no`;
      const tomorrowUrl = `https://api.tomorrow.io/v4/weather/forecast?location=${lat},${lon}&apikey=${tomorrowAPI_KEY}`;

      const fetchOpenWeatherAPI = fetch(openWeatherUrl).then(res => {
        if (!res.ok) throw new Error(`OpenWeather error ${res.status}`);
        return res.json();
      });

      const fetchWeatherAPI = fetch(weatherUrl).then(res => {
        if (!res.ok) throw new Error(`WeatherAPI error ${res.status}`);
        return res.json();
      });

      const fetchTomorrowAPI = fetch(tomorrowUrl).then(res => {
        if (!res.ok) throw new Error(`TomorrowAPI error ${res.status}`);
        return res.json();
      });

      Promise.allSettled([fetchOpenWeatherAPI, fetchWeatherAPI, fetchTomorrowAPI])
        .then(results => {
          // Create card, from the festival.JSON 
          const card = document.createElement('div');
          card.classList.add('displayWeather');

          const festivalName = document.createElement('h1');
          festivalName.classList.add('name');
          festivalName.innerText = `${festival.name}`;

          const festivalLocation = document.createElement('h2');
          festivalLocation.classList.add('location');
          festivalLocation.innerText = `${festival.country}`;

          const startDate = document.createElement('h3');
          const formattedDateEU = formatDateEU(`${festival.start_date}`)
          startDate.classList.add('start_date');
          startDate.innerText = formattedDateEU

          // Try OpenWeather result (index 0)
          const openWeatherResult = results[0];
          if (openWeatherResult.status === 'fulfilled') {
            const weather = openWeatherResult.value;

            const temp = document.createElement('h2');
            temp.classList.add('temp');
            temp.innerText = `${Math.round(weather.main.temp)}°C`;

            const desc = document.createElement('h3');
            desc.classList.add('desc');
            desc.innerText = `OpenWeather: ${weather.weather[0].main}`;

            card.appendChild(temp);
            card.appendChild(desc);
        
          } else {
            const error = document.createElement('p');
            error.classList.add('error');
            error.innerText = 'OpenWeather failed to load.';
            card.appendChild(error);
          }

          // Add festival name and location to the top of the card
          card.insertBefore(festivalName, card.firstChild);
          card.insertBefore(festivalLocation, card.childNodes[1]);
          card.insertBefore(startDate, card.childNodes[2])

          container.appendChild(card);

          // Optional: log other APIs too
          results.forEach((result, index) => {
            if (result.status === 'fulfilled') {
              console.log(`API ${index} data for ${festival.name}:`, result.value);
            } else {
              console.warn(`API ${index} failed for ${festival.name}:`, result.reason);
            }
          });
        })
        .catch(err => {
          console.error(`Failed to fetch weather for ${festival.name}`, err);
        });
    });
  })
  .catch(err => console.error('Failed to load festivals:', err));


/*

fetch('festivals.json')
    .then(response => response.json())
    .then(festivals => {
        festivals.forEach(festival => {
            const {lat, lon} = festival.location;
            
            const options = {
                method: 'GET',
                headers: {accept: 'application/json', 'accept-encoding': 'deflate, gzip, br'}
              };
              
            const openWeatherUrl = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${opemWeatherAPI_KEY}&units=metric`
            const tomorrowUrl = `https://api.tomorrow.io/v4/weather/forecast?location=${lat},${lon}&apikey=${tomorrowAPI_KEY}`
            const weatherUrl =`https://api.weatherapi.com/v1/current.json?key=${weatherAPI_KEY}&q=${lat},${lon}&aqi=no`
            *
            /* Fetching openWeather API  
            fetch(openWeatherUrl)
            .then(res => res.json())
            .then(weather => {

                //Create Weather Card for each Festival
                const card = document.createElement('div');
                card.classList.add('displayWeather');

                const festivalName = document.createElement('h1');
                festivalName.classList.add('name');
                festivalName.innerText = (`${festival.name}`);

                const festivalLocation = document.createElement('h2');
                festivalLocation.classList.add('location');
                festivalLocation.innerText = `${festival.country}`;

                const temp = document.createElement('h2');
                temp.classList.add('temp')
                temp.innerText = `${Math.round(weather.main.temp)}°C`

                const desc = document.createElement('h3');
                desc.classList.add('desc');
                desc.innerText = `OpenWeather ${weather.weather[0].main}`;


                card.appendChild(festivalName);
                card.appendChild(festivalLocation);
                card.appendChild(temp);
                card.appendChild(desc);
                container.appendChild(card);

            })
            .catch(err => console.error(`Weather error for ${festival.name}:`, err));


            /* Fetching the tomorrow.io  
            fetch(tomorrowUrl, options)
            .then(res => res.json())
            .then(res => console.log(res))
            .catch(err => console.error(err));
            
            /* Fetching weatherAPI 

            fetch(weatherUrl)
            .then(res => res.json())
            .then(res => console.log(res))
            .catch(err => console.error(err));

        });

    })
    .catch(err => console.error('Failed to load festivals',err));


    
      


/*
button.addEventListener('click', function(){
    // Fetech Data from Open Weather API 
    fetch('https://api.openweathermap.org/data/2.5/weather?lat=52.632359&lon=4.750680&appid=ef1facdce37442520a208944854829b6&units=metric')
    .then(response => response.json())
    .then(displayData)
    .catch(err => alert('No Festival Name'));
})*/