const urlParams = new URLSearchParams(window.location.search);
const user_id = urlParams.get('user_id');

const form = document.getElementById('weightForm');
form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const data = new FormData(form);
  data.append('user_id', user_id);

  await fetch('/add-weight', { method: 'POST', body: data });
  loadChart();
});

async function loadChart() {
  const res = await fetch(`/weights/${user_id}`);
  const weights = await res.json();

  const labels = weights.map(w => w.date);
  const data = weights.map(w => w.weight);

  const ctx = document.getElementById('weightChart').getContext('2d');
  if (window.myChart) window.myChart.destroy();
  window.myChart = new Chart(ctx, {
    type: 'line',
    data: {
      labels: labels,
      datasets: [{
        label: 'الوزن بالكيلو',
        data: data,
        borderColor: 'blue',
        tension: 0.2
      }]
    }
  });
}

loadChart();
