// === Pump & Fan control ===
async function sendPump(state) {
  try {
    await fetch(`/pump?state=${state}`);
  } catch (error) {
    console.error('Pump control failed:', error);
  }
}

async function sendFan(state) {
  try {
    await fetch(`/fan?state=${state}`);
  } catch (error) {
    console.error('Fan control failed:', error);
  }
}

// === Radial Gauge Setup ===
const moistureCtx = document.getElementById("radialGauge").getContext("2d");

const moistureGauge = new Chart(moistureCtx, {
  type: 'gauge',
  data: {
    datasets: [{
      value: 0,
      minValue: 0,
      data: [0, 100],
      backgroundColor: ['#007bff', '#ddd'],
      borderWidth: 2
    }]
  },
  options: {
    responsive: true,
    title: {
      display: true,
      text: 'Soil Moisture (%)'
    },
    layout: {
      padding: {
        bottom: 20
      }
    },
    needle: {
      radiusPercentage: 2,
      widthPercentage: 3.2,
      lengthPercentage: 80,
      color: 'black'
    },
    valueLabel: {
      formatter: (value) => Math.round(value) + '%',
      color: '#000',
      fontSize: 18
    }
  }
});

// === Line Chart Setup ===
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

// === Update UI Functions ===
function updateGauge(value) {
  moistureGauge.data.datasets[0].value = value;
  moistureGauge.update();
}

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

// === Fetch Sensor Data ===
async function fetchData() {
  try {
    const res = await fetch('/data');
    const json = await res.json();
    updateGauge(json.moisture);
    updateChart(json.temperature, json.humidity);
    console.log('Data:', json);
  } catch (error) {
    console.error('Fetch data failed:', error);
  }
}

// === Startup & Timer ===
setInterval(fetchData, 5000);
window.onload = fetchData;
