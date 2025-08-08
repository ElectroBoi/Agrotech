

async function sendPump(state) {
  try {
    await fetch(`/pump?state=${state}`);
  } catch (error) {
    console.error('pump control failed:', error);
  }
}

async function sendFan(state) {
  try {
    await fetch(`/fan?state=${state}`);
  } catch (error) {
    console.error('fan control failed:', error);
  }
}

async function fetchData() {
  try {
    const res = await fetch('/data');
    const json = await res.json();
    updateGauge(json.moisture);
    updateChart(json.temperature, json.humidity);
    console.log('data get, moist = ', json.moisture, ' temp = ', json.temperature, ' hum = ', json.humidity);
  } catch (error) {
    console.error('Fetch data failed:', error);
  }
}

function updateGauge(value) {
  const gauge = document.getElementById("gauge-fill");
  gauge.style.width = `${value}%`;
  const soil = document.getElementById("soilPercent");
  soil.textContent = `${value}%`;
}

// Chart setup
const ctx = document.getElementById("lineChart").getContext("2d");
const chart = new Chart(ctx, {
  type: "line",
  data: {
    labels: [],
    datasets: [
      {
        label: "Temperature (°C)",
        borderColor: "red",
        data: [],
        fill: false
      },
      {
        label: "Humidity (%)",
        borderColor: "blue",
        data: [],
        fill: false
      }
    ]
  },
  options: {
    responsive: true,
    scales: {
      x: { display: false },
      y: { beginAtZero: true }
    }
  }
});

function updateChart(temp, hum) {
  const time = new Date().toLocaleTimeString();
  chart.data.labels.push(time);
  chart.data.datasets[0].data.push(temp);
  chart.data.datasets[1].data.push(hum);

  if (chart.data.labels.length > 20) {
    chart.data.labels.shift();
    chart.data.datasets[0].data.shift();
    chart.data.datasets[1].data.shift();
  }

  chart.update();
}

// Fetch data every 5 seconds
setInterval(fetchData, 5000);
window.onload = fetchData;
