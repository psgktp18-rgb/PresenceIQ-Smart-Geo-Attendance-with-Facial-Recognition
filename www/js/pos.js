const ip_ad = sessionStorage.getItem('ip_ad') || window.location.host;

// Initialize Map centered on Tamil Nadu
const map = L.map('map').setView([13.0827, 80.2707], 7);

L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19,
    attribution: '© OpenStreetMap'
}).addTo(map);

const markers = {};

async function fetchPositions() {
    try {
        const response = await fetch(`https://${ip_ad}/latest_locations`);
        if (!response.ok) throw new Error('Failed to fetch positions');
        
        const positions = await response.json();
        
        positions.forEach(pos => {
            const lat = parseFloat(pos.latitude);
            const lng = parseFloat(pos.longitude);
            
            if (markers[pos.id]) {
                // Update existing marker
                markers[pos.id].setLatLng([lat, lng]);
            } else {
                // Create new marker
                const marker = L.marker([lat, lng]).addTo(map);
                marker.bindPopup(`
                    <div style="font-family:'Inter',sans-serif; padding:5px;">
                        <b style="color:var(--primary); font-size:1.1rem;">Employee ID: ${pos.id}</b><br>
                        <hr style="margin:8px 0; border:0; border-top:1px solid #eee;">
                        <span style="color:#64748b;">Last Update:</span><br>
                        <b style="font-size:0.85rem;">${new Date(pos.time).toLocaleString()}</b>
                    </div>
                `);
                markers[pos.id] = marker;
            }
        });
    } catch (error) {
        console.error('Error fetching personnel positions:', error);
    }
}

// Update every 10 seconds
setInterval(fetchPositions, 10000);

// Initial fetch
document.addEventListener('DOMContentLoaded', fetchPositions);
