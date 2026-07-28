const input = document.getElementById('city-input')
const form = document.getElementById('weather-form')
const result = document.getElementById('result')
const forecast = document.getElementById('forecast')


const API_KEY = "849a96cd86e8b5ed0107605ae8adb1e0"
const BASE_URL = "https://api.openweathermap.org/data/2.5"
const GEO_URL = "https://api.openweathermap.org/geo/1.0"

const map = L.map("map").setView([47.13, 39.43], 4)

const streetTile = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; OpenStreetMap contributors'
}).addTo(map)

const satelliteTile = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
    attribution: '&copy; Esri'
}).addTo(map)


let isSatellite = false
let weatherLayer
let marker

document.getElementById("satellite-btn").addEventListener("click", () => {
    isSatellite = !isSatellite
    if (isSatellite) {
        map.removeLayer(streetTile)
        satelliteTile.addTo(map)
        document.getElementById('satellite-btn').classList.add('active')
    } else {
        map.removeLayer(satelliteTile)
        streetTile.addTo(map)
        document.getElementById('satellite-btn').classList.remove('active')
    }
})

function setMarker(lat, lon, label) {
    if (marker) {
        map.removeLayer(marker)
    }
    marker = L.marker([lat, lon]).addTo(map)

    if (label) {
        marker.bindPopup(label).openPopup()
    }
}

document.querySelectorAll(".layer-btn").forEach(btn => {
    btn.addEventListener("click", () => {
        const isActive = btn.classList.contains("active")
        document.querySelectorAll(".layer-btn").forEach(b => {
            b.classList.remove("active")
        })
        if (weatherLayer) {
            map.removeLayer(weatherLayer)
            weatherLayer = null
        }
        if (!isActive) {
            btn.classList.add("active")
            weatherLayer = L.tileLayer(
                `https://tile.openweathermap.org/map/${btn.dataset.layer}/{z}/{x}/{y}.png?appid=${API_KEY}`,
                { opacity: 0.6 }
            ).addTo(map)
        }
    })
})

map.on("click", (event) => {
    const { lat, lng } = event.latlng
    setMarker(lat, lng, null)
    loadWeatherByCords(lat, lng)
})

function getCoordsByCity(city) {
    return fetch(`${GEO_URL}/direct?q=${city}&limit=1&appid=${API_KEY}`)
        .then(response => response.json())
        .then(data => {
            if (!data.length) {
                alert('город не найден.')
            }
            return {
                lat: data[0].lat,
                lon: data[0].lon
            }
        })
}




function loadWeatherByCords(lat, lon) {
    result.innerHTML = "<p>Загрузка...</p>"

    fetch(`${BASE_URL}/weather?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric&lang=ru`)
        .then(response => response.json())
        .then(data => {
            const weather = `
        <p>Город: ${data.name}</p>
        <p>Температура: ${data.main.temp}</p>
        <p>Ощущается как: ${data.main.feels_like}</p>
        <p>Погода: ${data.weather[0].description}</p>
        <p>Влажность: ${data.main.humidity}</p>
        <p>Ветер: ${data.wind.speed}</p>

        `

            result.innerHTML = weather
        })
        .catch(error => console.log(error));

    fetch(`${BASE_URL}/forecast?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric&lang=ru`)
        .then(response => response.json())
        .then(data => {
            console.log(data)
            const grouped_forecast = {}
            data.list.forEach(element => {
                const day = element.dt_txt.slice(0, 10)
                if (!grouped_forecast[day]) {
                    grouped_forecast[day] = []
                }
                grouped_forecast[day].push(element)
            });
            console.log(grouped_forecast)

            let html = "<h3> прогноз на 5 дней </h3>"
            console.log(grouped_forecast)
            Object.entries(grouped_forecast).forEach(([day, items]) => {
                const dateObj = new Date(day)
                const formatedDate = dateObj.toLocaleDateString('ru-RU', { weekday: 'long', day: 'numeric', month: 'long' })
                html += `<details><summary>${formatedDate}</summary>`
                items.forEach((item) => {
                    html += `
                    <div class="hour-card">
                        <span class="hour-time">${item.dt_txt.slice(11, 16)}</span>
                        <span class="hour-temp">${item.main.temp}°C</span>
                        <span class="hour-desc">${item.weather[0].description}</span>
                        <div class="hour-details">
                            <span>Влажность: ${item.main.humidity}%</span>
                            <span>Ветер: ${item.wind.speed}м/с</span>
                        </div>
                    </div>
                `
                })
                html += `</details>`
            })
            forecast.innerHTML = html

        }

        )

}



form.addEventListener('submit', handleSubmit)

function handleSubmit(event) {
    event.preventDefault()
    if (!input.value) {
        result.innerHTML = "<p>Введите название города</p>"
        return
    }
    result.innerHTML = "<p>Загрузка...</p>"
    getCoordsByCity(input.value.trim())
        .then(({ lat, lon }) => loadWeatherByCords(lat, lon))
}

























