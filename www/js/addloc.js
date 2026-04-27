const ip_ad = sessionStorage.getItem('ip_ad') || window.location.host;

// Initialize Map
const map = L.map('map').setView([13.0827, 80.2707], 7); // Center on TN

L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19,
    attribution: '© OpenStreetMap'
}).addTo(map);

const marker = L.marker([13.0827, 80.2707], {
    draggable: true
}).addTo(map);

marker.on('dragend', function(e) {
    const latLng = marker.getLatLng();
    document.getElementById('latitude').value = latLng.lat.toFixed(6);
    document.getElementById('longitude').value = latLng.lng.toFixed(6);
});

map.on('click', function(e) {
    const latLng = e.latlng;
    marker.setLatLng(latLng);
    document.getElementById('latitude').value = latLng.lat.toFixed(6);
    document.getElementById('longitude').value = latLng.lng.toFixed(6);
});

// Fetch and Display
async function fetchLocations() {
    try {
        const response = await fetch(`https://${ip_ad}/Location`);
        const locations = await response.json();
        const locationList = document.getElementById('locationList');
        locationList.innerHTML = '';

        locations.forEach(location => {
            // Add to Sidebar
            const listItem = document.createElement('li');
            listItem.innerHTML = `
                <div class="location-info">
                    <b>${location.name}</b>
                    <span>${location.description || 'No description'}</span>
                    <small style="display:block; color:#94a3b8; margin-top:4px;">${location.latitude}, ${location.longitude}</small>
                </div>
                <button class="btn-delete" onclick="deleteLocation('${location.name}')">
                    <i class="fas fa-trash-alt"></i>
                </button>
            `;
            locationList.appendChild(listItem);

            // Add Marker to Map
            L.marker([location.latitude, location.longitude])
                .addTo(map)
                .bindPopup(`<b>${location.name}</b><br>${location.description}`);
        });
    } catch (error) {
        console.error('Error fetching locations:', error);
    }
}

async function deleteLocation(name) {
    if (!confirm(`Are you sure you want to delete "${name}"?`)) return;
    try {
        const response = await fetch(`https://${ip_ad}/Location/${name}`, {
            method: 'DELETE'
        });
        if (response.ok) {
            fetchLocations(); // Refresh
        } else {
            alert('Failed to delete location');
        }
    } catch (error) {
        console.error('Error deleting location:', error);
    }
}

document.getElementById('locationForm').addEventListener('submit', async function(event) {
    event.preventDefault();
    const formData = {
        name: document.getElementById('name').value,
        latitude: parseFloat(document.getElementById('latitude').value),
        longitude: parseFloat(document.getElementById('longitude').value),
        description: document.getElementById('description').value
    };

    try {
        const response = await fetch(`https://${ip_ad}/Location`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(formData),
        });

        if (response.ok) {
            document.getElementById('locationForm').reset();
            fetchLocations();
        } else {
            alert('Failed to add location');
        }
    } catch (error) {
        console.error('Error:', error);
    }
});

// Geocoder
const geocoder = L.Control.Geocoder.nominatim();
L.Control.geocoder({
    geocoder: geocoder,
    defaultMarkGeocode: false
}).on('markgeocode', function(e) {
    const latLng = e.geocode.center;
    map.setView(latLng, 13);
    marker.setLatLng(latLng);
    document.getElementById('latitude').value = latLng.lat.toFixed(6);
    document.getElementById('longitude').value = latLng.lng.toFixed(6);
}).addTo(map);

// Initial Load
document.addEventListener('DOMContentLoaded', () => {
    fetchLocations();
});